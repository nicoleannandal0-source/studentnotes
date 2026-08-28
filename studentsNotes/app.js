/**
 * ==========================================================================
 * NEXUS NOTES - GLASSMORPHIC STUDENT MANAGEMENT APPLICATION LOGIC
 * ==========================================================================
 */

// Storage Key
const STORAGE_KEY = 'nexus_students_notes_data';

// Initial Mock Student Data
const DEFAULT_STUDENTS = [
  {
    id: 'STU-1082',
    name: 'Eleanor Vance',
    course: 'Computer Science',
    notes: 'Demonstrates exceptional mastery in Algorithm Design and Data Structures. Currently leading the AI research project on neural network optimization.',
    dateCreated: '2026-08-20',
    dateUpdated: '2026-08-28 09:15 AM'
  },
  {
    id: 'STU-1094',
    name: 'Marcus Thorne',
    course: 'Information Technology',
    notes: 'Completed full Cloud Infrastructure deployment lab with high honors. Working on automated Kubernetes cluster orchestration.',
    dateCreated: '2026-08-22',
    dateUpdated: '2026-08-27 02:40 PM'
  },
  {
    id: 'STU-1105',
    name: 'Sophia Lin',
    course: 'Data Science',
    notes: 'Published exploratory data analysis on climate micro-trends. Skilled in Python, Pandas, and PyTorch predictive modeling.',
    dateCreated: '2026-08-23',
    dateUpdated: '2026-08-28 08:30 AM'
  },
  {
    id: 'STU-1118',
    name: 'Julian Reyes',
    course: 'Software Engineering',
    notes: 'Consistently delivers clean, refactored TypeScript code. Strong performance in Agile Sprint retrospectives and peer review.',
    dateCreated: '2026-08-24',
    dateUpdated: '2026-08-26 11:10 AM'
  },
  {
    id: 'STU-1129',
    name: 'Chloe Bennett',
    course: 'Cybersecurity',
    notes: 'Identified minor zero-day vulnerability in mock web sandbox environment. Certified in ethical hacking and network cryptography.',
    dateCreated: '2026-08-25',
    dateUpdated: '2026-08-28 10:00 AM'
  },
  {
    id: 'STU-1140',
    name: 'Alexander Wright',
    course: 'Business Analytics',
    notes: 'Built interactive executive dashboard forecasting quarterly academic resource allocations. Excellent SQL query optimizer.',
    dateCreated: '2026-08-26',
    dateUpdated: '2026-08-27 04:20 PM'
  }
];

// App State
let students = [];
let searchQuery = '';
let courseFilter = 'ALL';
let pendingDeleteId = null;

// DOM Elements
const elements = {
  // Stats
  statTotalStudents: document.getElementById('stat-total-students'),
  statTotalCourses: document.getElementById('stat-total-courses'),
  statTotalNotes: document.getElementById('stat-total-notes'),
  statLastUpdate: document.getElementById('stat-last-update'),
  liveTime: document.getElementById('live-time'),

  // Controls
  searchInput: document.getElementById('search-input'),
  btnClearSearch: document.getElementById('btn-clear-search'),
  courseFilter: document.getElementById('course-filter'),
  btnAddStudent: document.getElementById('btn-add-student'),
  btnEmptyAdd: document.getElementById('btn-empty-add'),
  btnExportCSV: document.getElementById('btn-export-csv'),

  // Table & Empty State
  tableBody: document.getElementById('table-body'),
  emptyState: document.getElementById('empty-state'),
  studentsTable: document.getElementById('students-table'),

  // Add/Edit Modal
  studentModal: document.getElementById('student-modal'),
  studentForm: document.getElementById('student-form'),
  modalTitle: document.getElementById('modal-title'),
  modalBadgeIcon: document.getElementById('modal-badge-icon'),
  modalCloseBtn: document.getElementById('modal-close-btn'),
  modalCancelBtn: document.getElementById('modal-cancel-btn'),
  studentEditId: document.getElementById('student-edit-id'),
  studentIdInput: document.getElementById('student-id-input'),
  studentNameInput: document.getElementById('student-name-input'),
  studentCourseInput: document.getElementById('student-course-input'),
  studentNotesInput: document.getElementById('student-notes-input'),
  submitBtnText: document.getElementById('submit-btn-text'),

  // View Modal
  viewModal: document.getElementById('view-modal'),
  viewAvatar: document.getElementById('view-avatar'),
  viewStudentName: document.getElementById('view-student-name'),
  viewStudentCourse: document.getElementById('view-student-course'),
  viewStudentId: document.getElementById('view-student-id'),
  viewStudentDate: document.getElementById('view-student-date'),
  viewStudentNotes: document.getElementById('view-student-notes'),
  viewCloseBtn: document.getElementById('view-close-btn'),
  viewDismissBtn: document.getElementById('view-dismiss-btn'),
  viewEditBtn: document.getElementById('view-edit-btn'),

  // Delete Confirmation Modal
  deleteModal: document.getElementById('delete-modal'),
  deleteStudentName: document.getElementById('delete-student-name'),
  deleteStudentId: document.getElementById('delete-student-id'),
  confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
  confirmDeleteBtn: document.getElementById('confirm-delete-btn'),

  // Toast Container
  toastContainer: document.getElementById('toast-container')
};

