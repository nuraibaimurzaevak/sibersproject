using Microsoft.EntityFrameworkCore;
using Sibers.Domain.Entities;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Sibers.DataAccess.Repositories
{
    /// <summary>
    /// Project repository with specific queries
    /// </summary>
    public class ProjectRepository : Repository<Project>
    {
        private readonly SibersDbContext _context;

        public ProjectRepository(SibersDbContext context) : base(context)
        {
            _context = context;
        }

        /// <summary>
        /// Get project with all related data
        /// </summary>
        public async Task<Project> GetByIdWithDetailsAsync(int id)
        {
            return await _context.Projects
                .Include(p => p.Manager)
                .Include(p => p.Employees)
                .Include(p => p.Tasks)
                    .ThenInclude(t => t.Author)
                .Include(p => p.Tasks)
                    .ThenInclude(t => t.Assignees)  // <-- ИСПРАВЛЕНО: Assignees вместо Assignee
                .Include(p => p.Documents)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        /// <summary>
        /// Get projects with filters
        /// </summary>
        public async Task<IEnumerable<Project>> GetProjectsAsync(int? priority = null, System.DateTime? startDateFrom = null, System.DateTime? startDateTo = null)
        {
            var query = _context.Projects
                .Include(p => p.Manager)
                .Include(p => p.Employees)
                .AsQueryable();

            if (priority.HasValue)
                query = query.Where(p => p.Priority == priority.Value);

            if (startDateFrom.HasValue)
                query = query.Where(p => p.StartDate >= startDateFrom.Value);

            if (startDateTo.HasValue)
                query = query.Where(p => p.StartDate <= startDateTo.Value);

            return await query.ToListAsync();
        }
    }
}