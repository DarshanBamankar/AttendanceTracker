# Student Attendance Tracking Website

A comprehensive web application for tracking student attendance with role-based access control for teachers and students.

## 🚀 Features

### 👨‍🏫 Teacher Features
- **Secure Login**: JWT-based authentication
- **Student Management**: View all students with filtering by grade and section
- **Attendance Marking**: Mark daily attendance as Present, Absent, or Late
- **Real-time Updates**: Instant attendance status updates
- **Date-based Management**: Select specific dates for attendance tracking

### 👨‍🎓 Student Features
- **Personal Dashboard**: View individual attendance records
- **Statistics Overview**: Visual representation of attendance patterns
- **Date Filtering**: Browse attendance by specific dates
- **Status Tracking**: Monitor Present, Absent, and Late records

### 🔐 Security Features
- **Role-based Access Control**: Teachers and students have different permissions
- **JWT Authentication**: Secure token-based authentication
- **Protected Routes**: API endpoints and pages are properly secured
- **Password Hashing**: Bcrypt encryption for user passwords

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: TailwindCSS with custom component classes
- **Database**: SQLite with proper relational schema
- **Authentication**: JWT tokens with bcrypt password hashing
- **Icons**: Lucide React for consistent iconography
- **State Management**: React hooks for local state

## 📁 Project Structure

```
student-attendance-tracker/
├── app/                          # Next.js app directory
│   ├── api/                     # API routes
│   │   ├── auth/               # Authentication endpoints
│   │   ├── attendance/         # Attendance management
│   │   └── students/           # Student information
│   ├── teacher/                # Teacher dashboard
│   ├── student/                # Student dashboard
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Login page
├── lib/                         # Utility libraries
│   ├── auth.ts                 # Authentication helpers
│   └── database.ts             # Database utilities
├── scripts/                     # Setup scripts
│   └── setup-database.js       # Database initialization
├── package.json                 # Dependencies and scripts
├── tailwind.config.js          # TailwindCSS configuration
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Project documentation
```

## 🗄️ Database Schema

### Users Table
- `id`: Primary key
- `username`: Unique username
- `password`: Hashed password
- `email`: User email
- `full_name`: User's full name
- `role`: User role (teacher/student)
- `created_at`: Account creation timestamp

### Students Table
- `id`: Primary key
- `user_id`: Foreign key to users table
- `student_id`: Unique student identifier
- `grade`: Student's grade level
- `section`: Student's section/class

### Attendance Table
- `id`: Primary key
- `student_id`: Foreign key to students table
- `date`: Attendance date
- `status`: Attendance status (present/absent/late)
- `marked_by`: Teacher who marked the attendance
- `created_at`: Record creation timestamp

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd student-attendance-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup the database**
   ```bash
   npm run db:setup
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔑 Default Accounts

### Teacher Account
- **Username**: `teacher`
- **Password**: `teacher123`
- **Access**: Full attendance management capabilities

### Student Accounts
- **Username**: `student1`, `student2`, `student3`
- **Password**: `student123`
- **Access**: View personal attendance records only

## 📱 Usage Guide

### For Teachers
1. Login with teacher credentials
2. Select a date for attendance marking
3. Filter students by grade/section if needed
4. Mark attendance for each student (Present/Absent/Late)
5. View real-time attendance status updates

### For Students
1. Login with student credentials
2. View personal information and statistics
3. Browse attendance records by date
4. Monitor attendance patterns and percentages

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance (teachers only)

### Students
- `GET /api/students` - Get student information

## 🎨 Customization

### Styling
- Modify `tailwind.config.js` for theme customization
- Update `app/globals.css` for custom component styles

### Database
- Edit `scripts/setup-database.js` to modify initial data
- Update database schema in the setup script

### Features
- Add new attendance statuses in the database schema
- Implement additional filtering options
- Add export functionality for attendance reports

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
Create a `.env.local` file:
```env
JWT_SECRET=your-secure-secret-key
DATABASE_URL=your-database-connection-string
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔮 Future Enhancements

- [ ] Email notifications for attendance
- [ ] Mobile app development
- [ ] Advanced reporting and analytics
- [ ] Integration with school management systems
- [ ] Bulk attendance import/export
- [ ] Attendance trends and predictions 