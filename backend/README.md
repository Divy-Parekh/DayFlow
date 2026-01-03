# DayFlow Backend

The backend API for DayFlow HRMS, built with Node.js, Express, and TypeScript.

## Architecture

*   **Modular:** Features organized by domain (Auth, Employees, Attendance, etc.).
*   **Database:** PostgreSQL with Prisma ORM.
*   **Authentication:** JWT with RBAC (Role-Based Access Control).

## Key Scripts

*   `npm run dev`: Start development server (watch mode).
*   `npm run build`: Build for production.
*   `npm start`: Start production server.
*   `npx prisma studio`: Open database GUI.
*   `npx prisma db seed`: Seed database with demo data.

## Environment Variables

See `.env.example` for required variables.
