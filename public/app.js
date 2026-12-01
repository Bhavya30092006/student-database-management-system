const state = {
  students: [],
  editingId: null
};

const $ = (id) => document.getElementById(id);

const modal = $('studentModal');
const form = $('studentForm');

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function openModal(student = null) {
  state.editingId = student?.id || null;
  $('modalTitle').textContent = student ? 'Edit Student' : 'Add Student';
  $('saveBtn').textContent = student ? 'Update Student' : 'Save Student';

  const fields = ['name', 'roll_no', 'email', 'phone', 'gender', 'course',
    'semester', 'date_of_birth', 'address'];

  fields.forEach(field => {
    $(field).value = student?.[field] ?? '';
  });

  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  $('name').focus();
}

function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  form.reset();
  state.editingId = null;
}

function getFormData() {
  return {
    name: $('name').value.trim(),
    roll_no: $('roll_no').value.trim(),
    email: $('email').value.trim(),
    phone: $('phone').value.trim(),
    gender: $('gender').value,
    course: $('course').value,
    semester: Number($('semester').value),
    date_of_birth: $('date_of_birth').value || null,
    address: $('address').value.trim()
  };
}

function renderStudents(students) {
  const tbody = $('studentTableBody');

  if (!students.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty">No students found.</td></tr>`;
    return;
  }

  tbody.innerHTML = students.map(student => `
    <tr>
      <td>
        <div class="student-name">${escapeHtml(student.name)}</div>
        <div class="student-email">${escapeHtml(student.email)}</div>
      </td>
      <td>${escapeHtml(student.roll_no)}</td>
      <td><span class="badge">${escapeHtml(student.course)}</span></td>
      <td>Semester ${student.semester}</td>
      <td>${escapeHtml(student.gender)}</td>
      <td>${escapeHtml(student.phone || '—')}</td>
      <td>
        <div class="action-group">
          <button class="small-btn" data-action="edit" data-id="${student.id}">Edit</button>
          <button class="small-btn delete" data-action="delete" data-id="${student.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateStats(students) {
  $('totalStudents').textContent = students.length;
  $('bcaStudents').textContent = students.filter(s => s.course === 'BCA').length;
  $('femaleStudents').textContent = students.filter(s => s.gender === 'Female').length;
  $('maleStudents').textContent = students.filter(s => s.gender === 'Male').length;
}

async function loadStudents() {
  try {
    const search = $('searchInput').value.trim();
    const course = $('courseFilter').value;

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (course) params.set('course', course);

    const students = await api(`/api/students?${params.toString()}`);
    state.students = students;
    renderStudents(students);
    updateStats(students);
  } catch (error) {
    $('studentTableBody').innerHTML =
      `<tr><td colspan="7" class="empty">${escapeHtml(error.message)}</td></tr>`;
  }
}

async function saveStudent(event) {
  event.preventDefault();

  const data = getFormData();

  try {
    if (state.editingId) {
      await api(`/api/students/${state.editingId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
      showToast('Student updated successfully');
    } else {
      await api('/api/students', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      showToast('Student added successfully');
    }

    closeModal();
    await loadStudents();
  } catch (error) {
    showToast(error.message);
  }
}

async function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const student = state.students.find(item => item.id === id);

  if (button.dataset.action === 'edit') {
    if (student) openModal(student);
  }

  if (button.dataset.action === 'delete') {
    const confirmed = confirm(`Delete ${student?.name || 'this student'}?`);
    if (!confirmed) return;

    try {
      await api(`/api/students/${id}`, { method: 'DELETE' });
      showToast('Student deleted successfully');
      await loadStudents();
    } catch (error) {
      showToast(error.message);
    }
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

$('addStudentBtn').addEventListener('click', () => openModal());
$('closeModal').addEventListener('click', closeModal);
$('cancelBtn').addEventListener('click', closeModal);
form.addEventListener('submit', saveStudent);
$('studentTableBody').addEventListener('click', handleTableClick);

let searchTimer;
$('searchInput').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadStudents, 250);
});

$('courseFilter').addEventListener('change', loadStudents);

modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('show')) closeModal();
});

loadStudents();
