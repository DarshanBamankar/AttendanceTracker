const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

// Create database file in the project root
const dbPath = path.join(__dirname, '..', 'attendance.db');
const db = new sqlite3.Database(dbPath);

console.log('Setting up database...');

db.serialize(() => {
  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create students table (for additional student info)
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      student_id TEXT UNIQUE NOT NULL,
      grade TEXT NOT NULL CHECK (grade IN ('A', 'B', 'C', 'D', 'E')),
      section TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Create teachers table (for additional teacher info)
  db.run(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      teacher_id TEXT UNIQUE NOT NULL,
      subject TEXT,
      grade TEXT CHECK (grade IN ('A', 'B', 'C', 'D', 'E')),
      section TEXT,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Create attendance table
  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      date DATE NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')),
      marked_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students (id),
      FOREIGN KEY (marked_by) REFERENCES users (id),
      UNIQUE(student_id, date)
    )
  `);

  // Insert default teacher account
  const defaultTeacherPassword = bcrypt.hashSync('teacher123', 10);
  db.run(`
    INSERT OR IGNORE INTO users (username, password, email, full_name, role)
    VALUES ('teacher', ?, 'teacher@school.com', 'Default Teacher', 'teacher')
  `, [defaultTeacherPassword], function() {
    if (this.lastID) {
      // Insert teacher record
      db.run(`
        INSERT OR IGNORE INTO teachers (user_id, teacher_id, subject, grade, section)
        VALUES (?, 'T001', 'General', 'A', '1')
      `, [this.lastID]);
    }
  });

  // Insert default student accounts for different grades and sections
  const defaultStudents = [
    { username: 'student1', password: 'student123', email: 'student1@school.com', full_name: 'John Doe', student_id: 'ST001', grade: 'A', section: '1' },
    { username: 'student2', password: 'student123', email: 'student2@school.com', full_name: 'Jane Smith', student_id: 'ST002', grade: 'A', section: '1' },
    { username: 'student3', password: 'student123', email: 'student3@school.com', full_name: 'Mike Johnson', student_id: 'ST003', grade: 'B', section: '1' },
    { username: 'student4', password: 'student123', email: 'student4@school.com', full_name: 'Sarah Wilson', student_id: 'ST004', grade: 'B', section: '2' },
    { username: 'student5', password: 'student123', email: 'student5@school.com', full_name: 'David Brown', student_id: 'ST005', grade: 'C', section: '1' },
  ];

  defaultStudents.forEach(student => {
    const hashedPassword = bcrypt.hashSync(student.password, 10);
    
    // Insert user
    db.run(`
      INSERT OR IGNORE INTO users (username, password, email, full_name, role)
      VALUES (?, ?, ?, ?, 'student')
    `, [student.username, hashedPassword, student.email, student.full_name], function() {
      if (this.lastID) {
        // Insert student record
        db.run(`
          INSERT OR IGNORE INTO students (user_id, student_id, grade, section)
          VALUES (?, ?, ?, ?)
        `, [this.lastID, student.student_id, student.grade, student.section]);
      }
    });
  });

  console.log('Database setup complete!');
  console.log('Default accounts:');
  console.log('Teacher: username: teacher, password: teacher123');
  console.log('Students: username: student1-5, password: student123');
  console.log('Grades available: A, B, C, D, E');
  console.log('Sections available: 1, 2, 3, 4, 5');
});

db.close(); 