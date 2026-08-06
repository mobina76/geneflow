using System.Security.Claims;
using FluentValidation;
using GeneFlow.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace GeneFlow.Api.Modules.Projects;
public sealed class ResearchProject { public Guid Id { get; set; } = Guid.NewGuid(); public required string Name { get; set; } public string Description { get; set; } = ""; public Guid OwnerId { get; set; } public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow; }
public sealed record CreateProjectRequest(string Name, string Description);
public sealed record ProjectResponse(Guid Id, string Name, string Description, DateTimeOffset CreatedAt);
public sealed class CreateProjectValidator : AbstractValidator<CreateProjectRequest> { public CreateProjectValidator() { RuleFor(x => x.Name).NotEmpty().MaximumLength(200); RuleFor(x => x.Description).MaximumLength(2000); } }
[ApiController, Authorize(Roles = "Researcher,Admin"), Route("api/projects")]
public sealed class ProjectsController(AppDbContext db, IValidator<CreateProjectRequest> validator) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub")!);
    [HttpPost]
    public async Task<ActionResult<ProjectResponse>> Create(CreateProjectRequest request, CancellationToken ct) { await validator.ValidateAndThrowAsync(request, ct); var p = new ResearchProject { Name = request.Name.Trim(), Description = request.Description.Trim(), OwnerId = UserId }; db.Projects.Add(p); await db.SaveChangesAsync(ct); return CreatedAtAction(nameof(Get), new { id = p.Id }, Map(p)); }
    [HttpGet]
    public async Task<IReadOnlyList<ProjectResponse>> List(CancellationToken ct) => await db.Projects.Where(x => x.OwnerId == UserId).OrderByDescending(x => x.CreatedAt).Select(x => new ProjectResponse(x.Id, x.Name, x.Description, x.CreatedAt)).ToListAsync(ct);
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProjectResponse>> Get(Guid id, CancellationToken ct) { var p = await db.Projects.SingleOrDefaultAsync(x => x.Id == id && x.OwnerId == UserId, ct); return p is null ? NotFound(new ProblemDetails { Status = 404, Title = "Project not found" }) : Ok(Map(p)); }
    private static ProjectResponse Map(ResearchProject p) => new(p.Id, p.Name, p.Description, p.CreatedAt);
}
