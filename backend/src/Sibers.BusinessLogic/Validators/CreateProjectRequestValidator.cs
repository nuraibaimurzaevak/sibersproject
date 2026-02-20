using FluentValidation;
using Sibers.BusinessLogic.DTOs;

namespace Sibers.BusinessLogic.Validators
{
    /// <summary>
   /// Validator for project creation and update requests
    /// </summary>
    public class CreateProjectRequestValidator : AbstractValidator<CreateProjectDto>
    {
        public CreateProjectRequestValidator()
        {
            // Project name validation
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Project name is required")
                .MaximumLength(200);

            // Customer company validation
            RuleFor(x => x.CustomerCompany)
                .NotEmpty().WithMessage("Customer company is required")
                .MaximumLength(200);

            // Executor company validation
            RuleFor(x => x.ExecutorCompany)
                .NotEmpty().WithMessage("Executor company is required")
                .MaximumLength(200);

            // Start date validation
            RuleFor(x => x.StartDate)
                .NotEmpty().WithMessage("Start date is required");

            // End date validation - must be after start date
            RuleFor(x => x.EndDate)
                .NotEmpty().WithMessage("End date is required")
                .GreaterThan(x => x.StartDate).WithMessage("End date must be after start date");

            // Priority validation - between 1 and 10
            RuleFor(x => x.Priority)
                .InclusiveBetween(1, 10).WithMessage("Priority must be between 1 and 10");

            // Manager validation - must be selected
            RuleFor(x => x.ManagerId)
                .GreaterThan(0).WithMessage("Project manager is required");
        }
    }
}