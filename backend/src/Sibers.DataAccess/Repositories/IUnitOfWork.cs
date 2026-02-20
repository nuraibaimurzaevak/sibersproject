using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace Sibers.DataAccess.Repositories
{
    public interface IUnitOfWork
    {
        IRepository<Domain.Entities.Employee> Employees { get; }
        IRepository<Domain.Entities.Project> Projects { get; }
        IRepository<Domain.Entities.ProjectTask> Tasks { get; }
        IRepository<Domain.Entities.Document> Documents { get; }
        
        DbContext Context { get; }

        Task<int> SaveChangesAsync();
    }
}