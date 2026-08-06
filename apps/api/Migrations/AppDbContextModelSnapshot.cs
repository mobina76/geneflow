using GeneFlow.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
namespace GeneFlow.Api.Migrations;
[DbContext(typeof(AppDbContext))]
public sealed class AppDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder b)
    {
        b.HasAnnotation("ProductVersion", "10.0.0");
        b.Entity("GeneFlow.Api.Modules.Auth.User", e => { e.Property<Guid>("Id").ValueGeneratedOnAdd(); e.Property<DateTimeOffset>("CreatedAt"); e.Property<string>("Email").IsRequired().HasMaxLength(320); e.Property<string>("PasswordHash").IsRequired(); e.Property<string>("Role").IsRequired().HasMaxLength(32); e.HasKey("Id"); e.HasIndex("Email").IsUnique(); e.ToTable("users"); });
        b.Entity("GeneFlow.Api.Modules.Projects.ResearchProject", e => { e.Property<Guid>("Id").ValueGeneratedOnAdd(); e.Property<DateTimeOffset>("CreatedAt"); e.Property<string>("Description").IsRequired().HasMaxLength(2000); e.Property<string>("Name").IsRequired().HasMaxLength(200); e.Property<Guid>("OwnerId"); e.HasKey("Id"); e.HasIndex("OwnerId"); e.ToTable("research_projects"); e.HasOne("GeneFlow.Api.Modules.Auth.User", null).WithMany().HasForeignKey("OwnerId").OnDelete(DeleteBehavior.Cascade).IsRequired(); });
    }
}
