using GeneFlow.Api.Modules.Auth;
using GeneFlow.Api.Modules.Projects;
using Microsoft.EntityFrameworkCore;
namespace GeneFlow.Api.Data;
public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<ResearchProject> Projects => Set<ResearchProject>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>(e => { e.ToTable("users"); e.HasKey(x => x.Id); e.HasIndex(x => x.Email).IsUnique(); e.Property(x => x.Email).HasMaxLength(320); e.Property(x => x.Role).HasMaxLength(32); });
        b.Entity<ResearchProject>(e => { e.ToTable("research_projects"); e.HasKey(x => x.Id); e.Property(x => x.Name).HasMaxLength(200); e.Property(x => x.Description).HasMaxLength(2000); e.HasOne<User>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Cascade); });
    }
}

