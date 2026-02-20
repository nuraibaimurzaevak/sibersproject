using FluentValidation;
using Sibers.BusinessLogic.DTOs;

namespace Sibers.BusinessLogic.Validators
{
    /// <summary>
    /// Validator for employee creation requests
    /// </summary>
    public class CreateEmployeeRequestValidator : AbstractValidator<CreateEmployeeDto>
    {
        public CreateEmployeeRequestValidator()
        {
            // First name validation
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("First name is required")
                .MaximumLength(100).WithMessage("First name cannot exceed 100 characters");

            // Last name validation
            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("Last name is required")
                .MaximumLength(100).WithMessage("Last name cannot exceed 100 characters");

            // Email validation
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format");

            // Password validation
            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required")
                .MinimumLength(6).WithMessage("Password must be at least 6 characters");

            // Role validation
            RuleFor(x => x.Role)
                .NotEmpty().WithMessage("Role is required")
                .Must(BeValidRole).WithMessage("Role must be Director, ProjectManager, or Employee");
        }

        /// <summary>
        /// Checks if role is valid system role
        /// </summary>
        private bool BeValidRole(string role)
        {
            var validRoles = new[] { "Director", "ProjectManager", "Employee" };
            return validRoles.Contains(role);
        }
    }
}