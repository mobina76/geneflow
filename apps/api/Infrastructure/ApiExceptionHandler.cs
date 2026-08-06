using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
namespace GeneFlow.Api.Infrastructure;
public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        logger.LogError(exception, "Unhandled request error");
        var (status, title, errors) = exception switch
        {
            ValidationException v => (400, "Validation failed", v.Errors.GroupBy(x => x.PropertyName).ToDictionary(g => g.Key, g => g.Select(x => x.ErrorMessage).ToArray())),
            UnauthorizedAccessException => (401, "Unauthorized", null),
            KeyNotFoundException => (404, "Resource not found", null),
            _ => (500, "An unexpected error occurred", null)
        };
        ProblemDetails problem = errors is null ? new() : new HttpValidationProblemDetails(errors);
        problem.Status = status; problem.Title = title; problem.Extensions["traceId"] = context.TraceIdentifier;
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(problem, ct);
        return true;
    }
}

