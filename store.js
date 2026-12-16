(() => {
  const U = (window.UNIFIND = window.UNIFIND || {});

  const KEYS = {
    universities: 'unifind-db-universities-v2',
    scholarships: 'unifind-db-scholarships-v2',
    users: 'unifind-db-users-v1',
    advisorRequests: 'unifind-db-advisor-requests-v1',
    applications: 'unifind-db-applications-v2',
    session: 'unifind-session-v1'
  };

  const DEFAULT_UNIS = JSON.parse(JSON.stringify(U.universities || []));
  const DEFAULT_SCHS = JSON.parse(JSON.stringify(U.scholarships || []));

  const SEED_USERS = [
    {
      id: 'stu-1',
      role: 'student',
      name: 'Aung Kyaw Min',
      email: 'student@unifind.edu',
      password: 'student123',
      phone: '+95 9 4210 88912',
      country: 'Myanmar',
      currentEdu: 'Bachelor Graduate',
      gpa: '3.65',
      language: 'IELTS 7.0',
      targetCountry: 'Japan',
      targetDegree: 'Graduate',
      targetMajor: 'Computer Science & AI',
      bio: 'B.C.Sc graduate looking for MEXT or university-recommended master programs in Japan.',
      createdAt: '2026-11-18'
    },
    {
      id: 'stu-2',
      role: 'student',
      name: 'Hsu Myat Noe',
      email: 'hsu@unifind.edu',
      password: 'student123',
      phone: '+95 9 7781 20455',
      country: 'Myanmar',
      currentEdu: 'High School Graduate',
      gpa: '3.80',
      language: 'TOPIK Level 3',
      targetCountry: 'South Korea',
      targetDegree: 'Undergraduate',
      targetMajor: 'Software Engineering',
      bio: 'High school graduate aiming for KAIST and GKS undergraduate scholarship tracks.',
      createdAt: '2026-11-24'
    },
    {
      id: 'adv-1',
      role: 'advisor',
      name: 'Dr. Thiri Zaw',
      email: 'advisor@unifind.edu',
      password: 'advisor123',
      phone: '+95 9 5120 33490',
      specialization: 'Japan & South Korea STEM Scholarships',
      experience: '8 Years Academic & MEXT/GKS Counseling',
      languages: 'English, Myanmar, Japanese (N2)',
      availability: 'Mon–Sat · 9:00 AM – 6:00 PM',
      bio: 'Senior advisor specializing in MEXT, GKS, and top national universities across Japan and South Korea.',
      verified: true,
      createdAt: '2026-10-01'
    },
    {
      id: 'adv-2',
      role: 'advisor',
      name: 'U Min Thu Htet',
      email: 'minthu@unifind.edu',
      password: 'advisor123',
      phone: '+95 9 2501 99123',
      specialization: 'Undergraduate Admissions & SOP/Visa Prep',
      experience: '5 Years International Admissions Consulting',
      languages: 'English, Myanmar, Korean',
      availability: 'Mon–Fri · 10:00 AM – 5:00 PM',
      bio: 'Guides high school and undergraduate students with study plans, SOPs, and scholarship packages.',
      verified: true,
      createdAt: '2026-10-12'
    },
    {
      id: 'adm-1',
      role: 'admin',
      name: 'UniFind System Admin',
      email: 'admin@unifind.edu',
      password: 'admin123',
      phone: '+95 9 9000 11100',
      department: 'Platform & Catalog Operations',
      createdAt: '2026-09-01'
    }
  ];

  const SEED_APPLICATIONS = [
    {
      id: 'app-1001',
      submittedByRole: 'student',
      submittedById: 'stu-1',
      studentId: 'stu-1',
      studentName: 'Aung Kyaw Min',
      studentEmail: 'student@unifind.edu',
      studentPhone: '+95 9 4210 88912',
      nationality: 'Myanmar',
      currentEdu: 'Bachelor Graduate',
      gpa: '3.65',
      languageProficiency: 'IELTS 7.0',
      serviceType: 'Full Admission & Scholarship Package',
      targetCountry: 'Japan',
      targetDegree: 'Graduate',
      targetField: 'Computer Science & AI',
      preferredUniversityId: 'u1',
      preferredUniversityName: 'University of Tokyo',
      preferredScholarshipId: 's1',
      preferredScholarshipName: 'MEXT Scholarship (Embassy Recommendation)',
      documentsReady: ['Academic Transcript', 'Graduation Certificate', 'Passport', 'Language Certificate'],
      statement: 'I completed my B.C.Sc with GPA 3.65 and want to apply for a Master in Computer Science in Japan with MEXT funding.',
      additionalNotes: 'Need guidance on contacting a professor and preparing a research proposal.',
      status: 'Recommended',
      createdAt: '2026-12-02 10:30',
      updatedAt: '2026-12-05 14:15',
      studentFollowUp: '',
      advisorResponse: {
        advisorId: 'adv-1',
        advisorName: 'Dr. Thiri Zaw',
        advisorEmail: 'advisor@unifind.edu',
        recommendedUniversities: ['u1', 'u2', 'u4'],
        recommendedScholarships: ['s1', 's3'],
        requiredDocuments: [
          'Research Proposal (2 pages in English)',
          '2 Academic Recommendation Letters from University Lecturers',
          'Official English-Translated Transcript & Degree Certificate'
        ],
        message: 'Your GPA (3.65) and IELTS 7.0 make you a strong candidate for both University of Tokyo and Kyoto University under the MEXT University Recommendation track. Tohoku University also offers strong English-taught CS graduate labs.',
        nextSteps: 'Please prepare your 2-page Research Proposal draft and upload/update your checklist in your dashboard so we can shortlist professors to contact.',
        repliedAt: '2026-12-05 14:15'
      }
    },
    {
      id: 'app-1002',
      submittedByRole: 'student',
      submittedById: 'stu-2',
      studentId: 'stu-2',
      studentName: 'Hsu Myat Noe',
      studentEmail: 'hsu@unifind.edu',
      studentPhone: '+95 9 7781 20455',
      nationality: 'Myanmar',
      currentEdu: 'High School Graduate',
      gpa: '3.80',
      languageProficiency: 'TOPIK Level 3',
      serviceType: 'Scholarship Application Guidance',
      targetCountry: 'South Korea',
      targetDegree: 'Undergraduate',
      targetField: 'Software Engineering',
      preferredUniversityId: 'u12',
      preferredUniversityName: 'KAIST',
      preferredScholarshipId: 's13',
      preferredScholarshipName: 'KAIST International Student Scholarship',
      documentsReady: ['High School Transcript', 'Passport'],
      statement: 'I want to apply for KAIST regular admission and GKS Undergraduate track for Software Engineering.',
      additionalNotes: 'Would like advice on whether IELTS is also required alongside TOPIK Level 3.',
      status: 'Pending',
      createdAt: '2026-12-08 09:45',
      updatedAt: '2026-12-08 09:45',
      studentFollowUp: '',
      advisorResponse: null
    }
  ];

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function nowStr() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function initStorage() {
    if (!readJSON(KEYS.universities, null)) {
      writeJSON(KEYS.universities, DEFAULT_UNIS);
    }
    if (!readJSON(KEYS.scholarships, null)) {
      writeJSON(KEYS.scholarships, DEFAULT_SCHS);
    }
    if (!readJSON(KEYS.users, null)) {
      writeJSON(KEYS.users, SEED_USERS);
    }
    if (!readJSON(KEYS.applications, null)) {
      writeJSON(KEYS.applications, SEED_APPLICATIONS);
    }
    syncCatalog();
  }

  function syncCatalog() {
    const savedUniversities = readJSON(KEYS.universities, DEFAULT_UNIS) || [];
    const savedScholarships = readJSON(KEYS.scholarships, DEFAULT_SCHS) || [];
    // Refresh bundled image paths for catalog records saved by older project ZIPs.
    // Keep user edits, while replacing stale campus/logo paths for known entries.
    U.universities = savedUniversities.map(item => {
      const bundled = DEFAULT_UNIS.find(entry => entry.id === item.id);
      return bundled ? { ...item, image: bundled.image, logo: bundled.logo } : item;
    });
    U.scholarships = savedScholarships.map(item => {
      const withoutLogo = { ...item };
      delete withoutLogo.logo;
      return withoutLogo;
    });
  }

  function getUniversities() {
    syncCatalog();
    return U.universities;
  }

  function saveUniversities(list) {
    writeJSON(KEYS.universities, list);
    syncCatalog();
  }

  function addUniversity(uni) {
    const list = getUniversities();
    const id = uni.id || `u${Date.now()}`;
    const item = {
      id,
      name: uni.name || '',
      short: uni.short || uni.name || '',
      country: uni.country || 'Japan',
      city: uni.city || '',
      level: uni.level || 'Undergraduate & Graduate',
      language: uni.language || 'English / Local',
      tuition: uni.tuition || 'Check official website',
      programs: Array.isArray(uni.programs) ? uni.programs : [],
      image: uni.image || 'images/university-u1.jpg',
      description: uni.description || '',
      overview: uni.overview || uni.description || '',
      departments: Array.isArray(uni.departments) ? uni.departments : [],
      studyDuration: uni.studyDuration || '',
      activities: Array.isArray(uni.activities) ? uni.activities : [],
      website: uni.website || '#',
      tags: uni.tags || ''
    };
    saveUniversities([item, ...list]);
    return item;
  }

  function updateUniversity(id, patch) {
    const list = getUniversities();
    const next = list.map(u => (u.id === id ? { ...u, ...patch, id } : u));
    saveUniversities(next);
    return next.find(u => u.id === id);
  }

  function deleteUniversity(id) {
    const list = getUniversities().filter(u => u.id !== id);
    saveUniversities(list);
  }

  function getScholarships() {
    syncCatalog();
    return U.scholarships;
  }

  function saveScholarships(list) {
    writeJSON(KEYS.scholarships, list);
    syncCatalog();
  }

  function addScholarship(sch) {
    const list = getScholarships();
    const id = sch.id || `s${Date.now()}`;
    const item = {
      id,
      name: sch.name || '',
      provider: sch.provider || '',
      country: sch.country || 'Japan',
      level: sch.level || 'Undergraduate & Graduate',
      amount: sch.amount || '',
      deadline: sch.deadline || '',
      application: sch.application || '',
      benefits: Array.isArray(sch.benefits) ? sch.benefits : [],
      eligibility: Array.isArray(sch.eligibility) ? sch.eligibility : [],
      website: sch.website || '#',
      description: sch.description || '',
      sourceNote: sch.sourceNote || '',
      category: sch.category || 'Scholarship'
    };
    saveScholarships([item, ...list]);
    return item;
  }

  function updateScholarship(id, patch) {
    const list = getScholarships();
    const next = list.map(s => (s.id === id ? { ...s, ...patch, id } : s));
    saveScholarships(next);
    return next.find(s => s.id === id);
  }

  function deleteScholarship(id) {
    const list = getScholarships().filter(s => s.id !== id);
    saveScholarships(list);
  }

  function resetCatalogToDefaults() {
    writeJSON(KEYS.universities, DEFAULT_UNIS);
    writeJSON(KEYS.scholarships, DEFAULT_SCHS);
    syncCatalog();
  }

  function getUsers() {
    return readJSON(KEYS.users, SEED_USERS) || [];
  }

  function saveUsers(users) {
    writeJSON(KEYS.users, users);
  }

  function getStudents() {
    return getUsers().filter(u => u.role === 'student');
  }

  function getAdvisors() {
    return getUsers().filter(u => u.role === 'advisor');
  }

  function getUserById(id) {
    return getUsers().find(u => u.id === id) || null;
  }

  function getCurrentUser() {
    const sess = readJSON(KEYS.session, null);
    if (!sess || !sess.userId) return null;
    return getUserById(sess.userId);
  }

  function login(email, password) {
    const norm = (email || '').trim().toLowerCase();
    const user = getUsers().find(
      u => u.email.toLowerCase() === norm && u.password === password
    );
    if (!user) return { ok: false, error: 'invalid_credentials' };
    writeJSON(KEYS.session, { userId: user.id });
    return { ok: true, user };
  }

  function loginAsDemo(role) {
    const user = getUsers().find(u => u.role === role);
    if (!user) return { ok: false };
    writeJSON(KEYS.session, { userId: user.id });
    return { ok: true, user };
  }

  function registerUser(data) {
    const users = getUsers();
    const normEmail = (data.email || '').trim().toLowerCase();
    if (!normEmail || !data.password || !data.name) {
      return { ok: false, error: 'missing_fields' };
    }
    if (users.some(u => u.email.toLowerCase() === normEmail)) {
      return { ok: false, error: 'email_exists' };
    }
    const role = 'student';
    const prefix = 'stu';
    const newUser = {
      id: `${prefix}-${Date.now()}`,
      role,
      name: data.name.trim(),
      email: normEmail,
      password: data.password,
      phone: (data.phone || '').trim(),
      country: (data.country || 'Myanmar').trim(),
      currentEdu: (data.currentEdu || '').trim(),
      gpa: (data.gpa || '').trim(),
      language: (data.language || '').trim(),
      targetCountry: (data.targetCountry || '').trim(),
      targetDegree: (data.targetDegree || '').trim(),
      targetMajor: (data.targetMajor || '').trim(),
      bio: (data.bio || '').trim(),
      createdAt: nowStr().slice(0, 10)
    };
    saveUsers([...users, newUser]);
    writeJSON(KEYS.session, { userId: newUser.id });
    return { ok: true, user: newUser };
  }

  function updateUser(id, patch) {
    const users = getUsers();
    const next = users.map(u => {
      if (u.id !== id) return u;
      return { ...u, ...patch, id: u.id, role: u.role };
    });
    saveUsers(next);
    return next.find(u => u.id === id) || null;
  }

  function addAdvisorByAdmin(data) {
    const users = getUsers();
    const normEmail = (data.email || '').trim().toLowerCase();
    if (!normEmail || !data.name) return { ok: false, error: 'missing_fields' };
    if (users.some(u => u.email.toLowerCase() === normEmail)) {
      return { ok: false, error: 'email_exists' };
    }
    const adv = {
      id: `adv-${Date.now()}`,
      role: 'advisor',
      name: data.name.trim(),
      email: normEmail,
      password: data.password || 'advisor123',
      phone: (data.phone || '').trim(),
      specialization: (data.specialization || '').trim(),
      experience: (data.experience || '').trim(),
      languages: (data.languages || 'English, Myanmar').trim(),
      availability: (data.availability || 'Mon–Fri · 9:00 AM – 5:00 PM').trim(),
      bio: (data.bio || '').trim(),
      verified: true,
      createdAt: nowStr().slice(0, 10)
    };
    saveUsers([...users, adv]);
    return { ok: true, user: adv };
  }

  function getAdvisorRequests() {
    return readJSON(KEYS.advisorRequests, []) || [];
  }

  function submitAdvisorRequest(data) {
    const name = (data.name || '').trim();
    const email = (data.email || '').trim().toLowerCase();
    const specialization = (data.specialization || '').trim();
    const experience = (data.experience || '').trim();
    if (!name || !email || !specialization || !experience) return { ok: false, error: 'missing_fields' };
    if (getUsers().some(user => user.email.toLowerCase() === email)) return { ok: false, error: 'email_exists' };
    const requests = getAdvisorRequests();
    if (requests.some(request => request.email === email && request.status === 'Pending')) return { ok: false, error: 'request_exists' };
    const request = {
      id: `advreq-${Date.now()}`,
      name, email,
      phone: (data.phone || '').trim(),
      specialization,
      experience,
      languages: (data.languages || 'English, Myanmar').trim(),
      availability: (data.availability || 'Mon–Fri · 9:00 AM – 5:00 PM').trim(),
      bio: (data.bio || '').trim(),
      status: 'Pending',
      createdAt: nowStr().slice(0, 10)
    };
    writeJSON(KEYS.advisorRequests, [request, ...requests]);
    return { ok: true, request };
  }

  function reviewAdvisorRequest(id, action, password) {
    const admin = getCurrentUser();
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'admin_required' };
    const requests = getAdvisorRequests();
    const request = requests.find(item => item.id === id);
    if (!request || request.status !== 'Pending') return { ok: false, error: 'request_not_pending' };
    if (action === 'reject') {
      writeJSON(KEYS.advisorRequests, requests.map(item => item.id === id ? { ...item, status: 'Rejected', reviewedAt: nowStr().slice(0, 10) } : item));
      return { ok: true, rejected: true };
    }
    const users = getUsers();
    if (!password || password.length < 4) return { ok: false, error: 'password_required' };
    if (users.some(user => user.email.toLowerCase() === request.email)) return { ok: false, error: 'email_exists' };
    const advisor = {
      id: `adv-${Date.now()}`,
      role: 'advisor',
      name: request.name,
      email: request.email,
      password,
      phone: request.phone,
      specialization: request.specialization,
      experience: request.experience,
      languages: request.languages,
      availability: request.availability,
      bio: request.bio,
      verified: true,
      createdAt: nowStr().slice(0, 10)
    };
    saveUsers([...users, advisor]);
    writeJSON(KEYS.advisorRequests, requests.map(item => item.id === id ? { ...item, status: 'Approved', advisorId: advisor.id, reviewedAt: nowStr().slice(0, 10) } : item));
    return { ok: true, user: advisor };
  }

  function logout() {
    localStorage.removeItem(KEYS.session);
  }

  function getApplications() {
    return readJSON(KEYS.applications, SEED_APPLICATIONS) || [];
  }

  function saveApplications(apps) {
    writeJSON(KEYS.applications, apps);
  }

  function createApplication(payload) {
    const apps = getApplications();
    const ts = nowStr();
    const item = {
      id: `app-${Date.now().toString().slice(-6)}`,
      submittedByRole: payload.submittedByRole || 'student',
      submittedById: payload.submittedById || '',
      studentId: payload.studentId || '',
      studentName: payload.studentName || '',
      studentEmail: payload.studentEmail || '',
      studentPhone: payload.studentPhone || '',
      nationality: payload.nationality || 'Myanmar',
      currentEdu: payload.currentEdu || '',
      gpa: payload.gpa || '',
      languageProficiency: payload.languageProficiency || '',
      serviceType: payload.serviceType || 'University & Scholarship Guidance',
      targetCountry: payload.targetCountry || '',
      targetDegree: payload.targetDegree || '',
      targetField: payload.targetField || '',
      assignedAdvisorId: payload.assignedAdvisorId || '',
      assignedAdvisorName: payload.assignedAdvisorName || '',
      assignedAdvisorEmail: payload.assignedAdvisorEmail || '',
      advisorAssignmentMode: payload.advisorAssignmentMode || '',
      assignedAdvisorAvailability: payload.assignedAdvisorAvailability || '',
      preferredUniversityId: payload.preferredUniversityId || '',
      preferredUniversityName: payload.preferredUniversityName || '',
      preferredScholarshipId: payload.preferredScholarshipId || '',
      preferredScholarshipName: payload.preferredScholarshipName || '',
      documentsReady: Array.isArray(payload.documentsReady) ? payload.documentsReady : [],
      statement: payload.statement || '',
      additionalNotes: payload.additionalNotes || '',
      status: payload.status || 'Pending',
      createdAt: ts,
      updatedAt: ts,
      studentFollowUp: '',
      advisorResponse: payload.advisorResponse || null
    };
    saveApplications([item, ...apps]);
    return item;
  }

  function updateApplication(id, patch) {
    const apps = getApplications();
    const ts = nowStr();
    const next = apps.map(a => (a.id === id ? { ...a, ...patch, id, updatedAt: ts } : a));
    saveApplications(next);
    return next.find(a => a.id === id) || null;
  }

  function replyToApplication(appId, replyObj) {
    const ts = nowStr();
    const apps = getApplications();
    const next = apps.map(a => {
      if (a.id !== appId) return a;
      return {
        ...a,
        status: replyObj.status || 'Recommended',
        updatedAt: ts,
        advisorResponse: {
          advisorId: replyObj.advisorId || '',
          advisorName: replyObj.advisorName || '',
          advisorEmail: replyObj.advisorEmail || '',
          recommendedUniversities: replyObj.recommendedUniversities || [],
          recommendedScholarships: replyObj.recommendedScholarships || [],
          requiredDocuments: replyObj.requiredDocuments || [],
          message: replyObj.message || '',
          nextSteps: replyObj.nextSteps || '',
          repliedAt: ts
        }
      };
    });
    saveApplications(next);
    return next.find(a => a.id === appId) || null;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Floating toast used instead of native alert() — styled, dismissible and
  // announced politely to screen readers (role="status").
  let toastTimer = null;
  function hideToast() {
    const el = document.getElementById('unifind-toast');
    if (el) el.classList.remove('show');
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  }
  function showToast(message, type) {
    try {
      let el = document.getElementById('unifind-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'unifind-toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        el.addEventListener('click', hideToast);
        document.body.appendChild(el);
      }
      el.className = `toast toast-${type || 'info'} show`;
      el.textContent = String(message ?? '');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(hideToast, 4200);
    } catch {}
  }

  function dashboardHrefFor(role) {
    if (role === 'admin') return 'admin-dashboard.html';
    if (role === 'advisor') return 'advisor-dashboard.html';
    return 'student-dashboard.html';
  }

  initStorage();

  U.store = {
    getUniversities,
    addUniversity,
    updateUniversity,
    deleteUniversity,
    getScholarships,
    addScholarship,
    updateScholarship,
    deleteScholarship,
    resetCatalogToDefaults,
    getUsers,
    getStudents,
    getAdvisors,
    getUserById,
    getCurrentUser,
    login,
    loginAsDemo,
    registerUser,
    updateUser,
    addAdvisorByAdmin,
    getAdvisorRequests,
    submitAdvisorRequest,
    reviewAdvisorRequest,
    logout,
    getApplications,
    createApplication,
    updateApplication,
    replyToApplication,
    escapeHtml,
    showToast,
    hideToast,
    dashboardHrefFor,
    syncCatalog
  };
})();
