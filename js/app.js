const API_URL = 'php/students.php';

const studentForm = document.getElementById('studentForm');
const studentIdInput = document.getElementById('studentId');
const formTitle = document.getElementById('formTitle');
const formModeBadge = document.getElementById('formModeBadge');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const searchInput = document.getElementById('searchInput');
const courseFilter = document.getElementById('courseFilter');
const tableBody = document.getElementById('studentsTableBody');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const toast = document.getElementById('toast');

const totalStudentsCount = document.getElementById('totalStudentsCount');
const totalCoursesCount = document.getElementById('totalCoursesCount');
const latestStudentName = document.getElementById('latestStudentName');

let studentsCache = [];

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

function clearErrors() {
  document.querySelectorAll('.error-msg').forEach((el) => (el.textContent = ''));
  document.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
}

function setFieldError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  if (field) field.classList.add('invalid');
  if (errorEl) errorEl.textContent = message;
}

function validateForm(data) {
  clearErrors();
  let isValid = true;

  if (!data.full_name.trim() || data.full_name.trim().length < 2) {
    setFieldError('fullName', 'fullNameError', 'Enter a valid full name.');
    isValid = false;
  }

  if (!data.roll_number.trim()) {
    setFieldError('rollNumber', 'rollNumberError', 'Roll number is required.');
    isValid = false;
  }

  if (!data.dob) {
    setFieldError('dob', 'dobError', 'Date of birth is required.');
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email.trim())) {
    setFieldError('email', 'emailError', 'Enter a valid email address.');
    isValid = false;
  }

  const phonePattern = /^[0-9]{10}$/;
  if (!phonePattern.test(data.phone.trim())) {
    setFieldError('phone', 'phoneError', 'Enter a 10-digit phone number.');
    isValid = false;
  }

  if (!data.gender) {
    setFieldError('gender', 'genderError', 'Select a gender.');
    isValid = false;
  }

  if (!data.course) {
    setFieldError('course', 'courseError', 'Select a course.');
    isValid = false;
  }

  if (!data.semester) {
    setFieldError('semester', 'semesterError', 'Select a semester.');
    isValid = false;
  }

  if (!data.address.trim()) {
    setFieldError('address', 'addressError', 'Address is required.');
    isValid = false;
  }

  return isValid;
}

function getFormData() {
  return {
    id: studentIdInput.value ? Number(studentIdInput.value) : null,
    full_name: document.getElementById('fullName').value.trim(),
    roll_number: document.getElementById('rollNumber').value.trim().toUpperCase(),
    dob: document.getElementById('dob').value,
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    gender: document.getElementById('gender').value,
    course: document.getElementById('course').value,
    semester: document.getElementById('semester').value,
    address: document.getElementById('address').value.trim(),
  };
}

function resetForm() {
  studentForm.reset();
  studentIdInput.value = '';
  clearErrors();
  formTitle.textContent = 'Register New Student';
  formModeBadge.textContent = 'New Entry';
  submitBtn.textContent = 'Register Student';
}

function updateStats(students) {
  totalStudentsCount.textContent = students.length;
  const uniqueCourses = new Set(students.map((s) => s.course));
  totalCoursesCount.textContent = uniqueCourses.size;
  latestStudentName.textContent = students.length ? students[0].full_name : '—';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCourse = courseFilter.value;

  const filtered = studentsCache.filter((student) => {
    const matchesCourse = !selectedCourse || student.course === selectedCourse;
    const matchesQuery =
      !query ||
      student.full_name.toLowerCase().includes(query) ||
      student.roll_number.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query);
    return matchesCourse && matchesQuery;
  });

  if (!filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="5" class="empty-state">No matching student records found.</td></tr>';
    return;
  }

  tableBody.innerHTML = filtered
    .map(
      (student) => `
      <tr>
        <td><strong>${escapeHtml(student.roll_number)}</strong></td>
        <td>
          ${escapeHtml(student.full_name)}
          <span class="sub-text">${escapeHtml(student.gender)} &bull; DOB: ${escapeHtml(student.dob)}</span>
        </td>
        <td>
          ${escapeHtml(student.course)}
          <span class="sub-text">${escapeHtml(student.semester)} Semester</span>
        </td>
        <td>
          ${escapeHtml(student.email)}
          <span class="sub-text">${escapeHtml(student.phone)}</span>
        </td>
        <td>
          <div class="actions-cell">
            <button type="button" class="btn btn-sm btn-edit" onclick="editStudent(${student.id})">Edit</button>
            <button type="button" class="btn btn-sm btn-delete" onclick="deleteStudent(${student.id})">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

async function fetchStudents() {
  try {
    const response = await fetch(API_URL);
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load students.');
    }
    studentsCache = result.data || [];
    updateStats(studentsCache);
    renderStudents();
  } catch (error) {
    tableBody.innerHTML = `<tr><td colspan="5" class="empty-state">${escapeHtml(error.message)}</td></tr>`;
    showToast(error.message, 'error');
  }
}

studentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = getFormData();
  if (!validateForm(payload)) return;

  const isEdit = Boolean(payload.id);
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(API_URL, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Unable to save student.');
    }

    showToast(result.message || (isEdit ? 'Student updated!' : 'Student registered!'));
    resetForm();
    await fetchStudents();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

window.editStudent = function (id) {
  const student = studentsCache.find((s) => Number(s.id) === Number(id));
  if (!student) return;

  studentIdInput.value = student.id;
  document.getElementById('fullName').value = student.full_name;
  document.getElementById('rollNumber').value = student.roll_number;
  document.getElementById('dob').value = student.dob;
  document.getElementById('email').value = student.email;
  document.getElementById('phone').value = student.phone;
  document.getElementById('gender').value = student.gender;
  document.getElementById('course').value = student.course;
  document.getElementById('semester').value = student.semester;
  document.getElementById('address').value = student.address;

  formTitle.textContent = 'Update Student Details';
  formModeBadge.textContent = 'Editing';
  submitBtn.textContent = 'Update Student';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteStudent = async function (id) {
  if (!confirm('Are you sure you want to delete this student record?')) return;

  try {
    const response = await fetch(`${API_URL}?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to delete student.');
    }

    showToast(result.message || 'Student deleted.');
    await fetchStudents();
  } catch (error) {
    showToast(error.message, 'error');
  }
};

exportCsvBtn.addEventListener('click', () => {
  if (!studentsCache.length) {
    showToast('No student records to export.', 'error');
    return;
  }

  const headers = ['Roll Number', 'Full Name', 'DOB', 'Email', 'Phone', 'Gender', 'Course', 'Semester', 'Address'];
  const rows = studentsCache.map((s) => [
    s.roll_number,
    s.full_name,
    s.dob,
    s.email,
    s.phone,
    s.gender,
    s.course,
    s.semester,
    s.address,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'registered_students.csv';
  link.click();
  URL.revokeObjectURL(url);
});

resetBtn.addEventListener('click', resetForm);
searchInput.addEventListener('input', renderStudents);
courseFilter.addEventListener('change', renderStudents);

fetchStudents();