// Current active viewing student ID
let currentViewingId = null;

/* --------------------------------------------------------------------------
   INITIALIZATION & SETUP
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupEventListeners();
  startClock();
  renderApp();
});

// Load data from LocalStorage or seed defaults
function loadData() {
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      students = JSON.parse(cached);
    } else {
      students = [...DEFAULT_STUDENTS];
      saveDataSilently();
    }
  } catch (err) {
    console.error('Failed to load LocalStorage:', err);
    students = [...DEFAULT_STUDENTS];
  }
}

function saveData(notify = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    if (notify) {
      updateLastUpdatedTime();
    }
    updateStats();
  } catch (err) {
    console.error('Failed to save LocalStorage:', err);
    showToast('Failed to save data to local storage', 'danger');
  }
}

function saveDataSilently() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function updateLastUpdatedTime() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  elements.statLastUpdate.textContent = `Today at ${timeStr}`;
}

function startClock() {
  const updateClock = () => {
    const now = new Date();
    elements.liveTime.textContent = now.toLocaleTimeString();
  };
  updateClock();
  setInterval(updateClock, 1000);
}

/* --------------------------------------------------------------------------
   RENDER ENGINE
   -------------------------------------------------------------------------- */
function renderApp() {
  renderTable();
  updateStats();
}

function getFilteredStudents() {
  return students.filter(student => {
    // Course filter
    if (courseFilter !== 'ALL' && student.course !== courseFilter) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      const matchId = student.id.toLowerCase().includes(q);
      const matchName = student.name.toLowerCase().includes(q);
      const matchCourse = student.course.toLowerCase().includes(q);
      const matchNotes = student.notes.toLowerCase().includes(q);
      return matchId || matchName || matchCourse || matchNotes;
    }

    return true;
  });
}

