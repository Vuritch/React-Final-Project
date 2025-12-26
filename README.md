# MedCare - Clinic Management System

A modern, full-featured clinic management system built with React. This application provides a comprehensive solution for managing patients, doctors, appointments, and medical records with role-based access control.

![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6.x-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.x-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

## Features

### Authentication & Authorization
- Secure login and registration system
- Role-based access control (Admin, Doctor, Patient)
- Protected routes with authentication guards

### Admin Dashboard
- Complete user management (CRUD operations)
- Patient and doctor oversight
- Appointment management across the clinic
- System-wide statistics and analytics

### Doctor Dashboard
- View and manage assigned patients
- Schedule and track appointments
- Access patient medical records
- Update appointment statuses

### Patient Dashboard
- Book appointments with available doctors
- View personal medical history
- Track upcoming appointments
- Manage profile information

### Core Modules
- **Patient Management** - Add, edit, view, and delete patient records
- **Doctor Management** - Manage doctor profiles and specializations
- **Appointment System** - Full appointment scheduling with status tracking
- **Medical Records** - Comprehensive medical history tracking

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | Frontend framework |
| React Router v6 | Client-side routing |
| Axios | HTTP client for API calls |
| Tailwind CSS | Utility-first CSS styling |
| JSON Server | Mock REST API backend |
| Vite | Build tool and dev server |

## Project Structure

```
src/
├── components/
│   ├── common/          # Shared components (Pagination, SearchFilter, etc.)
│   ├── layout/          # Layout components (Sidebar, Topbar, PageShell)
│   └── ui/              # UI primitives (Button, Card, Input, Modal, etc.)
├── pages/
│   ├── auth/            # Login & Register pages
│   ├── dashboard/       # Role-specific dashboards
│   ├── patients/        # Patient management pages
│   ├── doctors/         # Doctor management pages
│   ├── appointments/    # Appointment management pages
│   ├── records/         # Medical records pages
│   └── notfound/        # 404 page
├── services/            # API service layer (Axios instances)
├── context/             # React Context for state management
├── routes/              # Route configurations and guards
└── utils/               # Utility functions and helpers
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Vuritch/React-Final-Project.git
   cd React-Final-Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the JSON Server (Backend)**
   ```bash
   npm run server
   ```
   This will start the mock API server on `http://localhost:3001`

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@clinic.com | admin123 |
| Doctor | doctor@clinic.com | doctor123 |
| Patient | patient@clinic.com | patient123 |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run server` | Start JSON Server backend |
| `npm run lint` | Run ESLint |

## Key React Concepts Used

This project demonstrates proficiency in:

- **useState** - Managing component-level state
- **useEffect** - Handling side effects and API calls
- **useRef** - DOM references and mutable values
- **React Router** - Navigation, route protection, and URL parameters
- **Axios** - HTTP requests with interceptors
- **Props** - Component composition and data flow
- **Conditional Rendering** - Role-based UI components
- **Form Handling** - Controlled components with validation

## Screenshots

### Login Page
Modern authentication interface with form validation

### Admin Dashboard
Comprehensive overview with statistics and quick actions

### Patient Management
Full CRUD operations with search and pagination

### Appointment Scheduling
Intuitive booking system with status tracking

## API Endpoints

The JSON Server provides RESTful endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /users | Fetch all users |
| POST | /users | Create new user |
| GET | /patients | Fetch all patients |
| POST | /patients | Create new patient |
| GET | /doctors | Fetch all doctors |
| GET | /appointments | Fetch all appointments |
| POST | /appointments | Create appointment |
| PATCH | /appointments/:id | Update appointment |
| GET | /records | Fetch medical records |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Author

**Vuritch**

- GitHub: [@Vuritch](https://github.com/Vuritch)

---

Made with React for the React Final Project
