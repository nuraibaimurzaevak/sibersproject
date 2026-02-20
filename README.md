# Sibers PM - Project Management System

Test assignment for C# (ASP.NET) Developer position at Sibers.

## ✅ Completed Tasks

### Main Task
- 3-layer architecture (Domain, DataAccess, BusinessLogic, WebAPI)
  
- SQLite database, Entity Framework Code First
  
- CRUD: Projects, Employees, Tasks
  
- 5-step wizard with AJAX employee search & HTML5 drag-drop file upload
  
- React.js frontend

### Additional Task 1: Tasks
- Task entity with EF Code First
  
- Status enum: ToDo / InProgress / Done
  
- Assign executors, filter & sort

### Additional Task 2: Authorization
- ASP.NET Core Identity + JWT
  
- 3 roles: **Director** | **ProjectManager** | **Employee**

| Role | Permissions |
|------|-------------|
| Director | Full access |

| ProjectManager | Manage own projects, tasks, team |

| Employee | View projects, update own task status |

## 🚀 Quick Start

### Backend

cd backend/src/Sibers.WebAPI

dotnet run

# http://localhost:5202


### Frontend

cd frontend

npm install

npm start

# http://localhost:5173


# 🛠 Tech Stack

Backend: .NET 8, ASP.NET Core Web API, EF Core, SQLite, JWT

Frontend: React 18, React Router, CSS Modules

📁 Project Structure

backend/src/

├── Sibers.Domain/        # Entities

├── Sibers.DataAccess/    # DbContext, Repositories

├── Sibers.BusinessLogic/ # Services, DTOs

└── Sibers.WebAPI/        # Controllers

frontend/src/

├── components/           # Reusable UI

├── pages/                # Screens

└── services/             # API calls

# ✨ Key Features
Wizard: 5 steps → Basic info → Companies → Manager (PM/Director only) → Executors (Employee only) → Documents

Role filtering: Manager dropdown shows only PMs/Directors; Team search shows only Employees

Documents: Upload, download, delete (10MB max)

Tasks: Create, assign, change status


