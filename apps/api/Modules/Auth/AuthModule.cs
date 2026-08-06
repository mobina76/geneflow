using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using FluentValidation;
using GeneFlow.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
namespace GeneFlow.Api.Modules.Auth;
public sealed class User { public Guid Id { get; set; } = Guid.NewGuid(); public required string Email { get; set; } public required string PasswordHash { get; set; } public string Role { get; set; } = "Researcher"; public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow; }
public sealed record RegisterRequest(string Email, string Password);
public sealed record LoginRequest(string Email, string Password);
public sealed record AuthResponse(string Token, string Email, string Role);
public sealed class RegisterValidator : AbstractValidator<RegisterRequest> { public RegisterValidator() { RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(320); RuleFor(x => x.Password).MinimumLength(12).Matches("[A-Z]").Matches("[a-z]").Matches("[0-9]"); } }
public sealed class LoginValidator : AbstractValidator<LoginRequest> { public LoginValidator() { RuleFor(x => x.Email).NotEmpty().EmailAddress(); RuleFor(x => x.Password).NotEmpty(); } }
public sealed class TokenService(IConfiguration configuration)
{
    public AuthResponse Create(User user) { var jwt = configuration.GetSection("Jwt"); var claims = new[] { new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()), new Claim(JwtRegisteredClaimNames.Email, user.Email), new Claim(ClaimTypes.Role, user.Role) }; var credentials = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!)), SecurityAlgorithms.HmacSha256); var token = new JwtSecurityToken(jwt["Issuer"], jwt["Audience"], claims, expires: DateTime.UtcNow.AddMinutes(jwt.GetValue("ExpiresMinutes", 60)), signingCredentials: credentials); return new(new JwtSecurityTokenHandler().WriteToken(token), user.Email, user.Role); }
}
[ApiController, Route("api/auth")]
public sealed class AuthController(AppDbContext db, IValidator<RegisterRequest> registerValidator, IValidator<LoginRequest> loginValidator, TokenService tokens) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken ct) { await registerValidator.ValidateAndThrowAsync(request, ct); var email = request.Email.Trim().ToLowerInvariant(); if (await db.Users.AnyAsync(x => x.Email == email, ct)) return Conflict(new ProblemDetails { Status = 409, Title = "Email is already registered" }); var user = new User { Email = email, PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password) }; db.Users.Add(user); await db.SaveChangesAsync(ct); return Created("/api/auth/me", tokens.Create(user)); }
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken ct) { await loginValidator.ValidateAndThrowAsync(request, ct); var email = request.Email.Trim().ToLowerInvariant(); var user = await db.Users.SingleOrDefaultAsync(x => x.Email == email, ct); if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)) return Unauthorized(new ProblemDetails { Status = 401, Title = "Invalid credentials" }); return Ok(tokens.Create(user)); }
}

