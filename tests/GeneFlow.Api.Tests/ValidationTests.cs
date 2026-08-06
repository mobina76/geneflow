using GeneFlow.Api.Modules.Auth;
using GeneFlow.Api.Modules.Projects;
using Xunit;
namespace GeneFlow.Api.Tests;
public sealed class ValidationTests
{
    [Fact] public void Registration_rejects_weak_password() => Assert.False(new RegisterValidator().Validate(new("researcher@example.com", "weak")).IsValid);
    [Fact] public void Project_requires_a_name() => Assert.False(new CreateProjectValidator().Validate(new("", "Study")).IsValid);
}
