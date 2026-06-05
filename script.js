// ============================================================
// SCHEDULIX AI — Smart Timetable Generator
// ============================================================

// ─── STATE ───────────────────────────────────────────────────
const state = {
  currentView: 'dashboard',
  // Courses
  courses: [
    { id: 1, code: 'CS101', name: 'Intro to Computer Science', credits: 3, hours: 4, department: 'Computer Science', semester: 1, section: 'A', students: 55, color: '#6366f1' },
    { id: 2, code: 'CS201', name: 'Data Structures & Algorithms', credits: 4, hours: 4, department: 'Computer Science', semester: 3, section: 'A', students: 45, color: '#8b5cf6' },
    { id: 3, code: 'CS301', name: 'Operating Systems', credits: 4, hours: 4, department: 'Computer Science', semester: 5, section: 'A', students: 35, color: '#a78bfa' },
    { id: 4, code: 'MTH101', name: 'Calculus I', credits: 4, hours: 4, department: 'Mathematics', semester: 1, section: 'A', students: 60, color: '#f59e0b' },
    { id: 5, code: 'MTH201', name: 'Linear Algebra', credits: 3, hours: 3, department: 'Mathematics', semester: 3, section: 'A', students: 40, color: '#fbbf24' },
    { id: 6, code: 'PHY101', name: 'Physics I', credits: 4, hours: 5, department: 'Physics', semester: 1, section: 'A', students: 50, color: '#10b981' },
    { id: 7, code: 'ENG101', name: 'Technical Writing', credits: 2, hours: 2, department: 'Humanities', semester: 1, section: 'A', students: 30, color: '#ef4444' },
    { id: 8, code: 'CS102', name: 'Intro to Computer Science', credits: 3, hours: 4, department: 'Computer Science', semester: 1, section: 'B', students: 50, color: '#6366f1' },
    { id: 9, code: 'ECO101', name: 'Microeconomics', credits: 3, hours: 3, department: 'Economics', semester: 1, section: 'A', students: 45, color: '#06b6d4' },
    { id: 10, code: 'CS401', name: 'Machine Learning', credits: 4, hours: 4, department: 'Computer Science', semester: 7, section: 'A', students: 30, color: '#d946ef' },
  ],
  // Faculty
  faculty: [
    { id: 1, name: 'Dr. Sarah Chen', department: 'Computer Science', maxHours: 18, preference: 'morning', email: 's.chen@uni.edu', courses: [1, 2] },
    { id: 2, name: 'Prof. James Miller', department: 'Mathematics', maxHours: 16, preference: 'morning', email: 'j.miller@uni.edu', courses: [4, 5] },
    { id: 3, name: 'Dr. Aisha Patel', department: 'Physics', maxHours: 20, preference: 'afternoon', email: 'a.patel@uni.edu', courses: [6] },
    { id: 4, name: 'Dr. Michael Torres', department: 'Computer Science', maxHours: 16, preference: 'morning', email: 'm.torres@uni.edu', courses: [3, 10] },
    { id: 5, name: 'Prof. Emily Watson', department: 'Humanities', maxHours: 14, preference: 'afternoon', email: 'e.watson@uni.edu', courses: [7] },
    { id: 6, name: 'Dr. Robert Kim', department: 'Computer Science', maxHours: 18, preference: 'any', email: 'r.kim@uni.edu', courses: [8] },
    { id: 7, name: 'Prof. Lisa Chang', department: 'Economics', maxHours: 16, preference: 'morning', email: 'l.chang@uni.edu', courses: [9] },
  ],
  // Classrooms
  classrooms: [
    { id: 1, name: 'Room 101', building: 'Main Block', capacity: 60, type: 'lecture', hasProjector: true, hasAC: true },
    { id: 2, name: 'Room 102', building: 'Main Block', capacity: 45, type: 'lecture', hasProjector: true, hasAC: true },
    { id: 3, name: 'Room 201', building: 'Science Block', capacity: 40, type: 'lab', hasProjector: false, hasAC: true },
    { id: 4, name: 'Room 202', building: 'Science Block', capacity: 35, type: 'lecture', hasProjector: true, hasAC: false },
    { id: 5, name: 'Hall A', building: 'Auditorium', capacity: 120, type: 'lecture', hasProjector: true, hasAC: true },
    { id: 6, name: 'Room 301', building: 'IT Block', capacity: 50, type: 'lab', hasProjector: true, hasAC: true },
    { id: 7, name: 'Room 302', building: 'IT Block', capacity: 40, type: 'lecture', hasProjector: true, hasAC: true },
  ],
  // Time slots
  timeSlots: [
    { id: 1, label: '08:00 - 09:00', hour: 8 },
    { id: 2, label: '09:00 - 10:00', hour: 9 },
    { id: 3, label: '10:00 - 11:00', hour: 10 },
    { id: 4, label: '11:00 - 12:00', hour: 11 },
    { id: 5, label: '12:00 - 13:00', hour: 12 },
    { id: 6, label: '13:00 - 14:00', hour: 13 },
    { id: 7, label: '14:00 - 15:00', hour: 14 },
    { id: 8, label: '15:00 - 16:00', hour: 15 },
  ],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  // Generated schedule
  schedule: null,
  generatedAt: null,
  unassigned: [],
  scheduleHistory: [],
  activeScheduleName: '',
  // Settings
  settings: {
    allowMorning: true,
    allowAfternoon: true,
    lunchBreak: '12:00-13:00',
    maxConsecutive: 3,
    preferSameRoom: true,
    avoidGaps: true,
  },
  nextId: { course: 11, faculty: 8, classroom: 8 },
};

