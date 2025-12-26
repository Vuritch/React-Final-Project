# Clinic Management System - Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

## Installation Steps

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Start the Application

The easiest way to run both the React app and JSON Server together:

\`\`\`bash
npm start
\`\`\`

This will start:
- **React App (Vite)** on `http://localhost:5173`
- **JSON Server API** on `http://localhost:4000`

### 3. Alternative: Run Separately

If you need to run them separately:

\`\`\`bash
# Terminal 1 - React App
npm run dev

# Terminal 2 - JSON Server
npm run server
\`\`\`

## Verifying JSON Server

### Check if JSON Server is Running

Open your browser and visit: `http://localhost:4000/doctors`

You should see a JSON response with the list of doctors.

### Test All Endpoints

- `http://localhost:4000/users` - User accounts
- `http://localhost:4000/patients` - Patient records
- `http://localhost:4000/doctors` - Doctor records
- `http://localhost:4000/appointments` - Appointments
- `http://localhost:4000/medicalRecords` - Medical records
- `http://localhost:4000/prescriptions` - Prescriptions

## Data Persistence

All data is stored in `db/db.json`. When you:
- **Add** a doctor/patient/appointment → Data is saved to `db.json`
- **Edit** a record → Changes are saved to `db.json`
- **Delete** a record → Data is removed from `db.json`

The `db.json` file acts as your database. JSON Server automatically handles all CRUD operations.

## Troubleshooting

### Issue: "Failed to delete doctor" Error

**Cause:** JSON Server is not running or not accessible

**Solution:**
1. Make sure `npm start` or `npm run server` is running
2. Check if port 4000 is free: `netstat -ano | findstr :4000` (Windows)
3. Restart the JSON Server: Stop and run `npm run server` again

### Issue: Changes Not Persisting

**Cause:** JSON Server might have crashed or db.json has permission issues

**Solution:**
1. Check if JSON Server terminal shows any errors
2. Verify `db/db.json` file exists and is not corrupted
3. Restart JSON Server

### Issue: Port Already in Use

**Cause:** Another application is using port 4000

**Solution:**
1. Find and stop the application using port 4000
2. Or change the port in `package.json`:
   \`\`\`json
   "server": "json-server --watch db/db.json --port 5000"
   \`\`\`
   And update `src/services/apiClient.js`:
   \`\`\`javascript
   baseURL: "http://localhost:5000"
   \`\`\`

## Demo Accounts

| Role    | Email                | Password |
|---------|---------------------|----------|
| Admin   | admin@clinic.com    | 1234     |
| Doctor  | doctor@clinic.com   | 1234     |
| Patient | patient@clinic.com  | 1234     |

## Features Overview

### Admin Can:
- ✅ View, Add, Edit, Delete doctors
- ✅ View, Add, Edit, Delete patients
- ✅ View all appointments
- ✅ Manage medical records
- ✅ View prescriptions

### Doctor Can:
- ✅ View their appointments
- ✅ Accept/Reject appointment requests
- ✅ Add medical records after appointments
- ✅ Write prescriptions
- ✅ View patient information

### Patient Can:
- ✅ Book new appointments with available doctors
- ✅ View their appointment history
- ✅ View their medical records
- ✅ View their prescriptions
- ✅ Update their profile

## Project Structure

\`\`\`
clinic-management/
├── db/
│   └── db.json                 # JSON Server database
├── src/
│   ├── components/             # Reusable components
│   ├── pages/                  # Page components
│   ├── services/               # API service files
│   ├── context/                # React Context (Auth, Theme)
│   └── App.jsx                 # Main app component
├── package.json                # Dependencies and scripts
└── README.md                   # Project documentation
\`\`\`

## Important Notes

1. **Always run JSON Server** - The app won't work without it
2. **Data is real** - All CRUD operations persist to `db.json`
3. **Backup your data** - Copy `db/db.json` before testing destructive operations
4. **Use confirmation dialogs** - They prevent accidental deletions

## Need Help?

If you encounter issues:
1. Check console for error messages (F12 in browser)
2. Verify JSON Server is running in terminal
3. Check Network tab in DevTools to see API requests
4. Ensure `db/db.json` is valid JSON format
