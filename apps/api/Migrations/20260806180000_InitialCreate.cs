using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Infrastructure;
using GeneFlow.Api.Data;
namespace GeneFlow.Api.Migrations;
[DbContext(typeof(AppDbContext))]
[Migration("20260806180000_InitialCreate")]
public partial class InitialCreate : Migration
{
    protected override void Up(MigrationBuilder m) { m.CreateTable("users", t => new { Id = t.Column<Guid>("uuid"), Email = t.Column<string>("character varying(320)", maxLength: 320), PasswordHash = t.Column<string>("text"), Role = t.Column<string>("character varying(32)", maxLength: 32), CreatedAt = t.Column<DateTimeOffset>("timestamp with time zone") }, c => c.PrimaryKey("PK_users", x => x.Id)); m.CreateIndex("IX_users_Email", "users", "Email", unique: true); m.CreateTable("research_projects", t => new { Id = t.Column<Guid>("uuid"), Name = t.Column<string>("character varying(200)", maxLength: 200), Description = t.Column<string>("character varying(2000)", maxLength: 2000), OwnerId = t.Column<Guid>("uuid"), CreatedAt = t.Column<DateTimeOffset>("timestamp with time zone") }, c => { c.PrimaryKey("PK_research_projects", x => x.Id); c.ForeignKey("FK_research_projects_users_OwnerId", x => x.OwnerId, "users", "Id", onDelete: ReferentialAction.Cascade); }); m.CreateIndex("IX_research_projects_OwnerId", "research_projects", "OwnerId"); }
    protected override void Down(MigrationBuilder m) { m.DropTable("research_projects"); m.DropTable("users"); }
}
