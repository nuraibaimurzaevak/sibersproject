using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Sibers.Domain.Entities;

namespace Sibers.DataAccess
{
    /// <summary>
    /// Main database context with Identity and entity configurations
    /// </summary>
    public class SibersDbContext : IdentityDbContext<IdentityUser>
    {
        public SibersDbContext(DbContextOptions<SibersDbContext> options) : base(options)
        {
        }
        // Entity sets
        public DbSet<Employee> Employees { get; set; }
        public DbSet<Project> Projects { get; set; }
        public DbSet<ProjectTask> Tasks { get; set; }
        public DbSet<Document> Documents { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Store enum as string in SQLite
            modelBuilder.Entity<ProjectTask>()
                .Property(t => t.Status)
                .HasConversion<string>();

            // Many-to-many: Project <-> Employees (team members)
            modelBuilder.Entity<Project>()
                .HasMany(p => p.Employees)
                .WithMany(e => e.Projects)
                .UsingEntity<Dictionary<string, object>>(
                    "ProjectEmployee",
                    j => j.HasOne<Employee>().WithMany().HasForeignKey("EmployeeId"),
                    j => j.HasOne<Project>().WithMany().HasForeignKey("ProjectId"));

            // Many-to-many: Task <-> Assignees
            modelBuilder.Entity<ProjectTask>()
                .HasMany(t => t.Assignees)
                .WithMany(e => e.AssignedTasks)
                .UsingEntity<Dictionary<string, object>>(
                    "TaskAssignee",
                    j => j.HasOne<Employee>().WithMany().HasForeignKey("EmployeeId"),
                    j => j.HasOne<ProjectTask>().WithMany().HasForeignKey("TaskId"));

            // Project -> Tasks (cascade delete)
            modelBuilder.Entity<ProjectTask>()
                .HasOne(t => t.Project)
                .WithMany(p => p.Tasks)
                .HasForeignKey(t => t.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Employee (Manager) -> Projects (restrict delete)
            modelBuilder.Entity<Project>()
                .HasOne(p => p.Manager)
                .WithMany(e => e.ManagedProjects)
                .HasForeignKey(p => p.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Employee (Author) -> Tasks (restrict delete)
            modelBuilder.Entity<ProjectTask>()
                .HasOne(t => t.Author)
                .WithMany(e => e.AuthoredTasks)
                .HasForeignKey(t => t.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);

            // Project -> Documents (cascade delete)
            modelBuilder.Entity<Document>()
                .HasOne(d => d.Project)
                .WithMany(p => p.Documents)
                .HasForeignKey(d => d.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Index for employee search
            modelBuilder.Entity<Employee>()
                .HasIndex(e => new { e.LastName, e.FirstName, e.MiddleName });

            // Cascade delete: Employee -> IdentityUser
            modelBuilder.Entity<Employee>()
                .HasOne<IdentityUser>()
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}