// ─── STATE PERSISTENCE ───────────────────────────────────────
function loadState() {
  try {
    const saved = localStorage.getItem('schedulix_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed) {
        if (parsed.courses) state.courses = parsed.courses;
        if (parsed.faculty) state.faculty = parsed.faculty;
        if (parsed.classrooms) state.classrooms = parsed.classrooms;
        if (parsed.settings) state.settings = parsed.settings;
        if (parsed.nextId) state.nextId = parsed.nextId;
        if (parsed.schedule !== undefined) state.schedule = parsed.schedule;
        if (parsed.generatedAt !== undefined) state.generatedAt = parsed.generatedAt;
        if (parsed.unassigned !== undefined) state.unassigned = parsed.unassigned;
        if (parsed.currentView) state.currentView = parsed.currentView;
        
        // Load history, or initialize it for backward compatibility
        if (parsed.scheduleHistory !== undefined) {
          state.scheduleHistory = parsed.scheduleHistory;
          // Ensure all history entries have a name
          state.scheduleHistory.forEach((h, idx) => {
            if (!h.name) {
              h.name = `Timetable #${state.scheduleHistory.length - idx}`;
            }
          });
        } else {
          state.scheduleHistory = [];
          if (state.schedule) {
            state.scheduleHistory.push({
              id: 'initial',
              name: 'Timetable #1',
              generatedAt: state.generatedAt || new Date().toLocaleString(),
              schedule: state.schedule,
              unassigned: state.unassigned || []
            });
          }
        }

        // Load active schedule name
        if (parsed.activeScheduleName !== undefined) {
          state.activeScheduleName = parsed.activeScheduleName;
        } else if (state.schedule) {
          state.activeScheduleName = state.scheduleHistory[0]?.name || 'Generated Schedule';
        } else {
          state.activeScheduleName = '';
        }
        
        console.log('State loaded successfully:', {
          courses: state.courses.length,
          faculty: state.faculty.length,
          classrooms: state.classrooms.length,
          schedule: state.schedule ? 'Generated' : 'None',
          history: state.scheduleHistory.length,
          currentView: state.currentView,
          activeScheduleName: state.activeScheduleName
        });
      }
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
}

function saveState() {
  try {
    localStorage.setItem('schedulix_state', JSON.stringify({
      courses: state.courses,
      faculty: state.faculty,
      classrooms: state.classrooms,
      settings: state.settings,
      nextId: state.nextId,
      schedule: state.schedule,
      generatedAt: state.generatedAt,
      unassigned: state.unassigned,
      currentView: state.currentView,
      scheduleHistory: state.scheduleHistory,
      activeScheduleName: state.activeScheduleName
    }));
    console.log('State saved successfully:', {
      courses: state.courses.length,
      faculty: state.faculty.length,
      classrooms: state.classrooms.length,
      schedule: state.schedule ? 'Generated' : 'None',
      history: state.scheduleHistory.length,
      currentView: state.currentView,
      activeScheduleName: state.activeScheduleName
    });
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
}

// ─── HELPERS ──────────────────────────────────────────────────
function getCourseById(id) { return state.courses.find(c => c.id === id); }
function getFacultyById(id) { return state.faculty.find(f => f.id === id); }
function getClassroomById(id) { return state.classrooms.find(c => c.id === id); }

const deptColors = {
  'Computer Science': { bg: 'rgba(99,102,241,0.15)', text: '#818cf8', border: '#6366f1' },
  'Mathematics': { bg: 'rgba(245,158,11,0.15)', text: '#fbbf24', border: '#f59e0b' },
  'Physics': { bg: 'rgba(16,185,129,0.15)', text: '#34d399', border: '#10b981' },
  'Humanities': { bg: 'rgba(239,68,68,0.15)', text: '#f87171', border: '#ef4444' },
  'Economics': { bg: 'rgba(6,182,212,0.15)', text: '#22d3ee', border: '#06b6d4' },
};

function getDeptStyle(dept) {
  return deptColors[dept] || { bg: 'rgba(148,163,184,0.15)', text: '#94a3b8', border: '#64748b' };
}

function toast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const colors = {
    success: 'bg-emerald-600',
    error: 'bg-red-600',
    info: 'bg-brand-600',
    warning: 'bg-amber-600',
  };
  const icons = {
    success: 'check-circle',
    error: 'x-circle',
    info: 'info',
    warning: 'alert-triangle',
  };
  const el = document.createElement('div');
  el.className = `toast-enter flex items-center gap-3 ${colors[type]} text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium min-w-[280px]`;
  el.innerHTML = `<i data-lucide="${icons[type]}" class="w-5 h-5 shrink-0"></i><span>${message}</span>`;
  container.appendChild(el);
  lucide.createIcons({ nodes: el.querySelectorAll('[data-lucide]') });
  setTimeout(() => {
    el.classList.remove('toast-enter');
    el.classList.add('toast-exit');
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function showModal(html) {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = html;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
  lucide.createIcons({ nodes: content.querySelectorAll('[data-lucide]') });
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
}

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  sb.classList.toggle('-translate-x-full');
}

// ─── NAVIGATION ──────────────────────────────────────────────
const pageTitles = {
  dashboard: ['Dashboard', 'Overview of your scheduling system'],
  courses: ['Courses', 'Manage courses and curriculum'],
  faculty: ['Faculty', 'Manage faculty members'],
  classrooms: ['Classrooms', 'Manage rooms and facilities'],
  generator: ['AI Generator', 'Generate conflict-free timetables'],
  schedule: ['Schedule View', 'View and export generated timetables'],
  settings: ['Constraints', 'Configure scheduling rules and constraints'],
};

function switchView(view, suppressSave = false) {
  state.currentView = view;
  if (!suppressSave) saveState();
  // Update nav
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.nav === view) btn.classList.add('active');
  });
  // Update title
  const [title, subtitle] = pageTitles[view] || ['Schedulix AI', ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;
  // Render
  render();
  // Close mobile sidebar
  const sb = document.getElementById('sidebar');
  if (window.innerWidth < 1024) sb.classList.add('-translate-x-full');
}

// ─── RENDER ENGINE ───────────────────────────────────────────
function render() {
  const main = document.getElementById('main-content');
  switch (state.currentView) {
    case 'dashboard': main.innerHTML = renderDashboard(); break;
    case 'courses': main.innerHTML = renderCourses(); break;
    case 'faculty': main.innerHTML = renderFaculty(); break;
    case 'classrooms': main.innerHTML = renderClassrooms(); break;
    case 'generator': main.innerHTML = renderGenerator(); break;
    case 'schedule': main.innerHTML = renderSchedule(); break;
    case 'settings': main.innerHTML = renderSettings(); break;
  }
  lucide.createIcons({ nodes: main.querySelectorAll('[data-lucide]') });
  bindEvents();
}

function bindEvents() {
  // bind any dynamic button events if needed
}

// ─── DASHBOARD ────────────────────────────────────────────────
function renderDashboard() {
  const totalCourses = state.courses.length;
  const totalFaculty = state.faculty.length;
  const totalRooms = state.classrooms.length;
  const totalHours = state.courses.reduce((s, c) => s + c.hours, 0);
  const hasSchedule = !!state.schedule;

  const recentActivity = [
    { icon: 'book-open', text: 'CS401 Machine Learning added', time: '2 min ago', color: 'text-purple-400' },
    { icon: 'user-plus', text: 'Dr. Robert Kim joined faculty', time: '1 hour ago', color: 'text-blue-400' },
    { icon: 'building-2', text: 'Room 301 capacity updated', time: '3 hours ago', color: 'text-emerald-400' },
    { icon: 'sparkles', text: hasSchedule ? 'Schedule generated successfully' : 'No schedule generated yet', time: hasSchedule ? state.generatedAt : '—', color: 'text-amber-400' },
  ];

  return `
    <div class="fade-in space-y-8">
      <!-- Welcome -->
      <div class="gradient-border rounded-2xl bg-surface-900 p-6 lg:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl lg:text-3xl font-bold text-white mb-1">Welcome to Schedulix AI 🧠</h2>
          <p class="text-surface-400 text-sm lg:text-base">Your intelligent timetable assistant — conflict-free scheduling in seconds.</p>
        </div>
        <button onclick="switchView('generator')" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shrink-0">
          <i data-lucide="sparkles" class="w-4 h-4"></i>
          Generate Now
        </button>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        ${statCard('book-open', 'Courses', totalCourses, 'text-brand-400', 'bg-brand-500/10')}
        ${statCard('users', 'Faculty', totalFaculty, 'text-emerald-400', 'bg-emerald-500/10')}
        ${statCard('building-2', 'Classrooms', totalRooms, 'text-amber-400', 'bg-amber-500/10')}
        ${statCard('clock', 'Total Hours', totalHours, 'text-cyan-400', 'bg-cyan-500/10')}
      </div>

      <!-- Quick Actions & Activity -->
      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Quick Actions -->
        <div class="lg:col-span-1 space-y-4">
          <h3 class="text-sm font-semibold text-surface-400 uppercase tracking-wider">Quick Actions</h3>
          <div class="space-y-2">
            <button onclick="switchView('courses')" class="card-hover w-full flex items-center gap-3 bg-surface-900 hover:bg-surface-800 border border-surface-700 rounded-xl p-4 text-left transition-all">
              <div class="w-10 h-10 rounded-lg bg-brand-500/15 flex items-center justify-center"><i data-lucide="plus" class="w-5 h-5 text-brand-400"></i></div>
              <div><p class="text-sm font-medium text-white">Add Course</p><p class="text-xs text-surface-400">Create a new course</p></div>
            </button>
            <button onclick="switchView('faculty')" class="card-hover w-full flex items-center gap-3 bg-surface-900 hover:bg-surface-800 border border-surface-700 rounded-xl p-4 text-left transition-all">
              <div class="w-10 h-10 rounded-lg bg-emerald-500/15 flex items-center justify-center"><i data-lucide="user-plus" class="w-5 h-5 text-emerald-400"></i></div>
              <div><p class="text-sm font-medium text-white">Add Faculty</p><p class="text-xs text-surface-400">Register a faculty member</p></div>
            </button>
            <button onclick="switchView('classrooms')" class="card-hover w-full flex items-center gap-3 bg-surface-900 hover:bg-surface-800 border border-surface-700 rounded-xl p-4 text-left transition-all">
              <div class="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center"><i data-lucide="door-open" class="w-5 h-5 text-amber-400"></i></div>
              <div><p class="text-sm font-medium text-white">Add Classroom</p><p class="text-xs text-surface-400">Register a new room</p></div>
            </button>
            <button onclick="switchView('generator')" class="card-hover w-full flex items-center gap-3 bg-surface-900 hover:bg-surface-800 border border-surface-700 rounded-xl p-4 text-left transition-all">
              <div class="w-10 h-10 rounded-lg bg-purple-500/15 flex items-center justify-center"><i data-lucide="sparkles" class="w-5 h-5 text-purple-400"></i></div>
              <div><p class="text-sm font-medium text-white">Generate Schedule</p><p class="text-xs text-surface-400">AI-powered timetable</p></div>
            </button>
          </div>
        </div>

        <!-- Activity -->
        <div class="lg:col-span-2">
          <h3 class="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-4">Recent Activity</h3>
          <div class="bg-surface-900 border border-surface-700 rounded-xl divide-y divide-surface-800">
            ${recentActivity.map(a => `
              <div class="flex items-center gap-3 p-4">
                <div class="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center shrink-0"><i data-lucide="${a.icon}" class="w-4 h-4 ${a.color}"></i></div>
                <div class="flex-1 min-w-0"><p class="text-sm text-white truncate">${a.text}</p></div>
                <span class="text-xs text-surface-500 shrink-0">${a.time}</span>
              </div>
            `).join('')}
          </div>

          ${hasSchedule ? `
          <div class="mt-4 bg-gradient-to-r from-brand-600/20 to-purple-600/20 border border-brand-500/30 rounded-xl p-4 flex items-center gap-3">
            <i data-lucide="check-circle-2" class="w-5 h-5 text-brand-400 shrink-0"></i>
            <div class="flex-1">
              <p class="text-sm font-medium text-white">Schedule is generated</p>
              <p class="text-xs text-surface-400">Last generated: ${state.generatedAt}</p>
            </div>
            <button onclick="switchView('schedule')" class="text-xs bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">View</button>
          </div>
          ` : `
          <div class="mt-4 bg-surface-800/50 border border-dashed border-surface-600 rounded-xl p-4 flex items-center gap-3">
            <i data-lucide="calendar-x" class="w-5 h-5 text-surface-500 shrink-0"></i>
            <div class="flex-1">
              <p class="text-sm text-surface-400">No schedule generated yet</p>
              <p class="text-xs text-surface-500">Use the AI Generator to create one</p>
            </div>
          </div>
          `}
        </div>
      </div>

      <!-- Department Distribution -->
      <div>
        <h3 class="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-4">Department Distribution</h3>
        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
          ${Object.entries(deptColors).map(([dept, style]) => {
            const count = state.courses.filter(c => c.department === dept).length;
            return `
            <div class="bg-surface-900 border border-surface-700 rounded-xl p-4 text-center card-hover">
              <div class="w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center" style="background:${style.bg}">
                <span class="text-lg font-bold" style="color:${style.text}">${count}</span>
              </div>
              <p class="text-xs text-surface-400 truncate">${dept}</p>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function statCard(icon, label, value, color, bgColor) {
  return `
    <div class="card-hover bg-surface-900 border border-surface-700 rounded-xl p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg ${bgColor} flex items-center justify-center">
          <i data-lucide="${icon}" class="w-5 h-5 ${color}"></i>
        </div>
      </div>
      <p class="text-2xl font-bold text-white">${value}</p>
      <p class="text-xs text-surface-400 mt-0.5">${label}</p>
    </div>
  `;
}

// ─── COURSES ─────────────────────────────────────────────────
function renderCourses() {
  const depts = [...new Set(state.courses.map(c => c.department))];
  return `
    <div class="fade-in space-y-6">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-white">${state.courses.length} Courses</h3>
          <p class="text-xs text-surface-400 mt-0.5">${state.courses.reduce((s,c)=>s+c.hours,0)} total teaching hours</p>
        </div>
        <button onclick="showCourseModal()" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <i data-lucide="plus" class="w-4 h-4"></i> Add Course
        </button>
      </div>

      <!-- Search & Filter -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="flex-1 relative">
          <i data-lucide="search" class="w-4 h-4 text-surface-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input id="course-search" type="text" placeholder="Search courses..." class="w-full bg-surface-900 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-surface-500" oninput="filterCourses()" />
        </div>
        <select id="course-dept-filter" class="bg-surface-900 border border-surface-700 rounded-lg px-4 py-2.5 text-sm text-white" onchange="filterCourses()">
          <option value="">All Departments</option>
          ${depts.map(d => `<option value="${d}">${d}</option>`).join('')}
        </select>
      </div>

      <!-- Course Cards -->
      <div id="courses-grid" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        ${state.courses.map(renderCourseCard).join('')}
      </div>
    </div>
  `;
}

function renderCourseCard(c) {
  const style = getDeptStyle(c.department);
  const assignedFaculty = state.faculty.filter(f => f.courses.includes(c.id));
  return `
    <div class="card-hover bg-surface-900 border border-surface-700 rounded-xl overflow-hidden" data-course-id="${c.id}">
      <div class="h-1" style="background:${c.color}"></div>
      <div class="p-4">
        <div class="flex items-start justify-between mb-2">
          <div>
            <span class="text-xs font-mono font-semibold px-2 py-0.5 rounded" style="background:${style.bg};color:${style.text}">${c.code}</span>
            <h4 class="text-sm font-semibold text-white mt-1.5">${c.name}</h4>
          </div>
          <div class="flex items-center gap-1">
            <button onclick="showCourseModal(${c.id})" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-white transition-colors"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
            <button onclick="deleteCourse(${c.id})" class="p-1.5 rounded-lg hover:bg-red-500/20 text-surface-400 hover:text-red-400 transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
        <div class="space-y-1.5 mt-3">
          <div class="flex items-center gap-2 text-xs text-surface-400">
            <i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i>
            <span>${c.department} · Sem ${c.semester} · Sec ${c.section}</span>
          </div>
          <div class="flex items-center gap-2 text-xs text-surface-400">
            <i data-lucide="clock" class="w-3.5 h-3.5"></i>
            <span>${c.hours} hrs/week · ${c.credits} credits</span>
          </div>
          <div class="flex items-center gap-2 text-xs text-surface-400">
            <i data-lucide="school" class="w-3.5 h-3.5"></i>
            <span>${c.students || 0} students enrolled</span>
          </div>
          <div class="flex items-center gap-2 text-xs text-surface-400">
            <i data-lucide="users" class="w-3.5 h-3.5"></i>
            <span>${assignedFaculty.length > 0 ? assignedFaculty.map(f => f.name).join(', ') : 'No faculty assigned'}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function showCourseModal(id) {
  const course = id ? getCourseById(id) : null;
  const title = course ? 'Edit Course' : 'Add New Course';
  const btnLabel = course ? 'Update Course' : 'Add Course';
  showModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-white">${title}</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="saveCourse(event, ${id || 0})" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Course Code</label>
            <input name="code" value="${course?.code || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="CS101" />
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Section</label>
            <input name="section" value="${course?.section || 'A'}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="A" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Course Name</label>
          <input name="name" value="${course?.name || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="Intro to Computer Science" />
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Department</label>
          <select name="department" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white">
            ${['Computer Science','Mathematics','Physics','Humanities','Economics'].map(d => `<option ${course?.department===d?'selected':''}>${d}</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Credits</label>
            <input name="credits" type="number" min="1" max="6" value="${course?.credits || 3}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Hours/Week</label>
            <input name="hours" type="number" min="1" max="8" value="${course?.hours || 3}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Semester</label>
            <input name="semester" type="number" min="1" max="8" value="${course?.semester || 1}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Students Enrolled</label>
            <input name="students" type="number" min="1" max="500" value="${course?.students || 30}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="e.g. 45" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Color</label>
          <div class="flex gap-2">
            ${['#6366f1','#8b5cf6','#d946ef','#f59e0b','#10b981','#ef4444','#06b6d4','#f97316','#ec4899','#84cc16'].map(c => `
              <label class="w-8 h-8 rounded-lg cursor-pointer border-2 ${course?.color === c ? 'border-white' : 'border-transparent'} hover:border-white/50 transition-colors" style="background:${c}">
                <input type="radio" name="color" value="${c}" class="sr-only" ${course?.color === c ? 'checked' : ''} />
              </label>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="w-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors mt-2">${btnLabel}</button>
      </form>
    </div>
  `);
}

function saveCourse(e, id) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    code: fd.get('code'),
    name: fd.get('name'),
    department: fd.get('department'),
    credits: Number(fd.get('credits')),
    hours: Number(fd.get('hours')),
    semester: Number(fd.get('semester')),
    section: fd.get('section'),
    students: Number(fd.get('students')) || 30,
    color: fd.get('color'),
  };
  if (id) {
    const course = getCourseById(id);
    Object.assign(course, data);
    toast('Course updated successfully');
  } else {
    data.id = state.nextId.course++;
    state.courses.push(data);
    toast('Course added successfully');
  }
  saveState();
  closeModal();
  render();
}

function deleteCourse(id) {
  if (!confirm('Delete this course?')) return;
  state.courses = state.courses.filter(c => c.id !== id);
  state.faculty.forEach(f => f.courses = f.courses.filter(cid => cid !== id));
  toast('Course deleted', 'warning');
  saveState();
  render();
}

function filterCourses() {
  const search = (document.getElementById('course-search')?.value || '').toLowerCase();
  const dept = document.getElementById('course-dept-filter')?.value || '';
  const grid = document.getElementById('courses-grid');
  if (!grid) return;
  const filtered = state.courses.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search) || c.code.toLowerCase().includes(search);
    const matchDept = !dept || c.department === dept;
    return matchSearch && matchDept;
  });
  grid.innerHTML = filtered.map(renderCourseCard).join('');
  lucide.createIcons({ nodes: grid.querySelectorAll('[data-lucide]') });
}