function renderTable() {
  const filtered = getFilteredStudents();

  if (filtered.length === 0) {
    elements.tableBody.innerHTML = '';
    elements.studentsTable.classList.add('hidden');
    elements.emptyState.classList.remove('hidden');
    return;
  }

  elements.studentsTable.classList.remove('hidden');
  elements.emptyState.classList.add('hidden');

  let rowsHtml = '';
  filtered.forEach(student => {
    const initials = getInitials(student.name);
    const courseClass = getCourseBadgeClass(student.course);
    const highlightedId = highlightText(student.id, searchQuery);
    const highlightedName = highlightText(student.name, searchQuery);
    const highlightedCourse = highlightText(student.course, searchQuery);
    const highlightedNotes = highlightText(truncateText(student.notes, 70), searchQuery);

    rowsHtml += `
      <tr data-id="${student.id}">
        <td><span class="id-badge">${highlightedId}</span></td>
        <td>
          <div class="student-profile">
            <div class="avatar-badge">${initials}</div>
            <span class="student-name-text">${highlightedName}</span>
          </div>
        </td>
        <td>
          <span class="course-badge ${courseClass}">${highlightedCourse}</span>
        </td>
        <td>
          <div class="notes-snippet" title="${escapeHtml(student.notes)}">${highlightedNotes}</div>
        </td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon btn-view" onclick="openViewModal('${student.id}')" title="View Full Note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="btn-icon" onclick="openEditModal('${student.id}')" title="Edit Student">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-delete" onclick="promptDelete('${student.id}')" title="Delete Student">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  elements.tableBody.innerHTML = rowsHtml;
}

function updateStats() {
  elements.statTotalStudents.textContent = students.length;

  const coursesSet = new Set(students.map(s => s.course));
  elements.statTotalCourses.textContent = coursesSet.size;

  elements.statTotalNotes.textContent = students.length;
}

/* --------------------------------------------------------------------------
   SEARCH & FILTERS
   -------------------------------------------------------------------------- */
function setupEventListeners() {
  // Search Input
  elements.searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    if (searchQuery.trim().length > 0) {
      elements.btnClearSearch.classList.remove('hidden');
    } else {
      elements.btnClearSearch.classList.add('hidden');
    }
    renderTable();
  });

  // Clear Search
  elements.btnClearSearch.addEventListener('click', () => {
    elements.searchInput.value = '';
    searchQuery = '';
    elements.btnClearSearch.classList.add('hidden');
    elements.searchInput.focus();
    renderTable();
  });

  // Course Filter
  elements.courseFilter.addEventListener('change', (e) => {
    courseFilter = e.target.value;
    renderTable();
  });

  // Add Buttons
  elements.btnAddStudent.addEventListener('click', openAddModal);
  elements.btnEmptyAdd.addEventListener('click', openAddModal);

  // Form Submit
  elements.studentForm.addEventListener('submit', handleStudentFormSubmit);

  // Close Modals
  elements.modalCloseBtn.addEventListener('click', closeStudentModal);
  elements.modalCancelBtn.addEventListener('click', closeStudentModal);
  elements.viewCloseBtn.addEventListener('click', closeViewModal);
  elements.viewDismissBtn.addEventListener('click', closeViewModal);
  elements.confirmCancelBtn.addEventListener('click', closeDeleteModal);

  // View Edit Button
  elements.viewEditBtn.addEventListener('click', () => {
    if (currentViewingId) {
      const targetId = currentViewingId;
      closeViewModal();
      openEditModal(targetId);
    }
  });

  // Confirm Delete Button
  elements.confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

  // Export CSV Button
  elements.btnExportCSV.addEventListener('click', exportToCSV);

  // Backdrop clicks
  elements.studentModal.addEventListener('click', (e) => {
    if (e.target === elements.studentModal) closeStudentModal();
  });
  elements.viewModal.addEventListener('click', (e) => {
    if (e.target === elements.viewModal) closeViewModal();
  });
  elements.deleteModal.addEventListener('click', (e) => {
    if (e.target === elements.deleteModal) closeDeleteModal();
  });

  // Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== elements.searchInput && !isModalOpen()) {
      e.preventDefault();
      elements.searchInput.focus();
    } else if (e.key === 'Escape') {
      closeStudentModal();
      closeViewModal();
      closeDeleteModal();
    }
  });
}

function isModalOpen() {
  return !elements.studentModal.classList.contains('hidden') ||
         !elements.viewModal.classList.contains('hidden') ||
         !elements.deleteModal.classList.contains('hidden');
}

/* --------------------------------------------------------------------------
   CRUD OPERATIONS & MODAL CONTROLLERS
   -------------------------------------------------------------------------- */

// Open Add Modal
function openAddModal() {
  elements.studentForm.reset();
  elements.studentEditId.value = '';
  elements.studentIdInput.disabled = false;
  elements.modalTitle.textContent = 'Add New Student';
  elements.submitBtnText.textContent = 'Save Student Note';
  elements.modalBadgeIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00f3ff" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

  // Auto-generate ID suggestion if empty
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  elements.studentIdInput.value = `STU-${randomNum}`;

  elements.studentModal.classList.remove('hidden');
  setTimeout(() => elements.studentNameInput.focus(), 100);
}

// Open Edit Modal
function openEditModal(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  elements.studentEditId.value = student.id;
  elements.studentIdInput.value = student.id;
  elements.studentIdInput.disabled = true; // Protect ID during edit
  elements.studentNameInput.value = student.name;
  elements.studentCourseInput.value = student.course;
  elements.studentNotesInput.value = student.notes;

  elements.modalTitle.textContent = 'Edit Student Record';
  elements.submitBtnText.textContent = 'Update Note';
  elements.modalBadgeIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9d4edd" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;

  elements.studentModal.classList.remove('hidden');
  setTimeout(() => elements.studentNameInput.focus(), 100);
}

function closeStudentModal() {
  elements.studentModal.classList.add('hidden');
  elements.studentForm.reset();
}

// Handle Form Submit (Add / Edit)
function handleStudentFormSubmit(e) {
  e.preventDefault();

  const editId = elements.studentEditId.value.trim();
  const idInput = elements.studentIdInput.value.trim();
  const nameInput = elements.studentNameInput.value.trim();
  const courseInput = elements.studentCourseInput.value;
  const notesInput = elements.studentNotesInput.value.trim();

  if (!idInput || !nameInput || !courseInput || !notesInput) {
    showToast('Please fill in all required fields.', 'danger');
    return;
  }

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const timeStamp = `${formattedDate} ${formattedTime}`;

  if (editId) {
    // Updating existing record
    const index = students.findIndex(s => s.id === editId);
    if (index !== -1) {
      students[index].name = nameInput;
      students[index].course = courseInput;
      students[index].notes = notesInput;
      students[index].dateUpdated = timeStamp;

      saveData();
      renderApp();
      closeStudentModal();
      showToast(`Updated student record for ${nameInput}`, 'success');
    }
  } else {
    // Check ID Uniqueness
    const exists = students.some(s => s.id.toLowerCase() === idInput.toLowerCase());
    if (exists) {
      showToast(`Student ID "${idInput}" already exists. Please use a unique ID.`, 'danger');
      elements.studentIdInput.focus();
      return;
    }

    // Creating new record
    const newStudent = {
      id: idInput,
      name: nameInput,
      course: courseInput,
      notes: notesInput,
      dateCreated: formattedDate,
      dateUpdated: timeStamp
    };

    students.unshift(newStudent); // Add to top
    saveData();
    renderApp();
    closeStudentModal();
    showToast(`Added new student record: ${nameInput}`, 'success');
  }
}

// Open View Modal
function openViewModal(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  currentViewingId = student.id;
  elements.viewAvatar.textContent = getInitials(student.name);
  elements.viewStudentName.textContent = student.name;
  elements.viewStudentCourse.textContent = student.course;
  elements.viewStudentId.textContent = student.id;
  elements.viewStudentDate.textContent = student.dateUpdated || student.dateCreated || 'N/A';
  elements.viewStudentNotes.textContent = student.notes;

  elements.viewModal.classList.remove('hidden');
}

function closeViewModal() {
  elements.viewModal.classList.add('hidden');
  currentViewingId = null;
}

// Prompt Delete Modal
function promptDelete(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  pendingDeleteId = student.id;
  elements.deleteStudentName.textContent = student.name;
  elements.deleteStudentId.textContent = student.id;

  elements.deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  elements.deleteModal.classList.add('hidden');
  pendingDeleteId = null;
}

function handleConfirmDelete() {
  if (!pendingDeleteId) return;

  const index = students.findIndex(s => s.id === pendingDeleteId);
  if (index !== -1) {
    const deletedName = students[index].name;
    students.splice(index, 1);
    saveData();
    renderApp();
    showToast(`Deleted student note for ${deletedName}`, 'danger');
  }

  closeDeleteModal();
}

/* --------------------------------------------------------------------------
   EXPORT CSV FUNCTIONALITY
   -------------------------------------------------------------------------- */
function exportToCSV() {
  if (students.length === 0) {
    showToast('No student records to export.', 'info');
    return;
  }

  const headers = ['Student ID', 'Full Name', 'Course', 'Academic Notes', 'Last Updated'];
  const csvRows = [headers.join(',')];

  students.forEach(s => {
    const row = [
      `"${s.id.replace(/"/g, '""')}"`,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.course.replace(/"/g, '""')}"`,
      `"${s.notes.replace(/"/g, '""')}"`,
      `"${(s.dateUpdated || s.dateCreated || '').replace(/"/g, '""')}"`
    ];
    csvRows.push(row.join(','));
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `NexusNotes_Students_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Exported student notes to CSV file!', 'info');
}

/* --------------------------------------------------------------------------
   TOAST NOTIFICATION SYSTEM
   -------------------------------------------------------------------------- */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;

  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00ff95" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else if (type === 'danger') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff007f" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
  } else {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00f3ff" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <span>${escapeHtml(message)}</span>
  `;

  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3500);
}

/* --------------------------------------------------------------------------
   UTILITY HELPER FUNCTIONS
   -------------------------------------------------------------------------- */
function getInitials(name) {
  if (!name) return 'ST';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

function getCourseBadgeClass(course) {
  switch (course) {
    case 'Computer Science': return 'course-cs';
    case 'Information Technology': return 'course-it';
    case 'Data Science': return 'course-ds';
    case 'Software Engineering': return 'course-se';
    default: return 'course-default';
  }
}

function truncateText(str, maxLength) {
  if (!str) return '';
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
}

function highlightText(text, query) {
  if (!query || !text) return escapeHtml(text || '');
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  const safeText = escapeHtml(text);
  return safeText.replace(regex, '<span class="highlight-match">$1</span>');
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
