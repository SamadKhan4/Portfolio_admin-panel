# Admin Panel for Portfolio Website

A separate admin dashboard for managing portfolio projects and contact messages.

## Features

- **Admin Authentication**: Secure login with JWT tokens
- **Projects Management**: Create, edit, delete, and view projects
- **Contact Messages**: View and manage contact form submissions
- **Dashboard Overview**: Quick stats and navigation

## Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

## Getting Started

### Prerequisites

Make sure you have:
- Node.js (version 20.19+ recommended)
- The backend API server running on `http://localhost:5000`

### Installation

1. Navigate to the admin panel directory:
```bash
cd admin-panel
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and go to:
```
http://localhost:3000
```

## Project Structure

```
admin-panel/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   │   ├── Login.jsx          # Admin login page
│   │   ├── Dashboard.jsx      # Main dashboard
│   │   ├── Projects.jsx       # Projects management
│   │   └── ContactMessages.jsx # Contact messages view
│   ├── services/
│   │   └── adminApi.js        # API service functions
│   ├── index.css              # Tailwind CSS styles
│   └── main.jsx               # App entry point
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## API Endpoints Used

### Authentication
- `POST /api/auth/login` - Admin login

### Projects (Protected)
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Contact Messages (Protected)
- `GET /api/contact` - Get all contact messages

## Usage

1. **Login**: Use the default credentials to access the admin panel
2. **Dashboard**: View overview and navigate to different sections
3. **Projects**: 
   - Add new projects with title, description, image, technologies
   - Edit existing projects
   - Delete projects
   - Mark projects as featured
4. **Contact Messages**: 
   - View all submitted messages
   - Read message details
   - Reply via email

## Security

- All admin routes are protected with JWT authentication
- Tokens are stored in localStorage
- Automatic logout on token expiration
- Protected routes redirect to login when not authenticated

## Development

To build for production:
```bash
npm run build
```

To preview the production build:
```bash
npm run preview
```

## Environment Variables

Create a `.env` file in the admin-panel directory to configure the API base URL:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Notes

- The admin panel runs on port 3000 by default
- Make sure the backend API is running on port 5000
- The admin panel is completely separate from the main portfolio frontend
- All data is fetched from the same backend API