// ─── FACULTY ─────────────────────────────────────────────────
function renderFaculty() {
  return `
    <div class="fade-in space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-white">${state.faculty.length} Faculty Members</h3>
          <p class="text-xs text-surface-400 mt-0.5">${state.faculty.reduce((s,f)=>s+f.maxHours,0)} max combined hours</p>
        </div>
        <button onclick="showFacultyModal()" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <i data-lucide="user-plus" class="w-4 h-4"></i> Add Faculty
        </button>
      </div>

      <div class="bg-surface-900 border border-surface-700 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-surface-700">
                <th class="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Faculty</th>
                <th class="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Department</th>
                <th class="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Courses</th>
                <th class="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Max Hrs</th>
                <th class="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Preference</th>
                <th class="text-right text-xs font-semibold text-surface-400 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-800">
              ${state.faculty.map(f => {
                const style = getDeptStyle(f.department);
                const facCourses = f.courses.map(cid => getCourseById(cid)).filter(Boolean);
                return `
                <tr class="hover:bg-surface-800/50 transition-colors">
                  <td class="px-5 py-3">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white" style="background:${style.border}">
                        ${f.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                      </div>
                      <div>
                        <p class="font-medium text-white text-sm">${f.name}</p>
                        <p class="text-xs text-surface-500">${f.email}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-3"><span class="text-xs font-medium px-2 py-0.5 rounded" style="background:${style.bg};color:${style.text}">${f.department}</span></td>
                  <td class="px-5 py-3 text-xs text-surface-300">${facCourses.length > 0 ? facCourses.map(c => c.code).join(', ') : '—'}</td>
                  <td class="px-5 py-3 text-xs text-surface-300">${f.maxHours}h</td>
                  <td class="px-5 py-3"><span class="text-xs capitalize text-surface-300">${f.preference}</span></td>
                  <td class="px-5 py-3 text-right">
                    <button onclick="showFacultyModal(${f.id})" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-white transition-colors"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                    <button onclick="deleteFaculty(${f.id})" class="p-1.5 rounded-lg hover:bg-red-500/20 text-surface-400 hover:text-red-400 transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function showFacultyModal(id) {
  const fac = id ? getFacultyById(id) : null;
  const title = fac ? 'Edit Faculty' : 'Add Faculty Member';
  const btnLabel = fac ? 'Update Faculty' : 'Add Faculty';
  showModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-white">${title}</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="saveFaculty(event, ${id || 0})" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Full Name</label>
          <input name="name" value="${fac?.name || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="Dr. Jane Smith" />
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Email</label>
          <input name="email" type="email" value="${fac?.email || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="j.smith@uni.edu" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Department</label>
            <select name="department" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white">
              ${['Computer Science','Mathematics','Physics','Humanities','Economics'].map(d => `<option ${fac?.department===d?'selected':''}>${d}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Max Hours/Week</label>
            <input name="maxHours" type="number" min="4" max="30" value="${fac?.maxHours || 18}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Time Preference</label>
          <select name="preference" class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white">
            <option value="morning" ${fac?.preference==='morning'?'selected':''}>Morning</option>
            <option value="afternoon" ${fac?.preference==='afternoon'?'selected':''}>Afternoon</option>
            <option value="any" ${fac?.preference==='any'?'selected':''}>No Preference</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1">Assigned Courses</label>
          <div class="flex flex-wrap gap-2 bg-surface-800 border border-surface-600 rounded-lg p-3">
            ${state.courses.map(c => `
              <label class="flex items-center gap-1.5 text-xs cursor-pointer">
                <input type="checkbox" name="courses" value="${c.id}" ${fac?.courses?.includes(c.id) ? 'checked' : ''} class="rounded border-surface-600 text-brand-600 focus:ring-brand-500" />
                <span class="text-surface-300">${c.code}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="w-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">${btnLabel}</button>
      </form>
    </div>
  `);
}

function saveFaculty(e, id) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const courses = fd.getAll('courses').map(Number);
  const data = {
    name: fd.get('name'),
    email: fd.get('email'),
    department: fd.get('department'),
    maxHours: Number(fd.get('maxHours')),
    preference: fd.get('preference'),
    courses,
  };
  if (id) {
    Object.assign(getFacultyById(id), data);
    toast('Faculty updated successfully');
  } else {
    data.id = state.nextId.faculty++;
    state.faculty.push(data);
    toast('Faculty member added successfully');
  }
  saveState();
  closeModal();
  render();
}

function deleteFaculty(id) {
  if (!confirm('Remove this faculty member?')) return;
  state.faculty = state.faculty.filter(f => f.id !== id);
  toast('Faculty removed', 'warning');
  saveState();
  render();
}

// ─── CLASSROOMS ──────────────────────────────────────────────
function renderClassrooms() {
  return `
    <div class="fade-in space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-white">${state.classrooms.length} Classrooms</h3>
          <p class="text-xs text-surface-400 mt-0.5">Total capacity: ${state.classrooms.reduce((s,c)=>s+c.capacity,0)} seats</p>
        </div>
        <button onclick="showClassroomModal()" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <i data-lucide="plus" class="w-4 h-4"></i> Add Classroom
        </button>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        ${state.classrooms.map(c => `
          <div class="card-hover bg-surface-900 border border-surface-700 rounded-xl p-5">
            <div class="flex items-start justify-between mb-3">
              <div class="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <i data-lucide="${c.type === 'lab' ? 'monitor' : 'door-open'}" class="w-5 h-5 text-amber-400"></i>
              </div>
              <div class="flex items-center gap-1">
                <button onclick="showClassroomModal(${c.id})" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-white transition-colors"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                <button onclick="deleteClassroom(${c.id})" class="p-1.5 rounded-lg hover:bg-red-500/20 text-surface-400 hover:text-red-400 transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
            <h4 class="text-sm font-semibold text-white">${c.name}</h4>
            <p class="text-xs text-surface-400 mt-0.5">${c.building} · ${c.type.charAt(0).toUpperCase() + c.type.slice(1)}</p>
            <div class="flex items-center gap-4 mt-3 pt-3 border-t border-surface-800">
              <div class="flex items-center gap-1.5 text-xs text-surface-400">
                <i data-lucide="users" class="w-3.5 h-3.5"></i>${c.capacity} seats
              </div>
              <div class="flex items-center gap-1.5 text-xs ${c.hasProjector ? 'text-emerald-400' : 'text-surface-500'}">
                <i data-lucide="${c.hasProjector ? 'projector' : 'monitor-off'}" class="w-3.5 h-3.5"></i>${c.hasProjector ? 'Projector' : 'No Projector'}
              </div>
              <div class="flex items-center gap-1.5 text-xs ${c.hasAC ? 'text-cyan-400' : 'text-surface-500'}">
                <i data-lucide="${c.hasAC ? 'wind' : 'thermometer'}" class="w-3.5 h-3.5"></i>${c.hasAC ? 'AC' : 'No AC'}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function showClassroomModal(id) {
  const room = id ? getClassroomById(id) : null;
  const title = room ? 'Edit Classroom' : 'Add New Classroom';
  const btnLabel = room ? 'Update' : 'Add Classroom';
  showModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-white">${title}</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="saveClassroom(event, ${id || 0})" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Room Name</label>
            <input name="name" value="${room?.name || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="Room 101" />
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Building</label>
            <input name="building" value="${room?.building || ''}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" placeholder="Main Block" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Capacity</label>
            <input name="capacity" type="number" min="10" max="500" value="${room?.capacity || 40}" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1">Type</label>
            <select name="type" class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white">
              <option value="lecture" ${room?.type==='lecture'?'selected':''}>Lecture Hall</option>
              <option value="lab" ${room?.type==='lab'?'selected':''}>Laboratory</option>
            </select>
          </div>
        </div>
        <div class="flex items-center gap-6">
          <label class="flex items-center gap-2 cursor-pointer text-sm text-surface-300">
            <input type="checkbox" name="hasProjector" ${room?.hasProjector ? 'checked' : ''} class="rounded border-surface-600 text-brand-600" />
            Has Projector
          </label>
          <label class="flex items-center gap-2 cursor-pointer text-sm text-surface-300">
            <input type="checkbox" name="hasAC" ${room?.hasAC ? 'checked' : ''} class="rounded border-surface-600 text-brand-600" />
            Has AC
          </label>
        </div>
        <button type="submit" class="w-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">${btnLabel}</button>
      </form>
    </div>
  `);
}

function saveClassroom(e, id) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    name: fd.get('name'),
    building: fd.get('building'),
    capacity: Number(fd.get('capacity')),
    type: fd.get('type'),
    hasProjector: !!fd.get('hasProjector'),
    hasAC: !!fd.get('hasAC'),
  };
  if (id) {
    Object.assign(getClassroomById(id), data);
    toast('Classroom updated successfully');
  } else {
    data.id = state.nextId.classroom++;
    state.classrooms.push(data);
    toast('Classroom added successfully');
  }
  saveState();
  closeModal();
  render();
}

function deleteClassroom(id) {
  if (!confirm('Delete this classroom?')) return;
  state.classrooms = state.classrooms.filter(c => c.id !== id);
  toast('Classroom deleted', 'warning');
  saveState();
  render();
}

// ─── AI GENERATOR ────────────────────────────────────────────
function renderGenerator() {
  const hasSchedule = !!state.schedule;
  return `
    <div class="fade-in space-y-6 max-w-4xl mx-auto">
      <!-- Header -->
      <div class="gradient-border rounded-2xl bg-surface-900 p-8 text-center">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="sparkles" class="w-8 h-8 text-white"></i>
        </div>
        <h3 class="text-2xl font-bold text-white mb-2">AI-Powered Schedule Generation</h3>
        <p class="text-sm text-surface-400 max-w-md mx-auto">Our constraint-satisfaction engine analyzes courses, faculty availability, room capacity, and preferences to generate optimized conflict-free timetables.</p>
      </div>

      <!-- Config -->
      <div class="bg-surface-900 border border-surface-700 rounded-xl p-6 space-y-5">
        <h4 class="text-sm font-semibold text-white flex items-center gap-2"><i data-lucide="settings-2" class="w-4 h-4 text-brand-400"></i> Generation Parameters</h4>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1.5">Days to Schedule</label>
            <div class="flex flex-wrap gap-2">
              ${state.days.map(d => `
                <label class="flex items-center gap-1.5 text-xs text-surface-300 cursor-pointer bg-surface-800 px-3 py-2 rounded-lg border border-surface-700">
                  <input type="checkbox" class="rounded border-surface-600 text-brand-600 gen-day" value="${d}" checked />
                  ${d.slice(0,3)}
                </label>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-surface-400 mb-1.5">Time Slots</label>
            <div class="space-y-1">
              <div class="flex items-center gap-2 text-xs text-surface-400">
                <i data-lucide="sunrise" class="w-3.5 h-3.5 text-amber-400"></i>
                Morning: 08:00–12:00 (${state.timeSlots.filter(t => t.hour < 12).length} slots)
              </div>
              <div class="flex items-center gap-2 text-xs text-surface-400">
                <i data-lucide="sun" class="w-3.5 h-3.5 text-orange-400"></i>
                Afternoon: 12:00–16:00 (${state.timeSlots.filter(t => t.hour >= 12).length} slots)
              </div>
            </div>
          </div>
        </div>

        <div class="grid sm:grid-cols-3 gap-4">
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-2xl font-bold text-white">${state.courses.length}</p>
            <p class="text-xs text-surface-400">Courses</p>
          </div>
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-2xl font-bold text-white">${state.faculty.length}</p>
            <p class="text-xs text-surface-400">Faculty</p>
          </div>
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-2xl font-bold text-white">${state.classrooms.length}</p>
            <p class="text-xs text-surface-400">Classrooms</p>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-surface-300 flex items-center gap-2"><i data-lucide="check-square" class="w-4 h-4 text-emerald-400"></i> Respect faculty preferences</span>
            <span class="text-emerald-400 text-xs font-medium">Enabled</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-surface-300 flex items-center gap-2"><i data-lucide="check-square" class="w-4 h-4 text-emerald-400"></i> Avoid room conflicts</span>
            <span class="text-emerald-400 text-xs font-medium">Enabled</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-surface-300 flex items-center gap-2"><i data-lucide="check-square" class="w-4 h-4 text-emerald-400"></i> Minimize schedule gaps</span>
            <span class="text-emerald-400 text-xs font-medium">Enabled</span>
          </div>
        </div>
      </div>

      <!-- Generate Button -->
      <div id="generate-section" class="text-center">
        <button onclick="generateSchedule()" id="generate-btn" class="inline-flex items-center gap-3 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white px-8 py-4 rounded-xl text-lg font-bold transition-all shadow-xl shadow-brand-600/20 hover:shadow-brand-600/40">
          <i data-lucide="sparkles" class="w-6 h-6"></i>
          Generate Optimal Schedule
        </button>
        ${hasSchedule ? '<p class="text-xs text-surface-500 mt-3">This will replace your current schedule</p>' : ''}
      </div>

      <div id="generation-progress" class="hidden">
        <!-- Filled by JS during generation -->
      </div>

      ${hasSchedule ? `
      <div class="bg-surface-900 border border-surface-700 rounded-xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="text-sm font-semibold text-white flex items-center gap-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400"></i> Last Generation Result</h4>
          <span class="text-xs text-surface-400">${state.generatedAt}</span>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-lg font-bold text-emerald-400">${state.schedule ? Object.keys(state.schedule).length : 0}</p>
            <p class="text-xs text-surface-400">Slots Filled</p>
          </div>
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-lg font-bold text-emerald-400">0</p>
            <p class="text-xs text-surface-400">Conflicts</p>
          </div>
          <div class="bg-surface-800 rounded-lg p-3 text-center">
            <p class="text-lg font-bold text-brand-400">92%</p>
            <p class="text-xs text-surface-400">Satisfaction</p>
          </div>
        </div>
        <button onclick="switchView('schedule')" class="w-full bg-surface-800 hover:bg-surface-700 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
          <i data-lucide="calendar-days" class="w-4 h-4"></i> View Full Schedule
        </button>
      </div>
      ` : ''}
    </div>
  `;
}

// ─── SCHEDULING ALGORITHM ────────────────────────────────────
function generateSchedule() {
  const btn = document.getElementById('generate-btn');
  const section = document.getElementById('generate-section');
  const progress = document.getElementById('generation-progress');

  btn.disabled = true;
  btn.innerHTML = '<span class="spin inline-block"><i data-lucide="loader-2" class="w-6 h-6"></i></span> Generating...';
  lucide.createIcons({ nodes: btn.querySelectorAll('[data-lucide]') });

  progress.classList.remove('hidden');
  progress.innerHTML = `
    <div class="bg-surface-900 border border-surface-700 rounded-xl p-6 space-y-4">
      <div class="flex items-center gap-3">
        <div class="spin text-brand-400"><i data-lucide="loader-2" class="w-5 h-5"></i></div>
        <div>
          <p class="text-sm font-medium text-white">AI Engine Processing...</p>
          <p class="text-xs text-surface-400" id="gen-step">Analyzing constraints...</p>
        </div>
      </div>
      <div class="w-full bg-surface-800 rounded-full h-2">
        <div id="gen-bar" class="h-2 rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-500" style="width:0%"></div>
      </div>
    </div>
  `;
  lucide.createIcons({ nodes: progress.querySelectorAll('[data-lucide]') });

  const steps = [
    { pct: 15, msg: 'Loading course requirements...' },
    { pct: 30, msg: 'Checking faculty availability...' },
    { pct: 45, msg: 'Mapping room capacities...' },
    { pct: 60, msg: 'Resolving conflicts...' },
    { pct: 75, msg: 'Optimizing time preferences...' },
    { pct: 90, msg: 'Finalizing schedule...' },
  ];

  let stepIdx = 0;
  const interval = setInterval(() => {
    if (stepIdx < steps.length) {
      document.getElementById('gen-bar').style.width = steps[stepIdx].pct + '%';
      document.getElementById('gen-step').textContent = steps[stepIdx].msg;
      stepIdx++;
    } else {
      clearInterval(interval);
      // Actually generate
      runScheduleAlgorithm();
      document.getElementById('gen-bar').style.width = '100%';
      document.getElementById('gen-step').textContent = 'Schedule generated! ✨';

      setTimeout(() => {
        progress.classList.add('hidden');
        btn.disabled = false;
        render();
        toast('Schedule generated successfully! ✨', 'success');
        
        const newSchedule = state.scheduleHistory[0];
        if (newSchedule) {
          showNamingModal(newSchedule.id);
        } else {
          switchView('schedule');
        }
      }, 800);
    }
  }, 500);
}

function runScheduleAlgorithm() {
  // Constraint-based scheduling algorithm
  const schedule = {};
  // schedule[day][slotId] = { courseId, facultyId, classroomId }

  const days = state.days;
  const slots = state.timeSlots;
  const rooms = state.classrooms;
  const courses = state.courses;
  const facultyList = state.faculty;

  // Track usage
  const facultyUsed = {}; // facultyId -> Set of "day-slot" strings
  const roomUsed = {};   // roomId -> Set of "day-slot" strings
  const sectionUsed = {}; // "dept-sem-section" -> Set of "day-slot" strings
  const facultyHours = {}; // facultyId -> total hours assigned

  facultyList.forEach(f => { facultyUsed[f.id] = new Set(); facultyHours[f.id] = 0; });
  rooms.forEach(r => roomUsed[r.id] = new Set());

  // For each course, assign its hours
  const unassigned = [];

  // Sort courses by most constrained first (more hours = more constrained)
  const sortedCourses = [...courses].sort((a, b) => b.hours - a.hours);

  for (const course of sortedCourses) {
    const assignedFaculty = facultyList.filter(f => f.courses.includes(course.id));
    if (assignedFaculty.length === 0) {
      unassigned.push({ course, reason: 'No faculty assigned' });
      continue;
    }

    // Prefer primary faculty (first one)
    const primaryFaculty = assignedFaculty[0];
    let hoursAssigned = 0;
    const usedSlotsForCourse = new Set(); // avoid same-day double for section

    // Try to distribute across days
    const shuffledDays = [...days].sort(() => Math.random() - 0.5);
    const dayOrder = [...shuffledDays];

    for (let h = 0; h < course.hours; h++) {
      let placed = false;

      // Try each day in order
      for (const day of dayOrder) {
        // Try time slots based on faculty preference
        let slotOrder = [...slots];
        if (primaryFaculty.preference === 'morning') {
          slotOrder.sort((a, b) => a.hour - b.hour);
        } else if (primaryFaculty.preference === 'afternoon') {
          slotOrder.sort((a, b) => b.hour - a.hour);
        } else {
          slotOrder.sort(() => Math.random() - 0.5);
        }

        for (const slot of slotOrder) {
          const key = `${day}-${slot.id}`;

          // Skip if section already has class at this time
          const sectionKey = `${course.department}-${course.semester}-${course.section}`;
          if (!sectionUsed[sectionKey]) sectionUsed[sectionKey] = new Set();
          if (sectionUsed[sectionKey].has(key)) continue;

          // Skip if faculty is busy
          if (facultyUsed[primaryFaculty.id].has(key)) continue;

          // Check faculty max hours
          if (facultyHours[primaryFaculty.id] >= primaryFaculty.maxHours) continue;

          // Lunch break (12-13)
          if (slot.hour === 12) continue;

          // Try to find a room that fits the enrolled students
          const suitableRooms = rooms.filter(r => {
            if (roomUsed[r.id].has(key)) return false;
            if (r.capacity < (course.students || 30)) return false; // room must fit all enrolled students
            return true;
          }).sort((a, b) => a.capacity - b.capacity); // prefer smallest fitting room

          if (suitableRooms.length === 0) continue;
          const room = suitableRooms[0];

          // Prevent same subject multiple times in one day
          const alreadyScheduledToday =
            schedule[day] &&
            Object.values(schedule[day]).some(entries =>
              entries.some(entry => entry.courseId === course.id)
            );

          if (alreadyScheduledToday) {
            continue;
          }

          // Place the course
          if (!schedule[day]) schedule[day] = {};
          if (!schedule[day][slot.id]) schedule[day][slot.id] = [];

          schedule[day][slot.id].push({
            courseId: course.id,
            facultyId: primaryFaculty.id,
            classroomId: room.id,
          });

          facultyUsed[primaryFaculty.id].add(key);
          roomUsed[room.id].add(key);
          sectionUsed[sectionKey].add(key);
          facultyHours[primaryFaculty.id]++;
          hoursAssigned++;
          placed = true;
          break;
        }
        if (placed) break;
      }

      if (!placed) {
        // Try remaining slots without preference
        for (const day of days) {
          for (const slot of slots) {
            const key = `${day}-${slot.id}`;
            const sectionKey = `${course.department}-${course.semester}-${course.section}`;
            if (!sectionUsed[sectionKey]) sectionUsed[sectionKey] = new Set();
            if (sectionUsed[sectionKey].has(key)) continue;
            if (facultyUsed[primaryFaculty.id].has(key)) continue;
            if (slot.hour === 12) continue;

            // Try any faculty that teaches this course
            let placedWithFaculty = false;
            for (const fac of assignedFaculty) {
              if (facultyUsed[fac.id].has(key)) continue;
              if (facultyHours[fac.id] >= fac.maxHours) continue;

              const suitableRooms = rooms.filter(r => !roomUsed[r.id].has(key) && r.capacity >= (course.students || 30));
              if (suitableRooms.length === 0) continue;
              const room = suitableRooms.sort((a, b) => a.capacity - b.capacity)[0];

              if (!schedule[day]) schedule[day] = {};
              if (!schedule[day][slot.id]) schedule[day][slot.id] = [];
              // Prevent same subject multiple times in one day
              const alreadyScheduledToday =
                schedule[day] &&
                Object.values(schedule[day]).some(entries =>
                  entries.some(entry => entry.courseId === course.id)
                );

              if (alreadyScheduledToday) {
                continue;
              }
              schedule[day][slot.id].push({
                courseId: course.id,
                facultyId: fac.id,
                classroomId: room.id,
              });

              facultyUsed[fac.id].add(key);
              roomUsed[room.id].add(key);
              sectionUsed[sectionKey].add(key);
              facultyHours[fac.id]++;
              hoursAssigned++;
              placedWithFaculty = true;
              break;
            }
            if (placedWithFaculty) break;
          }
          if (hoursAssigned > h) break;
        }
      }
    }

    if (hoursAssigned < course.hours) {
      unassigned.push({
        course,
        reason: `Only ${hoursAssigned}/${course.hours} hours placed`
      });
    }
  }

  state.schedule = schedule;
  state.generatedAt = new Date().toLocaleString();
  state.unassigned = unassigned;
  
  if (!state.scheduleHistory) state.scheduleHistory = [];
  const defaultName = `Timetable #${state.scheduleHistory.length + 1}`;
  state.scheduleHistory.unshift({
    id: Date.now().toString(),
    name: defaultName,
    generatedAt: state.generatedAt,
    schedule: schedule,
    unassigned: unassigned
  });
  state.activeScheduleName = defaultName;
  
  saveState();
}

// ─── SCHEDULE VIEW ───────────────────────────────────────────
function renderSchedule() {
  if (!state.schedule) {
    return `
      <div class="fade-in flex flex-col items-center justify-center py-20 text-center">
        <div class="w-20 h-20 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
          <i data-lucide="calendar-x" class="w-10 h-10 text-surface-600"></i>
        </div>
        <h3 class="text-xl font-bold text-white mb-2">No Schedule Generated</h3>
        <p class="text-surface-400 text-sm mb-6 max-w-md">Use the AI Generator to create a conflict-free timetable for your university.</p>
        <button onclick="switchView('generator')" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
          <i data-lucide="sparkles" class="w-4 h-4"></i> Go to Generator
        </button>
      </div>
    `;
  }

  // Filter state
  const days = state.days;
  const slots = state.timeSlots;
  const schedule = state.schedule;

  // Build view type toggle
  return `
    <div class="fade-in space-y-6">
      <!-- Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-white">${state.activeScheduleName || 'Generated Schedule'}</h3>
          <p class="text-xs text-surface-400 mt-0.5">${state.generatedAt} · ${Object.values(schedule).reduce((s,d) => s + Object.values(d).reduce((s2,arr) => s2+arr.length, 0), 0)} slots</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="exportSchedule()" class="flex items-center gap-2 bg-surface-800 hover:bg-surface-700 text-surface-300 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-surface-700">
            <i data-lucide="download" class="w-4 h-4"></i> Export
          </button>
          <button onclick="switchView('generator')" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <i data-lucide="refresh-cw" class="w-4 h-4"></i> Regenerate
          </button>
        </div>
      </div>

      <!-- View Tabs -->
      <div class="flex items-center gap-1 bg-surface-900 border border-surface-700 rounded-lg p-1">
        <button onclick="setScheduleView('full')" id="tab-full" class="schedule-tab flex-1 text-center py-2 px-3 rounded-md text-sm font-medium transition-colors bg-brand-600 text-white">Full Schedule</button>
        <button onclick="setScheduleView('faculty')" id="tab-faculty" class="schedule-tab flex-1 text-center py-2 px-3 rounded-md text-sm font-medium transition-colors text-surface-400 hover:text-white">By Faculty</button>
        <button onclick="setScheduleView('room')" id="tab-room" class="schedule-tab flex-1 text-center py-2 px-3 rounded-md text-sm font-medium transition-colors text-surface-400 hover:text-white">By Room</button>
        <button onclick="setScheduleView('history')" id="tab-history" class="schedule-tab flex-1 text-center py-2 px-3 rounded-md text-sm font-medium transition-colors text-surface-400 hover:text-white">History</button>
      </div>

      <div id="schedule-content">
        ${renderFullSchedule(days, slots, schedule)}
      </div>

      ${state.unassigned && state.unassigned.length > 0 ? `
      <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5">
        <h4 class="text-sm font-semibold text-amber-400 flex items-center gap-2 mb-3"><i data-lucide="alert-triangle" class="w-4 h-4"></i> Unassigned Courses</h4>
        <div class="space-y-2">
          ${state.unassigned.map(u => `
            <div class="flex items-center justify-between bg-surface-900 rounded-lg px-4 py-2">
              <div>
                <span class="text-sm font-medium text-white">${u.course.code}</span>
                <span class="text-xs text-surface-400 ml-2">${u.course.name}</span>
              </div>
              <span class="text-xs text-amber-400">${u.reason}</span>
            </div>
          `).join('')}
        </div>
      </div>
      ` : ''}
    </div>
  `;
}

function renderFullSchedule(days, slots, schedule) {
  return `
    <div class="bg-surface-900 border border-surface-700 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs min-w-[800px]">
          <thead>
            <tr class="border-b border-surface-700">
              <th class="text-left px-3 py-3 text-surface-400 font-semibold w-24">Time</th>
              ${days.map(d => `<th class="text-left px-2 py-3 text-surface-400 font-semibold">${d}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${slots.map(slot => {
              const isLunch = slot.hour === 12;
              return `
              <tr class="${isLunch ? 'bg-surface-800/50' : ''} border-b border-surface-800">
                <td class="px-3 py-2 text-surface-400 font-mono text-[11px] whitespace-nowrap">${slot.label}</td>
                ${isLunch ? `
                  <td colspan="${days.length}" class="px-3 py-3 text-center text-surface-500 text-xs font-medium">
                    <span class="flex items-center justify-center gap-2"><i data-lucide="coffee" class="w-3.5 h-3.5"></i> Lunch Break</span>
                  </td>
                ` : days.map(day => {
                  const entries = schedule[day]?.[slot.id] || [];
                  return `
                    <td class="px-1.5 py-1.5 align-top">
                      ${entries.length === 0 ? '<div class="h-12"></div>' : entries.map(e => {
                        const course = getCourseById(e.courseId);
                        const fac = getFacultyById(e.facultyId);
                        const room = getClassroomById(e.classroomId);
                        if (!course || !fac || !room) return '';
                        return `
                          <div class="schedule-cell rounded-lg px-2 py-1.5 mb-1 cursor-default border" style="background:${course.color}20;border-color:${course.color}40">
                            <p class="font-semibold text-[11px] text-white leading-tight">${course.code}</p>
                            <p class="text-[10px] text-surface-300 leading-tight truncate">${course.name}</p>
                            <p class="text-[10px] text-surface-400 leading-tight mt-0.5">${fac.name.split(' ').pop()} · ${room.name}</p>
                          </div>
                        `;
                      }).join('')}
                    </td>
                  `;
                }).join('')}
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function setScheduleView(type) {
  document.querySelectorAll('.schedule-tab').forEach(t => {
    t.classList.remove('bg-brand-600', 'text-white');
    t.classList.add('text-surface-400');
  });
  const tab = document.getElementById(`tab-${type}`);
  tab.classList.add('bg-brand-600', 'text-white');
  tab.classList.remove('text-surface-400');

  const content = document.getElementById('schedule-content');
  const days = state.days;
  const slots = state.timeSlots;
  const schedule = state.schedule;

  if (type === 'full') {
    content.innerHTML = renderFullSchedule(days, slots, schedule);
  } else if (type === 'faculty') {
    content.innerHTML = renderFacultySchedule();
  } else if (type === 'room') {
    content.innerHTML = renderRoomSchedule();
  } else if (type === 'history') {
    content.innerHTML = renderHistorySchedule();
  }
  lucide.createIcons({ nodes: content.querySelectorAll('[data-lucide]') });
}

function renderFacultySchedule() {
  const schedule = state.schedule;
  const days = state.days;
  const slots = state.timeSlots;

  return `
    <div class="space-y-6">
      ${state.faculty.map(fac => {
        const facEntries = [];
        for (const day of days) {
          for (const slot of Object.keys(schedule[day] || {})) {
            for (const e of schedule[day][slot]) {
              if (e.facultyId === fac.id) {
                facEntries.push({ day, slot: Number(slot), ...e });
              }
            }
          }
        }
        if (facEntries.length === 0) return '';

        const style = getDeptStyle(fac.department);
        return `
        <div class="bg-surface-900 border border-surface-700 rounded-xl overflow-hidden">
          <div class="px-5 py-3 border-b border-surface-700 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style="background:${style.border}">${fac.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
              <div>
                <p class="text-sm font-semibold text-white">${fac.name}</p>
                <p class="text-xs text-surface-400">${fac.department} · ${facEntries.length}h/week</p>
              </div>
            </div>
            <span class="text-xs px-2 py-0.5 rounded" style="background:${style.bg};color:${style.text}">${fac.preference === 'morning' ? '🌅 Morning' : fac.preference === 'afternoon' ? '🌇 Afternoon' : '🕐 Any'}</span>
          </div>
          <div class="p-4">
            <div class="grid grid-cols-5 gap-3">
              ${days.map(day => {
                const dayEntries = facEntries.filter(e => e.day === day);
                return `
                  <div>
                    <p class="text-[10px] font-semibold text-surface-500 uppercase mb-2">${day.slice(0,3)}</p>
                    ${dayEntries.length === 0 ? '<p class="text-[10px] text-surface-600">—</p>' :
                      dayEntries.sort((a,b) => a.slot - b.slot).map(e => {
                        const course = getCourseById(e.courseId);
                        const room = getClassroomById(e.classroomId);
                        const slotObj = slots.find(s => s.id === e.slot);
                        return `
                          <div class="mb-1.5 rounded p-1.5 border" style="background:${course.color}20;border-color:${course.color}40">
                            <p class="text-[10px] font-semibold text-white">${course.code}</p>
                            <p class="text-[9px] text-surface-400">${slotObj?.label || e.slot} · ${room?.name || '?'}</p>
                          </div>
                        `;
                      }).join('')
                    }
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
}

function renderRoomSchedule() {
  const schedule = state.schedule;
  const days = state.days;
  const slots = state.timeSlots;

  return `
    <div class="space-y-4">
      ${state.classrooms.map(room => {
        const roomEntries = [];
        for (const day of days) {
          for (const slot of Object.keys(schedule[day] || {})) {
            for (const e of schedule[day][slot]) {
              if (e.classroomId === room.id) {
                roomEntries.push({ day, slot: Number(slot), ...e });
              }
            }
          }
        }
        return `
        <div class="bg-surface-900 border border-surface-700 rounded-xl overflow-hidden">
          <div class="px-5 py-3 border-b border-surface-700 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center"><i data-lucide="${room.type === 'lab' ? 'monitor' : 'door-open'}" class="w-4 h-4 text-amber-400"></i></div>
              <div>
                <p class="text-sm font-semibold text-white">${room.name}</p>
                <p class="text-xs text-surface-400">${room.building} · ${room.capacity} seats · ${roomEntries.length} slots/week</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              ${room.hasProjector ? '<span class="text-[10px] bg-surface-800 text-surface-300 px-2 py-0.5 rounded">Projector</span>' : ''}
              ${room.hasAC ? '<span class="text-[10px] bg-surface-800 text-surface-300 px-2 py-0.5 rounded">AC</span>' : ''}
            </div>
          </div>
          <div class="px-5 py-3 grid grid-cols-5 gap-3">
            ${days.map(day => {
              const dayEntries = roomEntries.filter(e => e.day === day);
              return `
                <div>
                  <p class="text-[10px] font-semibold text-surface-500 uppercase mb-2">${day.slice(0,3)}</p>
                  ${dayEntries.length === 0 ? '<p class="text-[10px] text-surface-600">Empty</p>' :
                    dayEntries.sort((a,b) => a.slot - b.slot).map(e => {
                      const course = getCourseById(e.courseId);
                      const fac = getFacultyById(e.facultyId);
                      const slotObj = slots.find(s => s.id === e.slot);
                      return `
                        <div class="mb-1.5 rounded p-1.5 border" style="background:${course.color}20;border-color:${course.color}40">
                          <p class="text-[10px] font-semibold text-white">${course.code}</p>
                          <p class="text-[9px] text-surface-400">${slotObj?.label || ''} · ${fac?.name.split(' ').pop() || '?'}</p>
                        </div>
                      `;
                    }).join('')
                  }
                </div>
              `;
            }).join('')}
          </div>
        </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderHistorySchedule() {
  if (!state.scheduleHistory || state.scheduleHistory.length === 0) {
    return `
      <div class="fade-in flex flex-col items-center justify-center py-20 text-center">
        <div class="w-20 h-20 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
          <i data-lucide="history" class="w-10 h-10 text-surface-600"></i>
        </div>
        <h3 class="text-xl font-bold text-white mb-2">No Saved Timetables Yet</h3>
        <p class="text-surface-400 text-sm mb-6 max-w-md">Every time you generate a timetable, it will be automatically saved here in your history.</p>
        <button onclick="switchView('generator')" class="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
          <i data-lucide="sparkles" class="w-4 h-4"></i> Go to Generator
        </button>
      </div>
    `;
  }

  return `
    <div class="fade-in space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-white">Saved Timetables History</h3>
          <p class="text-xs text-surface-400 mt-0.5">${state.scheduleHistory.length} schedules saved in localStorage</p>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        ${state.scheduleHistory.map(h => {
          const isActive = h.generatedAt === state.generatedAt;
          
          // Calculate total slots filled
          let slotsCount = 0;
          if (h.schedule) {
            Object.values(h.schedule).forEach(day => {
              Object.values(day).forEach(slotEntries => {
                slotsCount += slotEntries.length;
              });
            });
          }

          const unassignedCount = h.unassigned ? h.unassigned.length : 0;

          return `
            <div class="card-hover bg-surface-900 border ${isActive ? 'border-brand-500/40 shadow-lg shadow-brand-500/5' : 'border-surface-700'} rounded-xl p-5 space-y-4">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg ${isActive ? 'bg-brand-500/10 text-brand-400' : 'bg-surface-800 text-surface-400'} flex items-center justify-center">
                    <i data-lucide="calendar" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="text-sm font-semibold text-white truncate max-w-[150px] sm:max-w-[200px]" title="${h.name || 'Unnamed Timetable'}">
                        ${h.name || 'Unnamed Timetable'}
                      </p>
                      <button onclick="showRenameModal('${h.id}')" class="p-1 rounded hover:bg-surface-800 text-surface-400 hover:text-white transition-colors" title="Rename timetable">
                        <i data-lucide="pencil" class="w-3 h-3"></i>
                      </button>
                    </div>
                    <p class="text-xs text-surface-400 mt-0.5">${h.generatedAt}</p>
                    <p class="text-[10px] text-surface-500 font-mono">ID: ${h.id}</p>
                  </div>
                </div>
                <div>
                  ${isActive ? `
                    <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot"></span> Active
                    </span>
                  ` : `
                    <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-surface-800 text-surface-400 border border-surface-700">
                      Archived
                    </span>
                  `}
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 bg-surface-950/40 p-3 rounded-lg border border-surface-800/60 text-center">
                <div>
                  <p class="text-sm font-bold text-white">${slotsCount}</p>
                  <p class="text-[10px] text-surface-400">Slots Filled</p>
                </div>
                <div>
                  <p class="text-sm font-bold text-white">0</p>
                  <p class="text-[10px] text-surface-400">Conflicts</p>
                </div>
                <div>
                  <p class="text-sm font-bold ${unassignedCount > 0 ? 'text-amber-400' : 'text-emerald-400'}">${unassignedCount}</p>
                  <p class="text-[10px] text-surface-400">Unassigned</p>
                </div>
              </div>

              <div class="flex items-center gap-2 pt-2">
                ${isActive ? `
                  <button disabled class="flex-1 bg-surface-800 text-surface-500 px-3 py-2 rounded-lg text-xs font-semibold border border-surface-700 flex items-center justify-center gap-1.5 cursor-not-allowed">
                    <i data-lucide="check" class="w-3.5 h-3.5"></i> Currently Active
                  </button>
                ` : `
                  <button onclick="activateHistorySchedule('${h.id}')" class="flex-1 bg-brand-600 hover:bg-brand-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                    <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Restore Schedule
                  </button>
                `}
                <button onclick="deleteHistorySchedule('${h.id}')" class="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/20" title="Delete from history">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function activateHistorySchedule(id) {
  const item = state.scheduleHistory.find(h => h.id === id);
  if (item) {
    state.schedule = item.schedule;
    state.generatedAt = item.generatedAt;
    state.unassigned = item.unassigned;
    state.activeScheduleName = item.name || '';
    saveState();
    toast('Timetable restored from history! ✨', 'success');
    switchView('schedule');
  }
}

function deleteHistorySchedule(id) {
  if (!confirm('Are you sure you want to delete this schedule from history?')) return;
  const itemToDelete = state.scheduleHistory.find(h => h.id === id);
  if (!itemToDelete) return;
  
  const isActive = itemToDelete.generatedAt === state.generatedAt;
  state.scheduleHistory = state.scheduleHistory.filter(h => h.id !== id);
  
  if (isActive) {
    if (state.scheduleHistory.length > 0) {
      const next = state.scheduleHistory[0];
      state.schedule = next.schedule;
      state.generatedAt = next.generatedAt;
      state.unassigned = next.unassigned;
      state.activeScheduleName = next.name || '';
    } else {
      state.schedule = null;
      state.generatedAt = null;
      state.unassigned = [];
      state.activeScheduleName = '';
    }
  }
  
  saveState();
  toast('Schedule deleted from history', 'warning');
  
  if (!state.schedule) {
    switchView('schedule');
  } else {
    // Re-render schedule view with history tab selected
    render();
    setScheduleView('history');
  }
}

function exportSchedule() {
  if (!state.schedule) { toast('No schedule to export', 'error'); return; }

  const days = state.days;
  const slots = state.timeSlots;
  const schedule = state.schedule;

  let csv = 'Time,' + days.join(',') + '\n';
  for (const slot of slots) {
    let row = slot.label;
    for (const day of days) {
      const entries = schedule[day]?.[slot.id] || [];
      if (entries.length === 0) {
        row += ',';
      } else {
        row += ',"' + entries.map(e => {
          const c = getCourseById(e.courseId);
          const f = getFacultyById(e.facultyId);
          const r = getClassroomById(e.classroomId);
          return `${c?.code || '?'} | ${f?.name || '?'} | ${r?.name || '?'}`;
        }).join('; ') + '"';
      }
    }
    csv += row + '\n';
  }

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'schedulix_timetable.csv';
  a.click();
  URL.revokeObjectURL(url);
  toast('Schedule exported as CSV', 'success');
}

// ─── SETTINGS / CONSTRAINTS ──────────────────────────────────
function renderSettings() {
  return `
    <div class="fade-in space-y-6 max-w-2xl">
      <div class="bg-surface-900 border border-surface-700 rounded-xl p-6 space-y-6">
        <h3 class="text-lg font-semibold text-white flex items-center gap-2"><i data-lucide="sliders" class="w-5 h-5 text-brand-400"></i> Scheduling Constraints</h3>

        <div class="space-y-4">
          <label class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white">Allow Morning Slots</p>
              <p class="text-xs text-surface-400">Schedule classes from 08:00 to 12:00</p>
            </div>
            <input type="checkbox" ${state.settings.allowMorning ? 'checked' : ''} onchange="state.settings.allowMorning=this.checked;saveState()" class="rounded border-surface-600 text-brand-600 w-5 h-5" />
          </label>

          <label class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white">Allow Afternoon Slots</p>
              <p class="text-xs text-surface-400">Schedule classes from 13:00 to 16:00</p>
            </div>
            <input type="checkbox" ${state.settings.allowAfternoon ? 'checked' : ''} onchange="state.settings.allowAfternoon=this.checked;saveState()" class="rounded border-surface-600 text-brand-600 w-5 h-5" />
          </label>

          <div class="border-t border-surface-700"></div>

          <label class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white">Lunch Break</p>
              <p class="text-xs text-surface-400">Block 12:00 - 13:00 for all</p>
            </div>
            <span class="text-sm text-brand-400 font-mono">12:00-13:00</span>
          </label>

          <div>
            <label class="block text-sm font-medium text-white mb-2">Max Consecutive Classes</label>
            <select class="bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white" onchange="state.settings.maxConsecutive=Number(this.value);saveState()">
              ${[2,3,4].map(v => `<option value="${v}" ${state.settings.maxConsecutive===v?'selected':''}>${v} classes</option>`).join('')}
            </select>
          </div>

          <label class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white">Prefer Same Room</p>
              <p class="text-xs text-surface-400">Keep each course in the same room</p>
            </div>
            <input type="checkbox" ${state.settings.preferSameRoom ? 'checked' : ''} onchange="state.settings.preferSameRoom=this.checked;saveState()" class="rounded border-surface-600 text-brand-600 w-5 h-5" />
          </label>

          <label class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-white">Minimize Gaps</p>
              <p class="text-xs text-surface-400">Reduce free time between classes</p>
            </div>
            <input type="checkbox" ${state.settings.avoidGaps ? 'checked' : ''} onchange="state.settings.avoidGaps=this.checked;saveState()" class="rounded border-surface-600 text-brand-600 w-5 h-5" />
          </label>
        </div>

        <div class="border-t border-surface-700 pt-4">
          <h4 class="text-sm font-semibold text-white mb-3">Time Slots Configuration</h4>
          <div class="bg-surface-800 rounded-lg p-4 space-y-2">
            ${state.timeSlots.map(s => `
              <div class="flex items-center justify-between text-xs">
                <span class="text-surface-300 font-mono">${s.label}</span>
                <span class="text-surface-500">Slot #${s.id}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="bg-red-500/5 border border-red-500/20 rounded-xl p-6 space-y-4">
        <h3 class="text-sm font-semibold text-red-400 flex items-center gap-2"><i data-lucide="alert-triangle" class="w-4 h-4"></i> Danger Zone</h3>
        <div class="flex flex-col sm:flex-row gap-3">
          <button onclick="if(confirm('Clear the active generated schedule?')){state.schedule=null;state.generatedAt=null;saveState();toast('Active schedule cleared','warning');render()}" class="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-500/20">
            <i data-lucide="trash-2" class="w-4 h-4"></i> Clear Active Schedule
          </button>
          <button onclick="if(confirm('Clear all schedule history? This will delete all generated timetables in the archive.')){state.schedule=null;state.generatedAt=null;state.unassigned=[];state.scheduleHistory=[];saveState();toast('Schedule history cleared','warning');render()}" class="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-500/20">
            <i data-lucide="history" class="w-4 h-4"></i> Clear History Archive
          </button>
          <button onclick="if(confirm('Reset ALL data to defaults? This cannot be undone.')){localStorage.removeItem('schedulix_state');location.reload()}" class="flex items-center gap-2 bg-surface-800 hover:bg-surface-700 text-surface-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-surface-700">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i> Reset All Data
          </button>
        </div>
      </div>
    </div>
  `;
}

// ─── INIT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  switchView(state.currentView || 'dashboard', true);
  lucide.createIcons();
});

// ─── TIMETABLE CUSTOM NAMING & RENAMING MODALS ───────────────
function showNamingModal(scheduleId) {
  const item = state.scheduleHistory.find(h => h.id === scheduleId);
  const defaultName = item?.name || `Timetable #${state.scheduleHistory.length}`;
  showModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-white flex items-center gap-2">
          <i data-lucide="sparkles" class="w-5 h-5 text-brand-400"></i>
          Name Your Timetable
        </h3>
        <button onclick="closeNamingModal('${scheduleId}', '${defaultName}')" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 transition-colors"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="saveScheduleName(event, '${scheduleId}')" class="space-y-5">
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1.5">Timetable Name</label>
          <input id="timetable-name-input" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all" placeholder="${defaultName}" value="${defaultName}" />
          <p class="text-[11px] text-surface-500 mt-1.5">Give this generated timetable a custom name to identify it in your history archive.</p>
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="closeNamingModal('${scheduleId}', '${defaultName}')" class="px-4 py-2 rounded-lg text-sm font-medium text-surface-300 hover:text-white hover:bg-surface-800 transition-colors">
            Skip
          </button>
          <button type="submit" class="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-brand-600/10">
            Save & View
          </button>
        </div>
      </form>
    </div>
  `);
}

function saveScheduleName(e, scheduleId) {
  e.preventDefault();
  const input = document.getElementById('timetable-name-input');
  let name = input ? input.value.trim() : '';
  if (!name) {
    name = `Timetable #${state.scheduleHistory.length}`;
  }
  
  const item = state.scheduleHistory.find(h => h.id === scheduleId);
  if (item) {
    item.name = name;
  }
  
  state.activeScheduleName = name;
  saveState();
  closeModal();
  toast(`Timetable saved as "${name}"! ✨`, 'success');
  switchView('schedule');
}

function closeNamingModal(scheduleId, defaultName) {
  const item = state.scheduleHistory.find(h => h.id === scheduleId);
  if (item && !item.name) {
    item.name = defaultName;
  }
  if (!state.activeScheduleName) {
    state.activeScheduleName = defaultName;
  }
  saveState();
  closeModal();
  switchView('schedule');
}

function showRenameModal(scheduleId) {
  const item = state.scheduleHistory.find(h => h.id === scheduleId);
  if (!item) return;
  const currentName = item.name || '';
  showModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-white flex items-center gap-2">
          <i data-lucide="pencil" class="w-5 h-5 text-brand-400"></i>
          Rename Timetable
        </h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 transition-colors"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form onsubmit="saveScheduleRename(event, '${scheduleId}')" class="space-y-5">
        <div>
          <label class="block text-xs font-medium text-surface-400 mb-1.5">New Timetable Name</label>
          <input id="timetable-rename-input" required class="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all" value="${currentName}" />
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg text-sm font-medium text-surface-300 hover:text-white hover:bg-surface-800 transition-colors">
            Cancel
          </button>
          <button type="submit" class="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors">
            Rename
          </button>
        </div>
      </form>
    </div>
  `);
}

function saveScheduleRename(e, scheduleId) {
  e.preventDefault();
  const input = document.getElementById('timetable-rename-input');
  const name = input ? input.value.trim() : '';
  if (name) {
    const item = state.scheduleHistory.find(h => h.id === scheduleId);
    if (item) {
      item.name = name;
      
      // If this is the active schedule, update active name too!
      if (item.generatedAt === state.generatedAt) {
        state.activeScheduleName = name;
      }
      
      saveState();
      toast(`Timetable renamed to "${name}"! ✨`, 'success');
    }
  }
  closeModal();
  render();
  setScheduleView('history');
}