# Student Registration Application

A complete **College Mini Project** built with **HTML5, CSS3, JavaScript (ES6+), PHP 8+ (PDO), and MySQL**.  
It provides a clean, responsive portal to register students, manage records (Create, Read, Update, Delete), search and filter by course, view live summary statistics, and export records to CSV.

---

## Features

- **Student Registration Form** with client-side & server-side validation:
  - Full Name, Roll Number (unique), Date of Birth, Email (unique), 10-digit Phone Number, Gender, Course, Semester, and Address.
- **Full CRUD Operations** via PHP REST-style API (`php/students.php`):
  - **Create**: Register new students with duplicate roll number / email protection.
  - **Read**: Live table listing all registered students ordered by latest entry.
  - **Update**: Click **Edit** on any row to populate the form and update student details.
  - **Delete**: Remove records with confirmation prompt.
- **Search & Filter**:
  - Instant search by student name, roll number, or email.
  - Filter records by course (`B.Tech CSE`, `B.Tech IT`, `BCA`, `MCA`, `B.Sc CS`).
- **Dashboard Summary**:
  - Displays total registered students, number of active courses, and the latest registered student.
- **CSV Export**:
  - One-click export of all registered student records to `registered_students.csv`.
- **Responsive UI**:
  - Works smoothly on desktop, tablet, and mobile screens.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | HTML5, CSS3 (Grid/Flexbox), Vanilla JavaScript (`fetch` API) |
| **Backend** | PHP 8+ (PDO with prepared statements) |
| **Database** | MySQL / MariaDB |

---

## Project Structure

```text
student-registration-app/
├── css/
│   └── style.css          # Responsive styling & toast notifications
├── database/
│   └── schema.sql         # MySQL database, table schema & sample seed data
├── js/
│   └── app.js             # Form validation, CRUD fetch calls, search/filter & CSV export
├── php/
│   ├── config.php         # PDO MySQL connection configuration
│   └── students.php       # REST API endpoint (GET, POST, PUT, DELETE)
├── index.html             # Main application UI
├── .gitignore
└── README.md
```

---

## Setup & Installation

### Option 1: Using XAMPP / WAMP / Laragon (Recommended for College Demo)

1. **Clone the repository** into your web server's root directory (e.g., `htdocs` for XAMPP):
   ```bash
   git clone https://github.com/<your-username>/student-registration-app.git
   ```
2. **Start Apache and MySQL** from the XAMPP/WAMP control panel.
3. **Create the database**:
   - Open `http://localhost/phpmyadmin`
   - Click **Import** and select `database/schema.sql`
   - Click **Go** to create `student_registration_db` and insert sample records.
4. **Configure database credentials** (if different from default):
   - Open `php/config.php` and update `DB_HOST`, `DB_USER`, `DB_PASS`, or `DB_NAME` if needed (default is `root` with empty password).
5. **Run the application**:
   - Open your browser and visit:
     ```
     http://localhost/student-registration-app/
     ```

### Option 2: Using PHP Built-in Server

```bash
cd student-registration-app
php -S localhost:8000
```
Then open `http://localhost:8000` in your browser (ensure MySQL is running and `database/schema.sql` has been imported).

---

## API Endpoints (`php/students.php`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/php/students.php` | Fetch all registered students |
| `POST` | `/php/students.php` | Register a new student (JSON body) |
| `PUT` | `/php/students.php` | Update an existing student (JSON body with `id`) |
| `DELETE` | `/php/students.php?id={id}` | Delete a student by ID |

---

## License

This project is open-source and free to use for educational and college mini-project purposes.
