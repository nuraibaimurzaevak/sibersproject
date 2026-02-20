using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace Sibers.DataAccess.Repositories
{

    /// <summary>
    /// Unit of work pattern implementation for managing repositories and transactions
    /// </summary>
    public class UnitOfWork : IUnitOfWork
    {
        private readonly SibersDbContext _context;
        
        private IRepository<Domain.Entities.Employee> _employees;
        private IRepository<Domain.Entities.Project> _projects;
        private IRepository<Domain.Entities.ProjectTask> _tasks;
        private IRepository<Domain.Entities.Document> _documents;

        public UnitOfWork(SibersDbContext context)
        {
            _context = context;
        }

         /// <summary>
        /// Employee repository
        /// </summary>
        public IRepository<Domain.Entities.Employee> Employees => 
            _employees ??= new Repository<Domain.Entities.Employee>(_context);

        /// <summary>
        /// Project repository
        /// </summary>
        public IRepository<Domain.Entities.Project> Projects => 
            _projects ??= new Repository<Domain.Entities.Project>(_context);

        /// <summary>
        /// Task repository
        /// </summary>
        public IRepository<Domain.Entities.ProjectTask> Tasks => 
            _tasks ??= new Repository<Domain.Entities.ProjectTask>(_context);

        /// <summary>
        /// Document repository
        /// </summary>
        public IRepository<Domain.Entities.Document> Documents => 
            _documents ??= new Repository<Domain.Entities.Document>(_context);

        /// <summary>
        /// Direct access to DbContext for raw queries
        /// </summary>
        public DbContext Context => _context;

        /// <summary>
        /// Saves all changes in single transaction
        /// </summary>
        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }
    }
}