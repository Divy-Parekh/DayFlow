
# DayFlow HRMS

"Every workday, perfectly aligned."

DayFlow is a comprehensive Human Resource Management System (HRMS) designed to streamline employee management, attendance tracking, leave management, and payroll processing.

## Tech Stack

*   **Frontend:** React.js, TypeScript, Redux Toolkit, RTK Query, Vite, CSS Modules
*   **Backend:** Node.js, Express.js, TypeScript, Prisma ORM
*   **Database:** PostgreSQL
*   **Infrastructure:** Docker, Docker Compose

## Features

*   **Authentication:** Secure JWT-based login with Role-Based Access Control (RBAC).
*   **Employee Management:** Admin/HR can add, update, and manage employee profiles.
*   **Attendance:**
    *   Real-time Check-In/Check-Out.
    *   Daily work hour calculation.
    *   Attendance history and summaries.
*   **Leave Management:**
    *   Employee leave requests (Paid, Sick, Casual, Unpaid).
    *   Admin/HR approval workflow.
    *   Balance tracking.
*   **Payroll:**
    *   Salary structure management.
    *   Automated payslip generation based on attendance and tax deductions.
    *   PDF download (UI placeholder).

## Getting Started

### Prerequisites

*   Node.js (v18+)
*   Docker & Docker Compose (optional but recommended)
*   PostgreSQL (if running locally)

### Quick Start (Docker)

1.  Clone the repository.
2.  Run the application stack:
    ```bash
    docker-compose up --build
    ```
3.  Access the application:
    *   Frontend: [http://localhost:5173](http://localhost:5173)
    *   Backend API: [http://localhost:3000](http://localhost:3000)

### Manual Setup (Local Development)

#### Backend

1.  Navigate to `backend`:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables:
    *   Copy `.env.example` to `.env`
    *   Update `DATABASE_URL` to point to your local PostgreSQL instance.
4.  Run database migrations and seed data:
    ```bash
    npx prisma migrate dev --name init
    npx prisma db seed
    ```
5.  Start the server:
    ```bash
    npm run dev
    ```

#### Frontend

1.  Navigate to `frontend`:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

## Default Credentials

*   **Admin:** `admin@dayflow.com` / `password@123`
*   **HR:** `hr@dayflow.com` / `password@123`
*   **Employee:** `john.doe@dayflow.com` / `password@123`

## Project Structure

*   `backend/`: Node.js/Express API
*   `frontend/`: React/Vite Application
*   `docker-compose.yml`: Full stack orchestration
