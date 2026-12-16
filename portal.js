(() => {
  const U = (window.UNIFIND = window.UNIFIND || {});
  const S = U.store;

  const state = {
    loginTab: 'signin',
    studentTab: 'applications',
    advisorTab: 'overview',
    advisorStatusFilter: '',
    advisorSearch: '',
    adminTab: 'students',
    adminSearch: '',
    adminCountryFilter: '',
    flash: null
  };

  function lang() {
    return (U.getLang && U.getLang()) || localStorage.getItem('unifind-lang') || 'en';
  }

  function L(en, mm) {
    return lang() === 'mm' ? mm : en;
  }

  function choiceText(value) {
    const map = {
      'High School Graduate': ['High School Graduate', 'အထက်တန်းအောင်မြင်ပြီး'],
      'Undergraduate Student': ['Undergraduate Student', 'ဘွဲ့ကြိုတက္ကသိုလ် တက်ရောက်နေသူ'],
      'Bachelor Graduate': ['Bachelor Graduate', 'ဘွဲ့ကြိုအောင်မြင်ပြီး'],
      'Master / PhD': ['Master / PhD', 'မဟာဘွဲ့ / ပါရဂူဘွဲ့'],
      Undergraduate: ['Undergraduate', 'ဘွဲ့ကြို'],
      Graduate: ['Graduate', 'ဘွဲ့လွန်'],
      Japan: ['Japan', 'ဂျပန်'],
      'South Korea': ['South Korea', 'တောင်ကိုရီးယား'],
      Myanmar: ['Myanmar', 'မြန်မာ'],
      Other: ['Other', 'အခြားနိုင်ငံ'],
      'University & Scholarship Guidance': ['University & Scholarship Guidance', 'တက္ကသိုလ်နှင့် ပညာသင်ဆု လမ်းညွှန်မှု'],
      'University Program and Admission Information': ['University Program and Admission Information', 'တက္ကသိုလ်ဘာသာရပ်နှင့် ဝင်ခွင့်အချက်အလက်'],
      'Scholarship Search & Eligibility Guidance': ['Scholarship Search & Eligibility Guidance', 'ပညာသင်ဆုနှင့် အရည်အချင်း သတ်မှတ်ချက် လမ်းညွှန်မှု'],
      'Application Document and Study Plan Guidance': ['Application Document and Study Plan Guidance', 'လျှောက်လွှာစာရွက်စာတမ်းနှင့် ပညာရေးအစီအစဉ် လမ်းညွှန်မှု'],
      Passport: ['Passport', 'နိုင်ငံကူးလက်မှတ်'],
      'Academic Transcript': ['Academic Transcript', 'ပညာရေးမှတ်တမ်း'],
      'Graduation Certificate': ['Graduation Certificate', 'ဘွဲ့လက်မှတ်'],
      'Language Certificate (IELTS / JLPT / TOPIK)': ['Language Certificate (IELTS / JLPT / TOPIK)', 'ဘာသာစကားအရည်အချင်းလက်မှတ် (IELTS / JLPT / TOPIK)'],
      'Recommendation Letters': ['Recommendation Letters', 'ထောက်ခံစာများ'],
      'Statement of Purpose / Study Plan': ['Statement of Purpose / Study Plan', 'ပညာသင်ရည်ရွယ်ချက် / ပညာရေးအစီအစဉ်'],
      'CV / Resume': ['CV / Resume', 'ကိုယ်ရေးရာဇဝင်']
    };
    const labels = map[value];
    return labels ? L(labels[0], labels[1]) : value;
  }

  const esc = str => S.escapeHtml(str);

  function setFlash(type, msg) {
    state.flash = { type, msg };
    try { sessionStorage.setItem('unifind-flash', JSON.stringify(state.flash)); } catch {}
  }

  function consumeFlashHtml() {
    let f = state.flash;
    state.flash = null;
    if (!f) {
      try {
        const raw = sessionStorage.getItem('unifind-flash');
        if (raw) f = JSON.parse(raw);
      } catch {}
    }
    try { sessionStorage.removeItem('unifind-flash'); } catch {}
    if (!f) return '';
    return `<div class="alert-box alert-${f.type}">${esc(f.msg)}</div>`;
  }

  function refocusInput(id, pos) {
    const el = document.getElementById(id);
    if (!el) return;
    el.focus();
    const p = typeof pos === 'number' ? pos : el.value.length;
    try { el.setSelectionRange(p, p); } catch {}
  }

  function statusClass(status) {
    const map = {
      'Pending': 'status-pending',
      'Under Review': 'status-review',
      'Action Required': 'status-action',
      'Recommended': 'status-recommended',
      'Submitted': 'status-submitted',
      'Approved': 'status-approved'
    };
    return map[status] || 'status-pending';
  }

  function statusLabel(status) {
    if (lang() !== 'mm') return status;
    const mmMap = {
      'Pending': 'စောင့်ဆိုင်းဆဲ',
      'Under Review': 'စစ်ဆေးနေသည်',
      'Action Required': 'အချက်အလက် ထပ်မံလိုအပ်',
      'Recommended': 'Advisor အကြံပြုပြီး',
      'Submitted': 'တင်သွင်းပြီး',
      'Approved': 'အတည်ပြုပြီး'
    };
    return mmMap[status] || status;
  }

  let modalReturnFocus = null;
  let modalKeyHandler = null;

  function openModal(title, bodyHtml) {
    let backdrop = document.getElementById('unifind-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'unifind-modal';
      backdrop.className = 'modal-backdrop';
      document.body.appendChild(backdrop);
    }
    if (modalKeyHandler) { document.removeEventListener('keydown', modalKeyHandler); modalKeyHandler = null; }
    modalReturnFocus = document.activeElement;
    backdrop.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="unifind-modal-title">
        <div class="modal-head">
          <h2 id="unifind-modal-title">${esc(title)}</h2>
          <button type="button" class="btn btn-outline btn-sm" id="modal-close-btn" aria-label="Close dialog">✕</button>
        </div>
        <div id="modal-body-content">${bodyHtml}</div>
      </div>
    `;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modal-close-btn').onclick = closeModal;
    backdrop.onclick = e => {
      if (e.target === backdrop) closeModal();
    };
    // Escape closes the dialog; Tab is kept inside it.
    modalKeyHandler = (e) => {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key !== 'Tab') return;
      const box = backdrop.querySelector('.modal-box');
      if (!box) return;
      const focusable = Array.from(box.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetWidth || el.offsetHeight || el.getClientRects().length);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = box.contains(document.activeElement);
      if (!inside) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', modalKeyHandler);
    const firstField = backdrop.querySelector('#modal-body-content input, #modal-body-content select, #modal-body-content textarea, #modal-body-content button')
      || document.getElementById('modal-close-btn');
    if (firstField) firstField.focus();
    return document.getElementById('modal-body-content');
  }

  function closeModal() {
    const backdrop = document.getElementById('unifind-modal');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    if (modalKeyHandler) { document.removeEventListener('keydown', modalKeyHandler); modalKeyHandler = null; }
    if (modalReturnFocus && typeof modalReturnFocus.focus === 'function' && document.contains(modalReturnFocus)) {
      modalReturnFocus.focus();
    }
    modalReturnFocus = null;
  }

  function docOptions() {
    return [
      'Passport',
      'Academic Transcript',
      'Graduation Certificate',
      'Language Certificate (IELTS / JLPT / TOPIK)',
      'Recommendation Letters',
      'Statement of Purpose / Study Plan',
      'CV / Resume'
    ];
  }

  function advisorAvailabilityNow(advisor) {
    const value = advisor.availability || '';
    const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = shortDays[new Date().getDay()];
    const daysPart = value.split(/[·•|]/)[0];
    const dayMatch = daysPart.match(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*[–—-]\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i);
    const dayIndexes = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    if (dayMatch) {
      const start = dayIndexes[dayMatch[1].slice(0, 1).toUpperCase() + dayMatch[1].slice(1, 3).toLowerCase()];
      const end = dayIndexes[dayMatch[2].slice(0, 1).toUpperCase() + dayMatch[2].slice(1, 3).toLowerCase()];
      let day = start;
      let withinDays = false;
      for (let i = 0; i < 7; i++) { if (day === dayIndexes[today]) withinDays = true; if (day === end) break; day = (day + 1) % 7; }
      if (!withinDays) return false;
    } else if (!daysPart.toLowerCase().includes(today.toLowerCase())) {
      return false;
    }

    const timeMatches = [...value.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi)];
    if (timeMatches.length < 2) return true;
    const toMinutes = match => {
      let hour = Number(match[1]) % 12;
      if (match[3].toUpperCase() === 'PM') hour += 12;
      return hour * 60 + Number(match[2] || 0);
    };
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    return currentMinutes >= toMinutes(timeMatches[0]) && currentMinutes <= toMinutes(timeMatches[1]);
  }

  function rankAdvisors(advisors, targetCountry, targetField) {
    const applications = S.getApplications();
    const field = (targetField || '').toLowerCase();
    const country = (targetCountry || '').toLowerCase();
    return advisors.map(advisor => {
      const expertise = `${advisor.specialization || ''} ${advisor.experience || ''} ${advisor.bio || ''} ${advisor.languages || ''}`.toLowerCase();
      const openCases = applications.filter(app => {
        const assignedId = app.assignedAdvisorId || app.advisorResponse?.advisorId || '';
        return assignedId === advisor.id && !['Approved', 'Closed', 'Rejected'].includes(app.status);
      }).length;
      const countryMatch = country === 'japan'
        ? /japan|japanese|mext/.test(expertise)
        : country === 'south korea'
          ? /south korea|korea|korean|gks|topik/.test(expertise)
          : false;
      const stemField = /computer|software|engineering|technology|science|\bai\b|data|math/.test(field);
      const fieldMatch = field.split(/[^a-z0-9]+/).filter(word => word.length > 2).some(word => expertise.includes(word)) || (stemField && /stem|engineering|computer|software|technology|science|data/.test(expertise));
      const availableNow = advisorAvailabilityNow(advisor);
      const score = (countryMatch ? 14 : 0) + (fieldMatch ? 10 : 0) + (availableNow ? 12 : 0) - openCases * 5;
      return { advisor, openCases, availableNow, score };
    }).sort((a, b) => b.score - a.score || a.openCases - b.openCases || a.advisor.name.localeCompare(b.advisor.name));
  }

  function renderAccessGuard(requiredRole) {
    const user = S.getCurrentUser();
    const roleNames = {
      student: L('Student', 'ကျောင်းသား (Student)'),
      advisor: L('Advisor', 'အကြံပေး (Advisor)'),
      admin: L('Admin', 'စီမံခန့်ခွဲသူ (Admin)')
    };
    return `
      <div class="form-panel" style="max-width:680px;margin:24px auto;text-align:center;">
        <h2>${L('Access Required', 'အကောင့်ဝင်ရောက်ရန် လိုအပ်ပါသည်')}</h2>
        <p>${user
          ? L(`You are currently logged in as "${user.name}" (${user.role}). Please sign in with a ${requiredRole} account to access this portal.`,
              `လက်ရှိတွင် "${user.name}" (${user.role}) အဖြစ် ဝင်ရောက်ထားပါသည်။ ဤစာမျက်နှာအတွက် ${roleNames[requiredRole]} အကောင့်ဖြင့် ဝင်ရောက်ပါ။`)
          : L(`Please sign in as a ${requiredRole} to access this portal.`,
              `ဤစာမျက်နှာကို အသုံးပြုရန် ${roleNames[requiredRole]} အကောင့်ဖြင့် ဝင်ရောက်ပါ။`)
        }</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px;">
          <a href="login.html" class="btn btn-primary">${L('Go to Login / Register', 'Login / Register စာမျက်နှာသို့')}</a>
          <button type="button" class="btn btn-outline" id="guard-demo-login">
            ${L(`Quick Demo ${requiredRole.toUpperCase()} Login`, `Demo ${requiredRole.toUpperCase()} ဖြင့် ချက်ချင်းဝင်မည်`)}
          </button>
        </div>
      </div>
    `;
  }

  function bindGuardDemo(role) {
    const btn = document.getElementById('guard-demo-login');
    if (btn) {
      btn.onclick = () => {
        S.loginAsDemo(role);
        U.renderApp();
      };
    }
  }

  // ==================== 1. LOGIN & REGISTER PAGE ====================
  function renderLoginPage(root) {
    const user = S.getCurrentUser();
    const redirect = new URLSearchParams(location.search).get('redirect');

    if (user) {
      const dashHref = S.dashboardHrefFor(user.role);
      root.innerHTML = `
        <div class="form-panel" style="max-width:620px;margin:0 auto;text-align:center;">
          ${consumeFlashHtml()}
          <span class="role-badge role-${user.role}" style="margin-bottom:12px;">${user.role.toUpperCase()}</span>
          <h1>${L('Welcome back,', 'ကြိုဆိုပါတယ်')} ${esc(user.name)}</h1>
          <p>${esc(user.email)}</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:20px;">
            <a href="${dashHref}" class="btn btn-primary">${L('Open My Dashboard →', 'မိမိ Dashboard သို့သွားမည် →')}</a>
            ${user.role === 'student' ? `<a href="services.html" class="btn btn-outline">${L('Request Study Guidance', 'ပညာရေးလမ်းညွှန်မှု တောင်းဆိုရန်')}</a>` : ''}
            <button type="button" id="login-logout-btn" class="btn btn-danger">${L('Logout', 'အကောင့်ထွက်မည်')}</button>
          </div>
        </div>
      `;
      document.getElementById('login-logout-btn').onclick = () => {
        S.logout();
        setFlash('info', L('You have logged out.', 'အကောင့်မှ ထွက်ပြီးပါပြီ။'));
        U.renderApp();
      };
      return;
    }

    root.innerHTML = `
      <div style="max-width:960px;margin:0 auto;">
        <div style="text-align:center;margin-bottom:28px;">
          <h1>${L('UniFind Account Portal', 'UniFind အကောင့် ဝင်ရောက်ခြင်းနှင့် ဖွင့်ခြင်း')}</h1>
          <p>${L('Prototype demo accounts let you preview student, advisor, and admin screens.',
                 'Prototype demo အကောင့်များဖြင့် Student, Advisor နှင့် Admin စာမျက်နှာများကို စမ်းကြည့်နိုင်ပါသည်။')}</p>
        </div>

        <p class="alert-box alert-info">${L('Demo only. Do not use real names, contact details, or passwords. Account data is stored locally in this browser.', 'Demo အတွက်သာဖြစ်ပါသည်။ အမည်၊ ဆက်သွယ်ရန်အချက်အလက် သို့မဟုတ် စကားဝှက်အစစ်များ မသုံးပါနှင့်။ အကောင့်အချက်အလက်များကို ဤ browser ထဲတွင်သာ သိမ်းဆည်းပါသည်။')}</p>

        ${consumeFlashHtml()}

        <div class="form-grid" style="align-items:start;">
          <div class="form-panel">
            <div class="dash-tabs" style="margin-bottom:18px;">
              <button type="button" class="dash-tab ${state.loginTab === 'signin' ? 'active' : ''}" data-ltab="signin">
                ${L('Sign In', 'အကောင့်ဝင်ရန်')}
              </button>
              <button type="button" class="dash-tab ${state.loginTab === 'register' ? 'active' : ''}" data-ltab="register">
                ${L('Create Account', 'အကောင့်သစ်ဖွင့်ရန်')}
              </button>
              <button type="button" class="dash-tab ${state.loginTab === 'advisor-request' ? 'active' : ''}" data-ltab="advisor-request">
                ${L('Apply as Advisor', 'Advisor အဖြစ် လျှောက်ထားရန်')}
              </button>
            </div>

            ${state.loginTab === 'signin' ? `
              <form id="signin-form" class="form-grid" style="grid-template-columns:1fr;">
                <div class="form-group">
                  <label>${L('Email Address', 'အီးမေးလ်')}</label>
                  <input name="email" type="email" required placeholder="student@unifind.edu">
                </div>
                <div class="form-group">
                  <label>${L('Password', 'စကားဝှက်')}</label>
                  <input name="password" type="password" required placeholder="••••••••">
                </div>
                <div>
                  <button type="submit" class="btn btn-primary" style="width:100%;">${L('Sign In →', 'ဝင်ရောက်မည် →')}</button>
                </div>
              </form>
            ` : state.loginTab === 'register' ? `
              <form id="register-form" class="form-grid">
                <div class="form-group">
                  <label>${L('Full Name', 'အမည်အပြည့်အစုံ')}</label>
                  <input name="name" required placeholder="e.g. Kyaw Zin Htet">
                </div>
                <div class="form-group">
                  <label>${L('Email Address', 'အီးမေးလ်')}</label>
                  <input name="email" type="email" required placeholder="you@example.com">
                </div>
                <div class="form-group">
                  <label>${L('Password', 'စကားဝှက်')}</label>
                  <input name="password" type="password" required minlength="4" placeholder="Min 4 characters">
                </div>
                <div class="form-group">
                  <label>${L('Phone Number', 'ဖုန်းနံပါတ်')}</label>
                  <input name="phone" placeholder="+95 9 ...">
                </div>
                <div class="form-group stu-only">
                  <label>${L('Current Education', 'လက်ရှိပညာအရည်အချင်း')}</label>
                  <select name="currentEdu">
                    <option value="High School Graduate">High School Graduate</option>
                    <option value="Undergraduate Student">Undergraduate Student</option>
                    <option value="Bachelor Graduate">Bachelor Graduate</option>
                    <option value="Master / PhD">Master / PhD</option>
                  </select>
                </div>
                <div class="form-group stu-only">
                  <label>${L('GPA / Grades', 'GPA / အမှတ်')}</label>
                  <input name="gpa" placeholder="e.g. 3.60">
                </div>
                <div class="full">
                  <button type="submit" class="btn btn-primary" style="width:100%;">${L('Create Account & Continue →', 'အကောင့်ဖွင့်မည် →')}</button>
                </div>
              </form>
            ` : `
              <form id="advisor-request-form" class="form-grid">
                <p class="full" style="margin:0;color:var(--muted);">${L('Submit your background for admin review. If approved, the admin will create your advisor login and share the credentials with you.', 'သင့်အတွေ့အကြုံကို Admin ထံ စစ်ဆေးရန် ပေးပို့ပါ။ အတည်ပြုပါက Admin က Advisor login ဖန်တီးပြီး ဝင်ရောက်ရန် အချက်အလက်များ ပေးပါမည်။')}</p>
                <div class="form-group"><label>${L('Full Name *', 'အမည်အပြည့်အစုံ *')}</label><input name="name" required></div>
                <div class="form-group"><label>${L('Email Address *', 'အီးမေးလ် *')}</label><input name="email" type="email" required></div>
                <div class="form-group"><label>${L('Phone Number', 'ဖုန်းနံပါတ်')}</label><input name="phone"></div>
                <div class="form-group"><label>${L('Specialization *', 'အထူးပြုနယ်ပယ် *')}</label><input name="specialization" required placeholder="e.g. Japan scholarships, STEM"></div>
                <div class="form-group"><label>${L('Relevant Experience *', 'သက်ဆိုင်ရာ အတွေ့အကြုံ *')}</label><input name="experience" required placeholder="e.g. 5 years in admissions guidance"></div>
                <div class="form-group"><label>${L('Languages', 'ဘာသာစကားများ')}</label><input name="languages" placeholder="English, Myanmar"></div>
                <div class="form-group"><label>${L('Availability', 'ရရှိနိုင်ချိန်')}</label><input name="availability" placeholder="Mon–Fri · 9:00 AM – 5:00 PM"></div>
                <div class="form-group full"><label>${L('Short Bio', 'မိတ်ဆက်အကျဉ်း')}</label><textarea name="bio" rows="3"></textarea></div>
                <div class="full"><button type="submit" class="btn btn-primary" style="width:100%;">${L('Send Advisor Request →', 'Advisor လျှောက်လွှာ ပေးပို့မည် →')}</button></div>
              </form>
            `}
          </div>

          <div class="form-panel" style="background:var(--surface-alt);">
            <h3>${L('Quick Demo Accounts', 'စမ်းသပ်အသုံးပြုရန် Demo အကောင့်များ')}</h3>
            <p style="font-size:0.88rem;margin-top:0;">${L('Click any role below to test Student, Advisor, or Admin features instantly.',
              'Student, Advisor, Admin လုပ်ဆောင်ချက်များကို အလွယ်တကူ စမ်းသပ်ရန် အောက်ပါ ခလုတ်များကို နှိပ်နိုင်ပါသည်။')}</p>

            <div style="display:grid;gap:12px;">
              <div class="step-card" style="padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <span class="role-badge role-student">Student</span>
                    <div style="font-weight:700;margin-top:4px;">Aung Kyaw Min</div>
                    <small style="color:var(--muted);">student@unifind.edu / student123</small>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-demo-role="student">${L('Demo Login', 'ဝင်မည်')}</button>
                </div>
              </div>

              <div class="step-card" style="padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <span class="role-badge role-advisor">Advisor</span>
                    <div style="font-weight:700;margin-top:4px;">Dr. Thiri Zaw</div>
                    <small style="color:var(--muted);">advisor@unifind.edu / advisor123</small>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-demo-role="advisor">${L('Demo Login', 'ဝင်မည်')}</button>
                </div>
              </div>

              <div class="step-card" style="padding:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <span class="role-badge role-admin">Admin</span>
                    <div style="font-weight:700;margin-top:4px;">UniFind System Admin</div>
                    <small style="color:var(--muted);">admin@unifind.edu / admin123</small>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-demo-role="admin">${L('Demo Login', 'ဝင်မည်')}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-ltab]').forEach(b => {
      b.onclick = () => {
        state.loginTab = b.dataset.ltab;
        renderLoginPage(root);
      };
    });

    root.querySelectorAll('[data-demo-role]').forEach(b => {
      b.onclick = () => {
        const res = S.loginAsDemo(b.dataset.demoRole);
        if (res.ok) {
          location.href = redirect || S.dashboardHrefFor(res.user.role);
        }
      };
    });

    const signinForm = document.getElementById('signin-form');
    if (signinForm) {
      signinForm.onsubmit = e => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(signinForm));
        const res = S.login(fd.email, fd.password);
        if (!res.ok) {
          setFlash('error', L('Invalid email or password.', 'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။'));
          renderLoginPage(root);
          return;
        }
        location.href = redirect || S.dashboardHrefFor(res.user.role);
      };
    }

    const regForm = document.getElementById('register-form');
    if (regForm) {
      regForm.onsubmit = e => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(regForm));
        const res = S.registerUser(fd);
        if (!res.ok) {
          setFlash('error', res.error === 'email_exists'
            ? L('An account with this email already exists.', 'ဤအီးမေးလ်ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်ပါသည်။')
            : L('Please fill in all required fields.', 'လိုအပ်သော အချက်အလက်များကို ဖြည့်သွင်းပါ။'));
          renderLoginPage(root);
          return;
        }
        location.href = redirect || S.dashboardHrefFor(res.user.role);
      };
    }

    const advisorRequestForm = document.getElementById('advisor-request-form');
    if (advisorRequestForm) {
      advisorRequestForm.onsubmit = e => {
        e.preventDefault();
        const res = S.submitAdvisorRequest(Object.fromEntries(new FormData(advisorRequestForm)));
        if (!res.ok) {
          const message = res.error === 'email_exists'
            ? L('An account already exists with this email.', 'ဤအီးမေးလ်ဖြင့် အကောင့်ရှိပြီးသားဖြစ်ပါသည်။')
            : res.error === 'request_exists'
              ? L('A pending advisor request already uses this email.', 'ဤအီးမေးလ်ဖြင့် စောင့်ဆိုင်းဆဲ လျှောက်ထားမှု ရှိပြီးသားဖြစ်သည်။')
              : L('Please complete all required fields.', 'လိုအပ်သော အချက်များကို ဖြည့်ပါ။');
          setFlash('error', message);
          renderLoginPage(root);
          return;
        }
        state.loginTab = 'signin';
        setFlash('success', L('Advisor request submitted. The admin will review it and contact you about account access.', 'Advisor လျှောက်လွှာ ပေးပို့ပြီးပါပြီ။ Admin က စစ်ဆေးပြီး account ဝင်ရောက်မှုအကြောင်း ဆက်သွယ်ပါမည်။'));
        renderLoginPage(root);
      };
    }
  }

  // ==================== 2. ABOUT UNIFIND PAGE ====================
  function renderAgencyPage(root) {
    const advisors = S.getAdvisors().filter(a => a.verified !== false);
    const unis = S.getUniversities();
    const schs = S.getScholarships();

    root.innerHTML = `
      <section class="hero-landing" style="padding:58px 0 64px;">
        <div class="container">
          <span class="hero-pill">${L('University & Scholarship Guidance Platform', 'တက္ကသိုလ်နှင့် ပညာသင်ဆု လမ်းညွှန်ပလက်ဖောင်း')}</span>
          <h1><span>${L('UniFind:', 'UniFind —')}</span> ${L('University & Scholarship Guidance Platform', 'တက္ကသိုလ်နှင့် ပညာသင်ဆု လမ်းညွှန်ပလက်ဖောင်း')}</h1>
          <p style="max-width:700px;color:#e2e8f0;">
            ${L('UniFind helps students explore universities, compare scholarship options, check basic eligibility, and request study guidance. Confirm current requirements and deadlines with official providers.',
                'UniFind တွင် ကျောင်းသားများက တက္ကသိုလ်များကို လေ့လာနှိုင်းယှဉ်ခြင်း၊ ပညာသင်ဆုရွေးချယ်စရာများနှင့် အခြေခံအရည်အချင်းများ စစ်ဆေးခြင်း၊ ပညာရေးလမ်းညွှန်မှု တောင်းဆိုခြင်းတို့ ပြုလုပ်နိုင်ပါသည်။ နောက်ဆုံးသတ်မှတ်ချက်နှင့် နောက်ဆုံးရက်များကို တရားဝင်အဖွဲ့အစည်းထံ အတည်ပြုပါ။')}
          </p>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px;">
            <a href="services.html" class="btn btn-primary">${L('Request Study Guidance →', 'ပညာရေးလမ်းညွှန်မှု တောင်းဆိုရန် →')}</a>
            <a href="eligibility-checker.html" class="btn btn-outline">${L('Check Scholarship Eligibility', 'ပညာသင်ဆု အရည်အချင်းစစ်မည်')}</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-card"><strong>${unis.length}</strong><span>${L('University profiles', 'တက္ကသိုလ်အချက်အလက်')}</span></div>
            <div class="stat-card"><strong>${schs.length}</strong><span>${L('Scholarships listed', 'စာရင်းရှိ ပညာသင်ဆုများ')}</span></div>
            <div class="stat-card"><strong>${advisors.length}</strong><span>${L('Advisor profiles', 'Advisor ပရိုဖိုင်များ')}</span></div>
            <div class="stat-card"><strong>${L('Guidance', 'လမ်းညွှန်မှု')}</strong><span>${L('Study planning support', 'ပညာရေးအစီအစဉ် လမ်းညွှန်မှု')}</span></div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:10px;">
        <div class="container">
          <h2>${L('How UniFind Works', 'UniFind အသုံးပြုပုံ')}</h2>
          <div class="stats-grid" style="margin-top:20px;">
            <div class="step-card">
              <div class="step-num">1</div>
              <h3>${L('Check & Explore', 'ရှာဖွေ စစ်ဆေးပါ')}</h3>
              <p style="font-size:0.9rem;margin:0;">${L('Browse universities, compare options, and run the scholarship eligibility checker.', 'တက္ကသိုလ်နှင့် ပညာသင်ဆုများကို နှိုင်းယှဉ်လေ့လာပြီး အရည်အချင်းစစ်ဆေးပါ။')}</p>
            </div>
            <div class="step-card">
              <div class="step-num">2</div>
              <h3>${L('Request Study Guidance', 'ပညာရေးလမ်းညွှန်မှု တောင်းဆိုပါ')}</h3>
              <p style="font-size:0.9rem;margin:0;">${L('Share your study goals and preferences so the platform can route your request to a suitable advisor.', 'သင့်ပညာရေးရည်မှန်းချက်နှင့် နှစ်သက်ရာများကို ဖြည့်ပြီး သင့်တော်သော Advisor ထံ လမ်းညွှန်မှုတောင်းဆိုပါ။')}</p>
            </div>
            <div class="step-card">
              <div class="step-num">3</div>
              <h3>${L('Advisor Matching & Reply', 'Advisor မှ အကြံပြုပြန်ကြားခြင်း')}</h3>
                <p style="font-size:0.9rem;margin:0;">${L('Requests are automatically routed to a suitable advisor, who can review the case and reply through the dashboard.', 'တောင်းဆိုမှုများကို သင့်တော်သော Advisor ထံ အလိုအလျောက်ပို့ပြီး Advisor က Dashboard မှ စစ်ဆေးကာ ပြန်ကြားနိုင်ပါသည်။')}</p>
            </div>
            <div class="step-card">
              <div class="step-num">4</div>
              <h3>${L('Check Official Requirements', 'တရားဝင်လိုအပ်ချက်များ စစ်ဆေးပါ')}</h3>
              <p style="font-size:0.9rem;margin:0;">${L('Use each university and scholarship provider’s official site before making an application.', 'တကယ့်လျှောက်လွှာမတင်မီ တက္ကသိုလ်နှင့် ပညာသင်ဆုပေးသူ၏ တရားဝင်ဆိုက်ကို စစ်ဆေးပါ။')}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:10px;">
        <div class="container">
          <h2>${L('Advisor Profiles', 'Advisor ပရိုဖိုင်များ')}</h2>
          <div class="card-grid" style="margin-top:20px;">
            ${advisors.map(a => `
              <article class="card" style="padding:22px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                  <span class="role-badge role-advisor">${L('Advisor', 'အကြံပေး')}</span>
                  <small style="color:var(--muted);">${esc(a.availability || '')}</small>
                </div>
                <h3>${esc(a.name)}</h3>
                <p style="font-size:0.86rem;font-weight:700;color:var(--primary);margin:0 0 8px;">${esc(a.specialization || 'International Admissions')}</p>
                <p style="font-size:0.88rem;margin:0 0 12px;">${esc(a.bio || '')}</p>
                <div style="font-size:0.83rem;background:var(--surface-alt);padding:10px 12px;border-radius:10px;">
                  <div><strong>${L('Experience:', 'အတွေ့အကြုံ:')}</strong> ${esc(a.experience || '-')}</div>
                  <div><strong>${L('Languages:', 'ဘာသာစကား:')}</strong> ${esc(a.languages || 'English, Myanmar')}</div>
                  <div><strong>${L('Example profile', 'နမူနာပရိုဖိုင်')}</strong></div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section" style="padding-top:10px;">
        <div class="container">
          <div class="form-panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:20px;">
            <div>
              <h2 style="margin-bottom:6px;">${L('Platform Information', 'ပလက်ဖောင်းအချက်အလက်')}</h2>
              <p style="margin:0;">${L('This student-project prototype stores requests in this browser. Submit university and scholarship applications directly to official providers, and verify their current requirements and any fees with them.', 'ဤကျောင်းသား project prototype သည် တောင်းဆိုမှုများကို ဤ browser ထဲတွင်သာ သိမ်းဆည်းပါသည်။ တက္ကသိုလ်နှင့် ပညာသင်ဆုလျှောက်လွှာများကို တရားဝင်အဖွဲ့အစည်းထံ တိုက်ရိုက်တင်ပြီး လက်ရှိသတ်မှတ်ချက်နှင့် ကြေးများကိုလည်း ထိုအဖွဲ့အစည်းထံ စစ်ဆေးပါ။')}</p>
            </div>
            <a href="services.html" class="btn btn-primary">${L('Request Guidance →', 'လမ်းညွှန်မှု တောင်းဆိုရန် →')}</a>
          </div>
        </div>
      </section>
    `;
  }

  // ==================== 3. DEMO SUPPORT PAGE ====================
  function renderServicesPage(root) {
    const user = S.getCurrentUser();
    const unis = S.getUniversities();
    const schs = S.getScholarships();
    const params = new URLSearchParams(location.search);
    const preUni = params.get('university') || '';
    const preSch = params.get('scholarship') || '';

    const isStudent = user && user.role === 'student';
    const isAdvisor = user && user.role === 'advisor';
    if (isAdvisor) {
      location.replace('advisor-dashboard.html');
      return;
    }

    root.innerHTML = `
      <div>
        <h1>${L('Request University & Scholarship Guidance', 'တက္ကသိုလ်နှင့် ပညာသင်ဆု လမ်းညွှန်မှု တောင်းဆိုရန်')}</h1>
        <p>${L('Share your study goals to receive guidance from an advisor. This student-project prototype stores requests in this browser only; use sample details for the demonstration.',
               'သင့်ပညာရေးရည်မှန်းချက်များကို ဖြည့်သွင်းပြီး Advisor ထံမှ လမ်းညွှန်မှုရယူပါ။ ဤကျောင်းသား project prototype သည် တောင်းဆိုမှုများကို ဤ browser ထဲတွင်သာ သိမ်းဆည်းသောကြောင့် ပြသစမ်းသပ်ရာတွင် နမူနာအချက်အလက်များသာ အသုံးပြုပါ။')}</p>

        <div class="stats-grid" style="margin:24px 0 32px;">
          <div class="step-card">
            <div class="step-num">1</div>
            <h3>${L('University Admission', 'တက္ကသိုလ် ဝင်ခွင့်လျှောက်ထားခြင်း')}</h3>
            <p style="font-size:0.86rem;margin:0;">${L('Shortlisting universities, checking entry rules, and admission timeline tracking.', 'တက္ကသိုလ် ရွေးချယ်ခြင်းနှင့် ဝင်ခွင့်စည်းကမ်းချက် စစ်ဆေးခြင်း။')}</p>
          </div>
          <div class="step-card">
            <div class="step-num">2</div>
            <h3>${L('Scholarship Search & Eligibility', 'ပညာသင်ဆုနှင့် အရည်အချင်း သတ်မှတ်ချက်များ')}</h3>
            <p style="font-size:0.86rem;margin:0;">${L('Compare funding opportunities and understand which requirements to verify.', 'ပညာသင်ဆုအခွင့်အလမ်းများကို နှိုင်းယှဉ်ပြီး စစ်ဆေးရန်လိုအပ်သော သတ်မှတ်ချက်များကို လေ့လာပါ။')}</p>
          </div>
          <div class="step-card">
            <div class="step-num">3</div>
            <h3>${L('Application Document Guidance', 'လျှောက်လွှာစာရွက်စာတမ်း လမ်းညွှန်မှု')}</h3>
            <p style="font-size:0.86rem;margin:0;">${L('Get guidance on statements, study plans, research proposals, and supporting documents.', 'ကိုယ်ရေးရည်ရွယ်ချက်၊ ပညာရေးအစီအစဉ်၊ သုတေသနအဆိုပြုချက်နှင့် အထောက်အထားစာရွက်စာတမ်းများအတွက် လမ်းညွှန်မှုရယူပါ။')}</p>
          </div>
          <div class="step-card">
            <div class="step-num">4</div>
            <h3>${L('Study Plan & Next Steps', 'ပညာရေးအစီအစဉ်နှင့် နောက်တစ်ဆင့်များ')}</h3>
            <p style="font-size:0.86rem;margin:0;">${L('Organize application milestones and identify official sources for the next steps.', 'လျှောက်လွှာအဆင့်များကို စီစဉ်ပြီး နောက်တစ်ဆင့်အတွက် တရားဝင်အချက်အလက်ရင်းမြစ်များကို ရှာဖွေပါ။')}</p>
          </div>
        </div>

        ${consumeFlashHtml()}

        ${!user ? `
          <div class="alert-box alert-warn" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <span>${L('Please sign in as a student to request study guidance.', 'ပညာရေးလမ်းညွှန်မှု တောင်းဆိုရန် ကျောင်းသားအကောင့်ဖြင့် ဝင်ပါ။')}</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="login.html?redirect=services.html" class="btn btn-primary btn-sm">${L('Login / Register', 'အကောင့်ဝင်ရန်')}</a>
              <button type="button" id="svc-demo-stu" class="btn btn-outline btn-sm">${L('Try Student Demo', 'Student နမူနာအကောင့်ဖြင့် စမ်းသုံးရန်')}</button>
            </div>
          </div>
        ` : !isStudent ? `
          <div class="alert-box alert-warn">
            ${L('Admin accounts manage the platform. Sign in as a student to request guidance.', 'Admin အကောင့်သည် platform စီမံခန့်ခွဲရန်ဖြစ်သည်။ လမ်းညွှန်မှုတောင်းဆိုရန် ကျောင်းသားအကောင့်ဖြင့် ဝင်ပါ။')}
          </div>
        ` : ''}

        ${isStudent ? renderApplicationSubmissionForm({
          mode: 'student',
          user,
          unis,
          schs,
          preUni,
          preSch,
          formId: 'service-app-form'
        }) : ''}
      </div>
    `;

    const demoBtn = document.getElementById('svc-demo-stu');
    if (demoBtn) {
      demoBtn.onclick = () => {
        S.loginAsDemo('student');
        U.renderApp();
      };
    }

    if (isStudent) {
      bindApplicationForm('service-app-form', 'student', user, () => {
        setFlash('success', L('Your guidance request has been sent! An Advisor will review and reply on your dashboard.',
              'လမ်းညွှန်မှု တောင်းဆိုချက်ကို ပေးပို့ပြီးပါပြီ။ Advisor က စစ်ဆေးပြီး သင့် Dashboard တွင် ပြန်ကြားပေးပါမည်။'));
        location.href = 'student-dashboard.html';
      });
    }
  }

  function renderApplicationSubmissionForm({ mode, user, unis, schs, preUni, preSch, formId }) {
    const students = mode === 'advisor' ? S.getStudents() : [];
    const prefill = mode === 'student' ? user : {};
    const advisors = mode === 'student' ? S.getAdvisors().filter(advisor => advisor.verified !== false) : [];
    const initialAdvisorRankings = rankAdvisors(advisors, prefill.targetCountry || 'Japan', prefill.targetMajor || '');
    const initialAdvisor = initialAdvisorRankings[0];
    const serviceTypes = mode === 'advisor'
      ? [
          'Advisor University Admission Submission',
          'Advisor Scholarship Nomination',
          'Joint University & Scholarship Package',
          'Advisor Consultation Proposal'
        ]
      : [
          'University & Scholarship Guidance',
          'University Program and Admission Information',
          'Scholarship Search & Eligibility Guidance',
          'Application Document and Study Plan Guidance'
        ];

    return `
      <form id="${formId}" class="form-panel">
        <h2 style="margin-bottom:6px;">
          ${mode === 'advisor'
            ? L('Advisor Application / Nomination Submission Form', 'Advisor မှ လျှောက်ထားပေးပို့ရန် ဖောင်')
            : L('Student Service Application Form', 'ကျောင်းသား ဝန်ဆောင်မှု လျှောက်ထားရန် ဖောင်')}
        </h2>
        <p style="margin-top:0;font-size:0.9rem;">
          ${L('All fields marked with * are required so our team can evaluate and process accurately.',
              '* ပြထားသော လိုအပ်သည့် အချက်အလက်များကို ပြည့်စုံစွာ ဖြည့်သွင်းပေးပါ။')}
        </p>

        <div class="form-grid">
          ${mode === 'advisor' ? `
            <div class="form-group full">
              <label>${L('Select Registered Student (Optional — auto-fills student details)', 'စာရင်းသွင်းထားသော ကျောင်းသားရွေးချယ်ရန် (အလိုအလျောက် ဖြည့်ပေးမည်)')}</label>
              <select name="selectedStudentId" id="${formId}-student-select">
                <option value="">${L('-- Enter student details manually --', '-- ကိုယ်တိုင် အချက်အလက် ဖြည့်မည် --')}</option>
                ${students.map(st => `<option value="${esc(st.id)}">${esc(st.name)} (${esc(st.email)} · GPA: ${esc(st.gpa || 'N/A')})</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <div class="form-group">
            <label>${L('Student Full Name *', 'ကျောင်းသား အမည် *')}</label>
            <input name="studentName" required value="${esc(prefill.name || '')}" placeholder="e.g. Aung Kyaw Min">
          </div>
          <div class="form-group">
            <label>${L('Student Email *', 'အီးမေးလ် *')}</label>
            <input name="studentEmail" type="email" required value="${esc(prefill.email || '')}" placeholder="student@example.com">
          </div>
          <div class="form-group">
            <label>${L('Phone / Contact Number *', 'ဖုန်းနံပါတ် *')}</label>
            <input name="studentPhone" required value="${esc(prefill.phone || '')}" placeholder="+95 9 ...">
          </div>
          <div class="form-group">
            <label>${L('Nationality *', 'နိုင်ငံသား *')}</label>
            <input name="nationality" required value="${esc(prefill.country || 'Myanmar')}" placeholder="Myanmar">
          </div>

          <div class="form-group">
            <label>${L('Current Education Level *', 'လက်ရှိ ပညာအရည်အချင်း *')}</label>
            <select name="currentEdu" required>
              ${['High School Graduate', 'Undergraduate Student', 'Bachelor Graduate', 'Master / PhD'].map(lvl =>
                `<option value="${lvl}" ${prefill.currentEdu === lvl ? 'selected' : ''}>${choiceText(lvl)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>${L('GPA / Academic Score *', 'GPA / ပျမ်းမျှအမှတ် *')}</label>
            <input name="gpa" required value="${esc(prefill.gpa || '')}" placeholder="e.g. 3.65 / 4.0 or 85%">
          </div>

          <div class="form-group">
            <label>${L('Language Proficiency *', 'ဘာသာစကား ကျွမ်းကျင်မှု *')}</label>
            <input name="languageProficiency" required value="${esc(prefill.language || '')}" placeholder="e.g. IELTS 6.5 / JLPT N2 / TOPIK 4">
          </div>
          <div class="form-group">
            <label>${L('Service / Application Type *', 'ဝန်ဆောင်မှု / လျှောက်လွှာ အမျိုးအစား *')}</label>
            <select name="serviceType" required>
              ${serviceTypes.map(st => `<option value="${esc(st)}">${esc(choiceText(st))}</option>`).join('')}
            </select>
          </div>

          <div class="form-group">
            <label>${L('Preferred Study Country *', 'တက်ရောက်လိုသည့် နိုင်ငံ *')}</label>
            <select name="targetCountry" required>
              ${['Japan', 'South Korea', 'Myanmar', 'Other'].map(c =>
                `<option value="${c}" ${prefill.targetCountry === c ? 'selected' : ''}>${choiceText(c)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>${L('Target Degree Level *', 'လျှောက်ထားလိုသည့် ဘွဲ့အဆင့် *')}</label>
            <select name="targetDegree" required>
              ${['Undergraduate', 'Graduate'].map(d =>
                `<option value="${d}" ${prefill.targetDegree === d ? 'selected' : ''}>${choiceText(d)}</option>`
              ).join('')}
            </select>
          </div>

          <div class="form-group">
            <label>${L('Target Field / Major *', 'အထူးပြု ဘာသာရပ် *')}</label>
            <input name="targetField" required value="${esc(prefill.targetMajor || '')}" placeholder="e.g. Computer Science, Business, Engineering">
          </div>
          ${mode === 'student' ? `
            <div class="form-group full advisor-assignment-field">
              <strong>${L('Advisor assignment', 'Advisor သတ်မှတ်ခြင်း')}</strong>
              <p style="margin:6px 0;">${L('Your request will be automatically assigned to a suitable advisor based on your study country, field, availability, and current workload.', 'သင့်တောင်းဆိုမှုကို နိုင်ငံ၊ ဘာသာရပ်၊ ရရှိနိုင်ချိန်နှင့် လက်ရှိတာဝန်များအလိုက် သင့်တော်သော Advisor ဆီ အလိုအလျောက်ပို့ပေးပါမည်။')}</p>
              <small class="advisor-assignment-hint">${initialAdvisor ? `${L('Current best match:', 'လက်ရှိသင့်တော်သူ:')} ${esc(initialAdvisor.advisor.name)} · ${esc(initialAdvisor.advisor.specialization || L('General advising', 'အထွေထွေအကြံပေး'))} · ${esc(initialAdvisor.advisor.availability || L('Availability not listed', 'ရရှိနိုင်ချိန် မဖော်ပြထားပါ'))}` : L('No advisor is available in the advisor list yet. The request will be visible to the admin for assignment.', 'Advisor စာရင်းမရှိသေးပါ။ Request ကို Admin က တာဝန်သတ်မှတ်နိုင်ရန် ပြသပါမည်။')}</small>
            </div>
          ` : ''}
          <div class="form-group">
            <label>${L('Preferred University', 'ဦးစားပေး တက္ကသိုလ်')}</label>
            <select name="preferredUniversityId">
              <option value="">${L('Open to Advisor Recommendation', 'Advisor ၏ အကြံပြုချက်အတိုင်း ရွေးချယ်မည်')}</option>
              ${unis.map(u => `<option value="${esc(u.id)}" ${preUni === u.id ? 'selected' : ''}>${esc(u.name)} (${esc(u.country)})</option>`).join('')}
            </select>
          </div>

          <div class="form-group full">
            <label>${L('Preferred Scholarship', 'လျှောက်ထားလိုသည့် ပညာသင်ဆု')}</label>
            <select name="preferredScholarshipId">
              <option value="">${L('Open to Advisor Recommendation', 'Advisor ၏ အကြံပြုချက်အတိုင်း ရွေးချယ်မည်')}</option>
              ${schs.map(s => `<option value="${esc(s.id)}" ${preSch === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.country)})</option>`).join('')}
            </select>
          </div>

          <div class="form-group full">
            <label>${L('Documents Ready / Verified', 'အဆင်သင့်ရှိပြီးသော စာရွက်စာတမ်းများ')}</label>
            <div class="checklist-box recommendation-list">
              ${docOptions().map(doc => `
                <label class="checklist-item">
                  <input type="checkbox" name="docs" value="${esc(doc)}">
                  <span>${esc(choiceText(doc))}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="form-group full">
            <label>${mode === 'advisor'
              ? L('Advisor Assessment & Submission Summary *', 'Advisor ၏ သုံးသပ်ချက်နှင့် လျှောက်ထားမှု အနှစ်ချုပ် *')
              : L('Personal Statement / Study Goals *', 'ကိုယ်ရေးရည်မှန်းချက်နှင့် ပညာသင်ကြားလိုသည့် အကြောင်းအရာ *')}</label>
            <textarea name="statement" rows="3" required placeholder="${L('Describe academic background, goals, and key needs...', 'ပညာရေးနောက်ခံနှင့် ရည်မှန်းချက်များကို ရေးသားပါ...')}"></textarea>
          </div>

          <div class="form-group full">
            <label>${mode === 'advisor'
              ? L('Required Documents / Next Steps for Student', 'ကျောင်းသားထံမှ ထပ်မံလိုအပ်သော စာရွက်စာတမ်း / ညွှန်ကြားချက်')
              : L('Additional Questions / Notes for Advisor', 'Advisor ထံ မေးမြန်းလိုသည့် အချက်များ')}</label>
            <textarea name="additionalNotes" rows="2" placeholder="${L('Optional notes...', 'ထပ်ဆောင်း မှတ်ချက်...') }"></textarea>
          </div>

          <div class="full">
            <button type="submit" class="btn btn-primary">
              ${mode === 'advisor'
                ? L('Submit Application Packet →', 'လျှောက်လွှာ ပေးပို့တင်သွင်းမည် →')
                : L('Submit Service Request →', 'ဝန်ဆောင်မှု လျှောက်လွှာ ပေးပို့မည် →')}
            </button>
          </div>
        </div>
      </form>
    `;
  }

  function bindApplicationForm(formId, mode, user, onSuccess) {
    const form = document.getElementById(formId);
    if (!form) return;

    const stuSelect = document.getElementById(`${formId}-student-select`);
    if (stuSelect) {
      stuSelect.onchange = () => {
        const st = S.getUserById(stuSelect.value);
        if (!st) return;
        form.elements.studentName.value = st.name || '';
        form.elements.studentEmail.value = st.email || '';
        form.elements.studentPhone.value = st.phone || '';
        form.elements.nationality.value = st.country || 'Myanmar';
        if (st.currentEdu) form.elements.currentEdu.value = st.currentEdu;
        form.elements.gpa.value = st.gpa || '';
        form.elements.languageProficiency.value = st.language || '';
        if (st.targetCountry) form.elements.targetCountry.value = st.targetCountry;
        if (st.targetDegree) form.elements.targetDegree.value = st.targetDegree;
        form.elements.targetField.value = st.targetMajor || '';
      };
    }

    form.onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(form);
      const unis = S.getUniversities();
      const schs = S.getScholarships();
      const uniId = fd.get('preferredUniversityId') || '';
      const schId = fd.get('preferredScholarshipId') || '';
      const uniObj = unis.find(u => u.id === uniId);
      const schObj = schs.find(s => s.id === schId);
      const docs = fd.getAll('docs');
      const selectedStudentId = fd.get('selectedStudentId') || '';
      const advisorOptions = mode === 'student' ? S.getAdvisors().filter(advisor => advisor.verified !== false) : [];
      const rankedAdvisors = mode === 'student' ? rankAdvisors(advisorOptions, String(fd.get('targetCountry') || ''), String(fd.get('targetField') || '')) : [];
      const assignedAdvisor = mode === 'student' ? rankedAdvisors[0]?.advisor : null;

      const studentId = mode === 'student'
        ? user.id
        : (selectedStudentId || (S.getStudents().find(s => s.email.toLowerCase() === String(fd.get('studentEmail')).toLowerCase())?.id || ''));

      const payload = {
        submittedByRole: mode,
        submittedById: user.id,
        studentId,
        studentName: String(fd.get('studentName') || '').trim(),
        studentEmail: String(fd.get('studentEmail') || '').trim(),
        studentPhone: String(fd.get('studentPhone') || '').trim(),
        nationality: String(fd.get('nationality') || '').trim(),
        currentEdu: String(fd.get('currentEdu') || ''),
        gpa: String(fd.get('gpa') || '').trim(),
        languageProficiency: String(fd.get('languageProficiency') || '').trim(),
        serviceType: String(fd.get('serviceType') || ''),
        targetCountry: String(fd.get('targetCountry') || ''),
        targetDegree: String(fd.get('targetDegree') || ''),
        targetField: String(fd.get('targetField') || '').trim(),
        assignedAdvisorId: assignedAdvisor?.id || '',
        assignedAdvisorName: assignedAdvisor?.name || '',
        assignedAdvisorEmail: assignedAdvisor?.email || '',
        advisorAssignmentMode: mode === 'student' ? 'auto' : '',
        assignedAdvisorAvailability: assignedAdvisor?.availability || '',
        preferredUniversityId: uniId,
        preferredUniversityName: uniObj ? uniObj.name : L('Open to Recommendation', 'အကြံပြုချက်အတိုင်း'),
        preferredScholarshipId: schId,
        preferredScholarshipName: schObj ? schObj.name : L('Open to Recommendation', 'အကြံပြုချက်အတိုင်း'),
        documentsReady: docs,
        statement: String(fd.get('statement') || '').trim(),
        additionalNotes: String(fd.get('additionalNotes') || '').trim(),
        status: mode === 'advisor' ? 'Submitted' : 'Pending',
        advisorResponse: mode === 'advisor'
          ? {
              advisorId: user.id,
              advisorName: user.name,
              advisorEmail: user.email,
              recommendedUniversities: uniId ? [uniId] : [],
              recommendedScholarships: schId ? [schId] : [],
              requiredDocuments: String(fd.get('additionalNotes') || '')
                .split(/[\n,]/)
                .map(x => x.trim())
                .filter(Boolean),
              message: String(fd.get('statement') || '').trim(),
              nextSteps: L('Application submitted by Advisor. Check required documents and follow up if needed.',
                           'Advisor မှ လျှောက်လွှာတင်သွင်းပြီးပါပြီ။ လိုအပ်သော စာရွက်စာတမ်းများကို စစ်ဆေးပါ။'),
              repliedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
            }
          : null
      };

      if (mode === 'student') {
        S.updateUser(user.id, {
          phone: payload.studentPhone,
          country: payload.nationality,
          currentEdu: payload.currentEdu,
          gpa: payload.gpa,
          language: payload.languageProficiency,
          targetCountry: payload.targetCountry,
          targetDegree: payload.targetDegree,
          targetMajor: payload.targetField
        });
      }

      S.createApplication(payload);
      onSuccess();
    };
  }

  // ==================== 4. STUDENT DASHBOARD ====================
  function renderStudentDashboard(root) {
    const user = S.getCurrentUser();
    // Strict role routing: advisors/admins never see the student dashboard
    if (user && user.role !== 'student') {
      location.replace(S.dashboardHrefFor(user.role));
      return;
    }
    if (!user) {
      root.innerHTML = renderAccessGuard('student');
      bindGuardDemo('student');
      return;
    }

    const apps = S.getApplications().filter(
      a => a.studentId === user.id || a.studentEmail.toLowerCase() === user.email.toLowerCase()
    );
    const repliedCount = apps.filter(a => a.advisorResponse).length;
    const actionCount = apps.filter(a => a.status === 'Action Required' || (a.advisorResponse && (a.advisorResponse.requiredDocuments || []).length)).length;
    const favs = (() => {
      try { return JSON.parse(localStorage.getItem('unifind-favorites')) || []; } catch { return []; }
    })();

    const unis = S.getUniversities();
    const schs = S.getScholarships();

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <div>
          <span class="role-badge role-student">${L('Student Dashboard', 'ကျောင်းသား Dashboard')}</span>
          <h1 style="margin:6px 0 4px;">${L('Hello,', 'မင်္ဂလာပါ')} ${esc(user.name)}</h1>
          <p style="margin:0;">${esc(user.email)} · ${esc(user.currentEdu || 'Student')} · GPA: <strong>${esc(user.gpa || 'N/A')}</strong></p>
        </div>
        <div style="display:flex;gap:9px;flex-wrap:wrap;">
          <a href="services.html" class="btn btn-primary">${L('+ Request Study Guidance', '+ ပညာရေးလမ်းညွှန်မှု တောင်းဆိုရန်')}</a>
          <button type="button" class="btn btn-outline" data-student-logout>${L('Logout', 'ထွက်ရန်')}</button>
        </div>
      </div>

      ${consumeFlashHtml()}

      <div class="stats-grid" style="margin-bottom:24px;">
        <div class="stat-card"><strong>${apps.length}</strong><span>${L('My Applications', 'တင်ထားသော လျှောက်လွှာများ')}</span></div>
        <div class="stat-card"><strong>${repliedCount}</strong><span>${L('Advisor Replies', 'Advisor ပြန်ကြားချက်များ')}</span></div>
        <div class="stat-card"><strong>${actionCount}</strong><span>${L('Pending Checklist Items', 'ဖြည့်စွက်ရန် လိုအပ်ချက်များ')}</span></div>
        <div class="stat-card"><strong>${favs.length}</strong><span>${L('Saved Favorites', 'သိမ်းဆည်းထားသည်များ')}</span></div>
      </div>

      <div class="dash-tabs">
        <button type="button" class="dash-tab ${state.studentTab === 'applications' ? 'active' : ''}" data-stab="applications">
          ${L('Applications & Advisor Feedback', 'လျှောက်လွှာများနှင့် Advisor ပြန်ကြားချက်')} (${apps.length})
        </button>
        <button type="button" class="dash-tab ${state.studentTab === 'profile' ? 'active' : ''}" data-stab="profile">
          ${L('My Profile & Required Info', 'ကိုယ်ရေးနှင့် ပညာရေးအချက်အလက်')}
        </button>
        <button type="button" class="dash-tab ${state.studentTab === 'favorites' ? 'active' : ''}" data-stab="favorites">
          ${L('Saved Favorites', 'သိမ်းဆည်းထားသည်များ')} (${favs.length})
        </button>
      </div>

      <div id="student-tab-content"></div>
    `;

    root.querySelectorAll('[data-stab]').forEach(b => {
      b.onclick = () => {
        state.studentTab = b.dataset.stab;
        renderStudentDashboard(root);
      };
    });
    const logoutButton = root.querySelector('[data-student-logout]');
    if (logoutButton) logoutButton.onclick = () => { S.logout(); location.href = 'index.html'; };

    const content = document.getElementById('student-tab-content');

    if (state.studentTab === 'applications') {
      if (!apps.length) {
        content.innerHTML = `
          <div class="form-panel" style="text-align:center;">
            <h3>${L('No Applications Yet', 'လျှောက်ထားမှု မရှိသေးပါ')}</h3>
            <p>${L('Submit a service application to get matched with suitable universities and scholarships by our advisors.',
                   'ဝန်ဆောင်မှု လျှောက်လွှာတင်ပြီး Advisor ထံမှ သင့်တော်သော တက္ကသိုလ်နှင့် ပညာသင်ဆု အကြံပြုချက်များ ရယူပါ။')}</p>
            <a href="services.html" class="btn btn-primary">${L('Request Study Guidance →', 'ပညာရေးလမ်းညွှန်မှု တောင်းဆိုရန် →')}</a>
          </div>
        `;
        return;
      }

      content.innerHTML = apps.map(app => {
        const rep = app.advisorResponse;
        const recUnis = rep ? (rep.recommendedUniversities || []).map(id => unis.find(u => u.id === id)).filter(Boolean) : [];
        const recSchs = rep ? (rep.recommendedScholarships || []).map(id => schs.find(s => s.id === id)).filter(Boolean) : [];
        const reqDocs = rep ? (rep.requiredDocuments || []) : [];

        return `
          <article class="form-panel" style="margin-bottom:20px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div>
                <small style="color:var(--primary);font-weight:700;">
                  ${esc(app.id.toUpperCase())} · ${esc(app.serviceType)}
                  ${app.submittedByRole === 'advisor' ? ` · <span class="role-badge role-advisor">${L('Submitted by Advisor', 'Advisor မှ တင်သွင်းသည်')}</span>` : ''}
                </small>
                <h3 style="margin:4px 0;">${esc(app.targetCountry)} · ${esc(app.targetDegree)} — ${esc(app.targetField)}</h3>
                <small style="color:var(--muted);">${L('Submitted:', 'တင်သွင်းရက်:')} ${esc(app.createdAt)} · ${L('Preferred:', 'ရွေးချယ်မှု:')} ${esc(app.preferredUniversityName)} / ${esc(app.preferredScholarshipName)}</small>
              </div>
              <span class="status-pill ${statusClass(app.status)}">${esc(statusLabel(app.status))}</span>
            </div>

            <div style="background:#eef6ff;border:1px solid #d9e8ff;padding:10px 14px;border-radius:10px;margin:12px 0;font-size:0.9rem;">
              <strong>${L('Assigned Advisor:', 'တာဝန်ယူမည့် Advisor:')}</strong>
              ${app.assignedAdvisorName ? `${esc(app.assignedAdvisorName)}${app.assignedAdvisorAvailability ? ` · ${esc(app.assignedAdvisorAvailability)}` : ''}` : L('Awaiting advisor assignment', 'Advisor သတ်မှတ်ရန် စောင့်ဆိုင်းနေသည်')}
              ${app.advisorAssignmentMode === 'auto' && app.assignedAdvisorName ? `<small style="display:block;margin-top:3px;color:var(--muted);">${L('Automatically matched to your study country, field, availability, and current workload.', 'သင့်နိုင်ငံ၊ ဘာသာရပ်၊ ရရှိနိုင်ချိန်နှင့် လက်ရှိတာဝန်အလိုက် အလိုအလျောက်ရွေးချယ်ထားသည်။')}</small>` : ''}
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;background:var(--surface-alt);padding:12px 14px;border-radius:12px;margin:14px 0;font-size:0.86rem;">
              <div><strong>${L('Education:', 'ပညာရေး:')}</strong> ${esc(app.currentEdu)}</div>
              <div><strong>${L('GPA:', 'GPA:')}</strong> ${esc(app.gpa)}</div>
              <div><strong>${L('Language:', 'ဘာသာစကား:')}</strong> ${esc(app.languageProficiency)}</div>
              <div><strong>${L('Ready Docs:', 'အဆင်သင့်စာရွက်စာတမ်း:')}</strong> ${esc((app.documentsReady || []).join(', ') || 'None')}</div>
            </div>

            <p style="font-size:0.9rem;margin:0 0 10px;"><strong>${L('Your Statement:', 'သင်၏ ရည်မှန်းချက်:')}</strong> ${esc(app.statement)}</p>

            ${rep ? `
              <div class="reply-card">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                  <strong style="color:#065f46;">✓ ${L('Advisor Response from', 'Advisor ပြန်ကြားချက် —')} ${esc(rep.advisorName)}</strong>
                  <small style="color:#047857;">${esc(rep.repliedAt)}</small>
                </div>
                <p style="color:#064e3b;margin:0 0 12px;">${esc(rep.message)}</p>

                ${recUnis.length ? `
                  <div style="margin-bottom:10px;">
                    <strong style="font-size:0.85rem;color:#065f46;">${L('Suitable Universities Recommended:', 'သင့်တော်သည့် အကြံပြု တက္ကသိုလ်များ:')}</strong>
                    <div class="chip-list">
                      ${recUnis.map(u => `<a class="chip" href="details.html?type=university&id=${esc(u.id)}">🎓 ${esc(u.name)} (${esc(u.country)})</a>`).join('')}
                    </div>
                  </div>
                ` : ''}

                ${recSchs.length ? `
                  <div style="margin-bottom:10px;">
                    <strong style="font-size:0.85rem;color:#065f46;">${L('Suitable Scholarships Recommended:', 'သင့်တော်သည့် အကြံပြု ပညာသင်ဆုများ:')}</strong>
                    <div class="chip-list">
                      ${recSchs.map(s => `<a class="chip" href="details.html?type=scholarship&id=${esc(s.id)}">🏅 ${esc(s.name)}</a>`).join('')}
                    </div>
                  </div>
                ` : ''}

                ${reqDocs.length ? `
                  <div style="margin-bottom:10px;">
                    <strong style="font-size:0.85rem;color:#92400e;">${L('Required Documents / Information to Provide:', 'ထပ်မံ ဖြည့်စွက်ပေးရန် လိုအပ်ချက်များ:')}</strong>
                    <ul style="margin:6px 0 0;padding-left:20px;color:#78350f;font-size:0.88rem;">
                      ${reqDocs.map(d => `<li>${esc(d)}</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}

                ${rep.nextSteps ? `
                  <div style="background:#fff;padding:10px 12px;border-radius:10px;font-size:0.86rem;color:var(--ink);border:1px solid #bbf7d0;">
                    <strong>${L('Next Steps:', 'နောက်တစ်ဆင့် လုပ်ဆောင်ရန်:')}</strong> ${esc(rep.nextSteps)}
                  </div>
                ` : ''}
              </div>
            ` : `
              <div class="alert-box alert-info" style="margin:12px 0 0;">
                ${L('Waiting for Advisor review. Once reviewed, recommended universities, scholarships, and required items will appear here.',
                    'Advisor မှ စစ်ဆေးနေဆဲ ဖြစ်ပါသည်။ စစ်ဆေးပြီးပါက သင့်တော်သည့် တက္ကသိုလ်/ပညာသင်ဆုနှင့် လိုအပ်ချက်များ ဤနေရာတွင် ပေါ်လာပါမည်။')}
              </div>
            `}

            <form class="stu-followup-form" data-app-id="${esc(app.id)}" style="margin-top:16px;padding-top:16px;border-top:1px solid var(--line);">
              <strong style="display:block;font-size:0.88rem;margin-bottom:8px;">
                ${L('Submit Missing Information / Update Documents / Reply to Advisor', 'လိုအပ်သော အချက်အလက်များ ထပ်မံဖြည့်သွင်းရန် / Advisor ထံ ပြန်ကြားရန်')}
              </strong>
              ${app.studentFollowUp ? `<p style="font-size:0.84rem;background:var(--surface-alt);padding:8px 12px;border-radius:10px;"><strong>${L('Latest Student Note:', 'နောက်ဆုံး ဖြည့်သွင်းချက်:')}</strong> ${esc(app.studentFollowUp)}</p>` : ''}
              <div class="form-grid" style="margin-top:8px;">
                <div class="form-group">
                  <label>${L('Updated GPA / Score (Optional)', 'GPA / အမှတ် ပြင်ဆင်ရန်')}</label>
                  <input name="gpa" value="${esc(app.gpa)}">
                </div>
                <div class="form-group">
                  <label>${L('Updated Language Score (Optional)', 'ဘာသာစကားရမှတ် ပြင်ဆင်ရန်')}</label>
                  <input name="languageProficiency" value="${esc(app.languageProficiency)}">
                </div>
                <div class="form-group full">
                  <label>${L('Update Documents Ready Checklist', 'အဆင်သင့်ဖြစ်ပြီးသော စာရွက်စာတမ်းများ အမှန်ခြစ်ပါ')}</label>
                  <div class="checklist-box" style="max-height:140px;">
                    ${docOptions().map(doc => `
                      <label class="checklist-item">
                        <input type="checkbox" name="docs" value="${esc(doc)}" ${(app.documentsReady || []).includes(doc) ? 'checked' : ''}>
                        <span>${esc(doc)}</span>
                      </label>
                    `).join('')}
                  </div>
                </div>
                <div class="form-group full">
                  <label>${L('Additional Details / Follow-up Note to Advisor', 'လိုအပ်သော အချက်အလက်များ / Advisor ထံ မှတ်ချက်')}</label>
                  <textarea name="studentFollowUp" rows="2" placeholder="${L('e.g. Uploaded Research Proposal draft, IELTS 7.0 certificate ready...', 'ဥပမာ - Research Proposal ပြင်ဆင်ပြီးပါပြီ...')}">${esc(app.studentFollowUp || '')}</textarea>
                </div>
                <div class="full">
                  <button type="submit" class="btn btn-primary btn-sm">${L('Save & Send Update to Advisor', 'အချက်အလက် သိမ်းဆည်းပေးပို့မည်')}</button>
                </div>
              </div>
            </form>
          </article>
        `;
      }).join('');

      content.querySelectorAll('.stu-followup-form').forEach(f => {
        f.onsubmit = e => {
          e.preventDefault();
          const fd = new FormData(f);
          const id = f.dataset.appId;
          S.updateApplication(id, {
            gpa: String(fd.get('gpa') || '').trim(),
            languageProficiency: String(fd.get('languageProficiency') || '').trim(),
            documentsReady: fd.getAll('docs'),
            studentFollowUp: String(fd.get('studentFollowUp') || '').trim()
          });
          setFlash('success', L('Updated information sent to your Advisor!', 'ဖြည့်စွက်ချက်များကို Advisor ထံ ပေးပို့ပြီးပါပြီ။'));
          renderStudentDashboard(root);
        };
      });
    } else if (state.studentTab === 'profile') {
      const studentProfileRows = [
        [L('Full Name', 'အမည်အပြည့်အစုံ'), user.name],
        [L('Email', 'အီးမေးလ်'), user.email],
        [L('Phone', 'ဖုန်းနံပါတ်'), user.phone],
        [L('Nationality / Country', 'နိုင်ငံသား / နိုင်ငံ'), user.country],
        [L('Current Education', 'လက်ရှိပညာအရည်အချင်း'), choiceText(user.currentEdu)],
        [L('GPA / Academic Score', 'GPA / ပညာရေးအမှတ်'), user.gpa],
        [L('Language Proficiency', 'ဘာသာစကားအရည်အချင်း'), user.language],
        [L('Target Study Country', 'ပညာသင်လိုသည့်နိုင်ငံ'), choiceText(user.targetCountry)],
        [L('Target Degree', 'ရည်မှန်းထားသောဘွဲ့အဆင့်'), choiceText(user.targetDegree)],
        [L('Target Major / Field', 'အထူးပြုဘာသာရပ်'), user.targetMajor],
        [L('Academic Bio / Goals', 'ပညာရေးရည်မှန်းချက်'), user.bio]
      ].filter(([, value]) => String(value || '').trim());
      content.innerHTML = `
        <section id="stu-profile-summary" class="form-panel profile-summary" style="max-width:820px;">
          <h3>${L('My Profile & Required Information', 'ကိုယ်ရေးနှင့် လိုအပ်သော အချက်အလက်များ')}</h3>
          <p>${L('Your saved information is shown here. Select Edit Profile to change it.', 'သိမ်းဆည်းထားသော အချက်အလက်များကို ဤနေရာတွင် ကြည့်နိုင်ပါသည်။ ပြင်ဆင်ရန် ပရိုဖိုင်ပြင်ဆင်ရန်ကို နှိပ်ပါ။')}</p>
          <div class="profile-summary-grid">${studentProfileRows.map(([label, value]) => `<div class="profile-summary-item"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`).join('')}</div>
          <button type="button" class="btn btn-primary" id="stu-profile-edit">${L('Edit Profile', 'ပရိုဖိုင်ပြင်ဆင်ရန်')}</button>
        </section>
        <form id="stu-profile-form" class="form-panel" style="max-width:820px;" hidden>
          <h3>${L('Academic & Personal Profile', 'ကိုယ်ရေးနှင့် ပညာရေး အချက်အလက်များ')}</h3>
          <fieldset id="stu-profile-fields" class="profile-fields" disabled><div class="form-grid">
            <div class="form-group">
              <label>${L('Full Name *', 'အမည် *')}</label>
              <input name="name" required value="${esc(user.name)}">
            </div>
            <div class="form-group">
              <label>${L('Email (read-only)', 'အီးမေးလ်')}</label>
              <input value="${esc(user.email)}" disabled>
            </div>
            <div class="form-group">
              <label>${L('Phone', 'ဖုန်းနံပါတ်')}</label>
              <input name="phone" value="${esc(user.phone || '')}">
            </div>
            <div class="form-group">
              <label>${L('Nationality / Country', 'နိုင်ငံ')}</label>
              <input name="country" value="${esc(user.country || 'Myanmar')}">
            </div>
            <div class="form-group">
              <label>${L('Current Education Level', 'လက်ရှိပညာအရည်အချင်း')}</label>
              <select name="currentEdu">
                <option value="" ${!user.currentEdu ? 'selected' : ''}>${L('Not provided', 'မဖြည့်ထားပါ')}</option>
                ${['High School Graduate', 'Undergraduate Student', 'Bachelor Graduate', 'Master / PhD'].map(lvl =>
                  `<option value="${lvl}" ${user.currentEdu === lvl ? 'selected' : ''}>${choiceText(lvl)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>${L('GPA / Academic Score', 'GPA / အမှတ်')}</label>
              <input name="gpa" value="${esc(user.gpa || '')}">
            </div>
            <div class="form-group">
              <label>${L('Language Proficiency', 'ဘာသာစကား ကျွမ်းကျင်မှု')}</label>
              <input name="language" value="${esc(user.language || '')}">
            </div>
            <div class="form-group">
              <label>${L('Target Study Country', 'သွားရောက်လိုသည့်နိုင်ငံ')}</label>
              <input name="targetCountry" value="${esc(user.targetCountry || '')}">
            </div>
            <div class="form-group">
              <label>${L('Target Degree', 'ဘွဲ့အဆင့်')}</label>
              <select name="targetDegree">
                <option value="" ${!user.targetDegree ? 'selected' : ''}>${L('Not provided', 'မဖြည့်ထားပါ')}</option>
                ${['Undergraduate', 'Graduate'].map(d =>
                  `<option value="${d}" ${user.targetDegree === d ? 'selected' : ''}>${choiceText(d)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>${L('Target Major / Field', 'အထူးပြုဘာသာရပ်')}</label>
              <input name="targetMajor" value="${esc(user.targetMajor || '')}">
            </div>
            <div class="form-group full">
              <label>${L('Academic Bio / Goals', 'ပညာရေး ရည်မှန်းချက်')}</label>
              <textarea name="bio" rows="3">${esc(user.bio || '')}</textarea>
            </div>
          </div></fieldset>
          <div class="profile-form-actions">
            <button type="submit" class="btn btn-primary" id="stu-profile-save" hidden>${L('Save Profile Changes', 'ပြင်ဆင်ချက်များ သိမ်းဆည်းမည်')}</button>
            <button type="button" class="btn btn-outline" id="stu-profile-cancel" hidden>${L('Cancel', 'မလုပ်တော့ပါ')}</button>
          </div>
        </form>
      `;
      const profileFields = document.getElementById('stu-profile-fields');
      document.getElementById('stu-profile-edit').onclick = () => {
        document.getElementById('stu-profile-summary').hidden = true;
        document.getElementById('stu-profile-form').hidden = false;
        document.getElementById('stu-profile-fields').disabled = false;
        document.getElementById('stu-profile-save').hidden = false;
        document.getElementById('stu-profile-cancel').hidden = false;
      };
      document.getElementById('stu-profile-cancel').onclick = () => renderStudentDashboard(root);
      document.getElementById('stu-profile-form').onsubmit = e => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        S.updateUser(user.id, fd);
        setFlash('success', L('Student profile saved!', 'ကျောင်းသား ကိုယ်ရေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ။'));
        U.renderApp();
      };
    } else {
      const favUnis = favs.filter(x => x.startsWith('university:')).map(x => unis.find(u => u.id === x.split(':')[1])).filter(Boolean);
      const favSchs = favs.filter(x => x.startsWith('scholarship:')).map(x => schs.find(s => s.id === x.split(':')[1])).filter(Boolean);
      content.innerHTML = `
        <div class="form-panel">
          <h3>${L('Saved Universities', 'သိမ်းဆည်းထားသော တက္ကသိုလ်များ')} (${favUnis.length})</h3>
          <div class="chip-list" style="margin-bottom:20px;">
            ${favUnis.length ? favUnis.map(u => `<a class="chip" href="details.html?type=university&id=${esc(u.id)}">🎓 ${esc(u.name)}</a>`).join('') : `<p>${L('No saved universities yet.', 'မရှိသေးပါ')}</p>`}
          </div>
          <h3>${L('Saved Scholarships', 'သိမ်းဆည်းထားသော ပညာသင်ဆုများ')} (${favSchs.length})</h3>
          <div class="chip-list">
            ${favSchs.length ? favSchs.map(s => `<a class="chip" href="details.html?type=scholarship&id=${esc(s.id)}">🏅 ${esc(s.name)}</a>`).join('') : `<p>${L('No saved scholarships yet.', 'မရှိသေးပါ')}</p>`}
          </div>
        </div>
      `;
    }
  }

  // ==================== 5. ADVISOR PORTAL ====================
  function renderAdvisorDashboard(root) {
    const user = S.getCurrentUser();
    // Strict role routing: students/admins never see the advisor dashboard
    if (user && user.role !== 'advisor') {
      location.replace(S.dashboardHrefFor(user.role));
      return;
    }
    if (!user) {
      root.innerHTML = renderAccessGuard('advisor');
      bindGuardDemo('advisor');
      return;
    }

    const apps = S.getApplications().filter(app => {
      if (app.assignedAdvisorId) return app.assignedAdvisorId === user.id;
      if (app.advisorResponse?.advisorId) return app.advisorResponse.advisorId === user.id;
      return app.submittedByRole === 'advisor' ? app.submittedById === user.id : false;
    });
    const pendingCount = apps.filter(a => a.status === 'Pending' || a.status === 'Under Review').length;
    const repliedCount = apps.filter(a => a.advisorResponse).length;
    const unis = S.getUniversities();
    const schs = S.getScholarships();

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <div>
          <span class="role-badge role-advisor">${L('Advisor Portal', 'Advisor Portal')}</span>
          <h1 style="margin:6px 0 4px;">${esc(user.name)}</h1>
          <p style="margin:0;">${esc(user.specialization || 'Education & Scholarship Advisor')} · ${esc(user.email)}</p>
        </div>
      </div>

      ${consumeFlashHtml()}

      <div class="stats-grid" style="margin-bottom:24px;">
        <div class="stat-card"><strong>${apps.length}</strong><span>${L('Total Cases', 'စုစုပေါင်း လျှောက်လွှာများ')}</span></div>
        <div class="stat-card"><strong>${pendingCount}</strong><span>${L('Needs Review', 'စစ်ဆေးရန် ကျန်ရှိမှု')}</span></div>
        <div class="stat-card"><strong>${repliedCount}</strong><span>${L('Replies Sent', 'အကြောင်းပြန်ပြီးမှု')}</span></div>
      </div>

      <div id="advisor-tab-content"></div>
    `;

    const tabBar = document.getElementById('advisor-header-tabs');
    if (tabBar) tabBar.innerHTML = `
      <nav class="dash-tabs advisor-tabs-in-header" aria-label="Advisor dashboard">
        <button type="button" class="dash-tab ${state.advisorTab === 'overview' ? 'active' : ''}" data-atab="overview">${L('Overview', 'အနှစ်ချုပ်')}</button>
        <button type="button" class="dash-tab ${state.advisorTab === 'cases' ? 'active' : ''}" data-atab="cases">${L('Assigned Requests & Student Details', 'တာဝန်ကျတောင်းဆိုမှုနှင့် ကျောင်းသားအချက်အလက်')} (${apps.length})</button>
        <button type="button" class="dash-tab ${state.advisorTab === 'submit' ? 'active' : ''}" data-atab="submit">${L('Application / Nomination', 'လျှောက်လွှာ / အမည်စာရင်းတင်သွင်းရန်')}</button>
        <button type="button" class="dash-tab ${state.advisorTab === 'history' ? 'active' : ''}" data-atab="history">${L('History', 'မှတ်တမ်း')}</button>
        <button type="button" class="dash-tab ${state.advisorTab === 'profile' ? 'active' : ''}" data-atab="profile">${L('My Profile', 'ကျွန်ုပ်၏ ပရိုဖိုင်')}</button>
      </nav>`;
    (tabBar || root).querySelectorAll('[data-atab]').forEach(b => {
      b.onclick = () => {
        state.advisorTab = b.dataset.atab;
        renderAdvisorDashboard(root);
      };
    });

    const content = document.getElementById('advisor-tab-content');

    if (state.advisorTab === 'overview') {
      const recent = [...apps].sort((a,b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).slice(0,5);
      content.innerHTML = `<div class="card-grid">
        <article class="form-panel"><h3>${L('Needs review', 'စစ်ဆေးရန်')}</h3><p>${pendingCount} ${L('requests need attention.', 'ခု စစ်ဆေးရန်ကျန်ပါသည်။')}</p><button type="button" class="btn btn-primary" data-go-tab="cases">${L('View assigned requests', 'တာဝန်ကျတောင်းဆိုမှုများကြည့်ရန်')}</button></article>
        <article class="form-panel"><h3>${L('Replies sent', 'ပြန်ကြားပြီး')}</h3><p>${repliedCount} ${L('requests have an advisor reply.', 'ခုကို Advisor က ပြန်ကြားထားပါသည်။')}</p></article>
        <article class="form-panel"><h3>${L('Submit on behalf of a student', 'ကျောင်းသားကိုယ်စား တင်သွင်းရန်')}</h3><p>${L('Prepare an application or scholarship nomination packet for a registered student.', 'စာရင်းသွင်းထားသော ကျောင်းသားအတွက် လျှောက်လွှာ သို့မဟုတ် ပညာသင်ဆုအမည်စာရင်း ပြင်ဆင်တင်သွင်းပါ။')}</p><button type="button" class="btn btn-primary" data-go-tab="submit">${L('Open submission form', 'တင်သွင်းဖောင်ဖွင့်ရန်')}</button></article>
        </div><h3 style="margin-top:24px;">${L('Recent assigned requests', 'လတ်တလော တာဝန်ကျတောင်းဆိုမှုများ')}</h3>${recent.length ? recent.map(a=>`<article class="form-panel" style="margin:10px 0;"><strong>${esc(a.studentName)}</strong> · ${esc(a.targetCountry)} · ${esc(a.targetField)} <span class="status-pill ${statusClass(a.status)}">${esc(statusLabel(a.status))}</span></article>`).join('') : `<div class="form-panel">${L('No requests assigned yet.', 'တာဝန်ကျတောင်းဆိုမှု မရှိသေးပါ။')}</div>`}`;
      content.querySelectorAll('[data-go-tab]').forEach(b=>b.onclick=()=>{state.advisorTab=b.dataset.goTab;renderAdvisorDashboard(root);});
    } else if (state.advisorTab === 'history') {
      const history = [...apps].filter(a=>a.advisorResponse || a.submittedByRole === 'advisor').sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
      content.innerHTML = `<div class="form-panel"><h3>${L('Application and reply history', 'Лавлагаа болон хариуны түүх')}</h3>${history.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>${L('Student','Оюутан')}</th><th>${L('Request','Хүсэлт')}</th><th>${L('Status','Төлөв')}</th><th>${L('Date','Огноо')}</th></tr></thead><tbody>${history.map(a=>`<tr><td>${esc(a.studentName)}</td><td>${esc(a.serviceType||a.targetField)}</td><td>${esc(statusLabel(a.status))}</td><td>${esc(a.createdAt||'')}</td></tr>`).join('')}</tbody></table></div>`:`<p>${L('No activity history yet.', 'Одоогоор түүх алга байна.')}</p>`}</div>`;
    } else if (state.advisorTab === 'cases') {
      const filtered = apps.filter(a => {
        const matchStatus = !state.advisorStatusFilter || a.status === state.advisorStatusFilter;
        const q = state.advisorSearch.trim().toLowerCase();
        const matchQ = !q || `${a.studentName} ${a.studentEmail} ${a.targetCountry} ${a.targetField}`.toLowerCase().includes(q);
        return matchStatus && matchQ;
      });

      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:20px;">
          <div class="form-grid">
            <div class="form-group">
              <label>${L('Search Student / Country / Field', 'ကျောင်းသား / နိုင်ငံ / ဘာသာရပ် ရှာရန်')}</label>
              <input id="adv-search" value="${esc(state.advisorSearch)}" placeholder="e.g. Aung Kyaw Min, Japan, Engineering...">
            </div>
            <div class="form-group">
              <label>${L('Filter by Status', 'အခြေအနေဖြင့် စစ်ထုတ်ရန်')}</label>
              <select id="adv-status-filter">
                <option value="">${L('All Statuses', 'အခြေအနေအားလုံး')}</option>
                ${['Pending', 'Under Review', 'Action Required', 'Recommended', 'Submitted', 'Approved'].map(st =>
                  `<option value="${st}" ${state.advisorStatusFilter === st ? 'selected' : ''}>${esc(statusLabel(st))}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>

        ${filtered.length ? filtered.map(app => `
          <article class="form-panel" style="margin-bottom:18px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div>
                <small style="color:var(--primary);font-weight:700;">
                  ${esc(app.id.toUpperCase())} · ${esc(app.serviceType)} · ${esc(app.createdAt)}
                </small>
                <h3 style="margin:4px 0;">${esc(app.studentName)} <small style="font-weight:500;color:var(--muted);">(${esc(app.studentEmail)} · ${esc(app.studentPhone)})</small></h3>
                <p style="margin:0;font-size:0.88rem;">
                  <strong>${esc(app.targetCountry)}</strong> · ${esc(app.targetDegree)} · ${esc(app.targetField)}
                </p>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <span class="status-pill ${statusClass(app.status)}">${esc(statusLabel(app.status))}</span>
                <button type="button" class="btn btn-primary btn-sm adv-reply-btn" data-app-id="${esc(app.id)}">
                  ${app.advisorResponse ? L('Update Reply / Recommendations', 'ပြန်ကြားချက် ပြင်ဆင်မည်') : L('Review & Reply to Student →', 'စစ်ဆေးပြီး အကြောင်းပြန်မည် →')}
                </button>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;background:var(--surface-alt);padding:12px 14px;border-radius:12px;margin:12px 0;font-size:0.85rem;">
              <div><strong>${L('Education:', 'ပညာရေး:')}</strong> ${esc(app.currentEdu)}</div>
              <div><strong>${L('GPA:', 'GPA:')}</strong> ${esc(app.gpa)}</div>
              <div><strong>${L('Language:', 'ဘာသာစကား:')}</strong> ${esc(app.languageProficiency)}</div>
              <div><strong>${L('Preferred Uni:', 'တက္ကသိုလ်:')}</strong> ${esc(app.preferredUniversityName)}</div>
              <div><strong>${L('Preferred Sch:', 'ပညာသင်ဆု:')}</strong> ${esc(app.preferredScholarshipName)}</div>
              <div><strong>${L('Docs Ready:', 'အဆင်သင့်စာရွက်:')}</strong> ${esc((app.documentsReady || []).join(', ') || 'None')}</div>
            </div>

            <p style="font-size:0.88rem;margin:0 0 6px;"><strong>${L('Statement:', 'ရည်မှန်းချက်:')}</strong> ${esc(app.statement)}</p>
            ${app.additionalNotes ? `<p style="font-size:0.86rem;margin:0 0 6px;"><strong>${L('Notes:', 'မှတ်ချက်:')}</strong> ${esc(app.additionalNotes)}</p>` : ''}
            ${app.studentFollowUp ? `<p style="font-size:0.86rem;background:#eff6ff;color:#1e40af;padding:10px 12px;border-radius:10px;margin:8px 0 0;"><strong>${L('Student Follow-up Info:', 'ကျောင်းသားထံမှ ထပ်မံပေးပို့ချက်:')}</strong> ${esc(app.studentFollowUp)}</p>` : ''}

            ${app.advisorResponse ? `
              <div class="reply-card">
                <strong style="color:#065f46;font-size:0.88rem;">✓ ${L('Replied by', 'ပြန်ကြားသူ')} ${esc(app.advisorResponse.advisorName)} (${esc(app.advisorResponse.repliedAt)})</strong>
                <p style="margin:6px 0;font-size:0.88rem;color:#064e3b;">${esc(app.advisorResponse.message)}</p>
                <div style="font-size:0.82rem;color:#047857;">
                  <strong>${L('Recommended Unis:', 'အကြံပြု တက္ကသိုလ်:')}</strong> ${(app.advisorResponse.recommendedUniversities || []).map(id => esc(unis.find(u => u.id === id)?.name || id)).join(', ') || '-'}
                  <br>
                  <strong>${L('Recommended Scholarships:', 'အကြံပြု ပညာသင်ဆု:')}</strong> ${(app.advisorResponse.recommendedScholarships || []).map(id => esc(schs.find(s => s.id === id)?.name || id)).join(', ') || '-'}
                  <br>
                  <strong>${L('Required Docs:', 'လိုအပ်ချက်များ:')}</strong> ${(app.advisorResponse.requiredDocuments || []).map(esc).join(' · ') || '-'}
                </div>
              </div>
            ` : ''}
          </article>
        `).join('') : `<div class="form-panel"><p>${L('No matching applications found.', 'ကိုက်ညီသော လျှောက်လွှာ မတွေ့ပါ။')}</p></div>`}
      `;

      document.getElementById('adv-search').oninput = e => {
        const pos = e.target.selectionStart;
        state.advisorSearch = e.target.value;
        renderAdvisorDashboard(root);
        refocusInput('adv-search', pos);
      };
      document.getElementById('adv-status-filter').onchange = e => {
        state.advisorStatusFilter = e.target.value;
        renderAdvisorDashboard(root);
      };

      content.querySelectorAll('.adv-reply-btn').forEach(btn => {
        btn.onclick = () => openAdvisorReplyModal(btn.dataset.appId, user, root);
      });
    } else if (state.advisorTab === 'submit') {
      content.innerHTML = renderApplicationSubmissionForm({
        mode: 'advisor',
        user,
        unis,
        schs,
        preUni: '',
        preSch: '',
        formId: 'advisor-submit-form'
      });
      bindApplicationForm('advisor-submit-form', 'advisor', user, () => {
        setFlash('success', L('Advisor application packet submitted and visible in Student & Admin dashboards!',
                              'Advisor မှ လျှောက်လွှာအချက်အလက်များ အောင်မြင်စွာ ပေးပို့တင်သွင်းပြီးပါပြီ။'));
        state.advisorTab = 'cases';
        renderAdvisorDashboard(root);
      });
    } else {
      const advisorProfileRows = [
        [L('Full Name', 'အမည်အပြည့်အစုံ'), user.name],
        [L('Email', 'အီးမေးလ်'), user.email],
        [L('Phone', 'ဖုန်းနံပါတ်'), user.phone],
        [L('Specialization', 'အထူးပြုနယ်ပယ်'), user.specialization],
        [L('Experience', 'အတွေ့အကြုံ'), user.experience],
        [L('Languages', 'တတ်ကျွမ်းသည့် ဘာသာစကားများ'), user.languages],
        [L('Availability', 'ရရှိနိုင်ချိန်'), user.availability],
        [L('Bio', 'မိတ်ဆက်စာ'), user.bio]
      ].filter(([, value]) => String(value || '').trim());
      content.innerHTML = `
        <section id="adv-profile-summary" class="form-panel profile-summary" style="max-width:820px;">
          <h3>${L('My Advisor Profile', 'ကျွန်ုပ်၏ Advisor ပရိုဖိုင်')}</h3>
          <p>${L('Your saved profile details are shown here. Select Edit Profile when you need to update them.', 'သိမ်းဆည်းထားသော ပရိုဖိုင်အချက်အလက်များကို ဤနေရာတွင် ကြည့်နိုင်ပါသည်။ ပြင်ဆင်ရန် ပရိုဖိုင်ပြင်ဆင်ရန်ကို နှိပ်ပါ။')}</p>
          <div class="profile-summary-grid">${advisorProfileRows.map(([label, value]) => `<div class="profile-summary-item"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`).join('')}</div>
          <button type="button" class="btn btn-primary" id="adv-profile-edit">${L('Edit Profile', 'ပရိုဖိုင်ပြင်ဆင်ရန်')}</button>
        </section>
        <form id="adv-profile-form" class="form-panel" style="max-width:820px;" hidden>
          <h3>${L('Advisor Profile & Credentials', 'Advisor ကိုယ်ရေးနှင့် အထူးပြုအချက်အလက်')}</h3>
          <fieldset id="adv-profile-fields" class="profile-fields" disabled><div class="form-grid">
            <div class="form-group">
              <label>${L('Full Name *', 'အမည် *')}</label>
              <input name="name" required value="${esc(user.name)}">
            </div>
            <div class="form-group">
              <label>${L('Email (read-only)', 'အီးမေးလ်')}</label>
              <input value="${esc(user.email)}" disabled>
            </div>
            <div class="form-group">
              <label>${L('Phone', 'ဖုန်းနံပါတ်')}</label>
              <input name="phone" value="${esc(user.phone || '')}">
            </div>
            <div class="form-group">
              <label>${L('Specialization *', 'အထူးပြုနယ်ပယ် *')}</label>
              <input name="specialization" required value="${esc(user.specialization || '')}">
            </div>
            <div class="form-group">
              <label>${L('Experience', 'အတွေ့အကြုံ')}</label>
              <input name="experience" value="${esc(user.experience || '')}">
            </div>
            <div class="form-group">
              <label>${L('Languages', 'တတ်ကျွမ်းသည့် ဘာသာစကားများ')}</label>
              <input name="languages" value="${esc(user.languages || '')}">
            </div>
            <div class="form-group full">
              <label>${L('Consultation Availability', 'ဆွေးနွေးနိုင်သည့် အချိန်')}</label>
              <input name="availability" value="${esc(user.availability || '')}">
            </div>
            <div class="form-group full">
              <label>${L('Advisor Bio', 'မိတ်ဆက်စာ')}</label>
              <textarea name="bio" rows="3">${esc(user.bio || '')}</textarea>
            </div>
          </div></fieldset>
          <div class="profile-form-actions">
            <button type="submit" class="btn btn-primary" id="adv-profile-save" hidden>${L('Save Advisor Profile', 'ပြင်ဆင်ချက် သိမ်းဆည်းမည်')}</button>
            <button type="button" class="btn btn-outline" id="adv-profile-cancel" hidden>${L('Cancel', 'မလုပ်တော့ပါ')}</button>
          </div>
        </form>
      `;
      const advisorProfileFields = document.getElementById('adv-profile-fields');
      document.getElementById('adv-profile-edit').onclick = () => {
        document.getElementById('adv-profile-summary').hidden = true;
        document.getElementById('adv-profile-form').hidden = false;
        document.getElementById('adv-profile-fields').disabled = false;
        document.getElementById('adv-profile-save').hidden = false;
        document.getElementById('adv-profile-cancel').hidden = false;
      };
      document.getElementById('adv-profile-cancel').onclick = () => renderAdvisorDashboard(root);
      document.getElementById('adv-profile-form').onsubmit = e => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        S.updateUser(user.id, fd);
        setFlash('success', L('Advisor profile updated!', 'Advisor အချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ။'));
        U.renderApp();
      };
    }
  }

  function openAdvisorReplyModal(appId, advisorUser, root) {
    const app = S.getApplications().find(a => a.id === appId);
    if (!app) return;
    const unis = S.getUniversities();
    const schs = S.getScholarships();
    const prev = app.advisorResponse || {};

    const body = openModal(
      L(`Reply to ${app.studentName}`, `${app.studentName} ထံ အကြောင်းပြန်ရန်`),
      `
        <div style="background:var(--surface-alt);padding:12px 14px;border-radius:12px;margin-bottom:16px;font-size:0.86rem;">
          <strong>${esc(app.targetCountry)} · ${esc(app.targetDegree)} · ${esc(app.targetField)}</strong><br>
          GPA: ${esc(app.gpa)} · Language: ${esc(app.languageProficiency)} · Preferred: ${esc(app.preferredUniversityName)}
        </div>
        <form id="advisor-reply-form" class="form-grid">
          <div class="form-group full">
            <label>${L('Application Status *', 'လျှောက်လွှာ အခြေအနေ *')}</label>
            <select name="status" required>
              ${['Under Review', 'Action Required', 'Recommended', 'Submitted', 'Approved'].map(st =>
                `<option value="${st}" ${(app.status === st || (!prev.advisorId && st === 'Recommended')) ? 'selected' : ''}>${esc(statusLabel(st))}</option>`
              ).join('')}
            </select>
          </div>

          <div class="form-group full">
            <label>${L('Recommend Suitable Universities (select all that fit)', 'သင့်တော်သော တက္ကသိုလ်များ ရွေးချယ်အကြံပြုပါ')}</label>
            <div class="checklist-box">
              ${unis.map(u => `
                <label class="checklist-item">
                  <input type="checkbox" name="recUnis" value="${esc(u.id)}" ${(prev.recommendedUniversities || []).includes(u.id) ? 'checked' : ''}>
                  <span>${esc(u.name)} <small style="color:var(--muted);">(${esc(u.country)})</small></span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="form-group full">
            <label>${L('Recommend Suitable Scholarships (select all that fit)', 'သင့်တော်သော ပညာသင်ဆုများ ရွေးချယ်အကြံပြုပါ')}</label>
            <div class="checklist-box recommendation-list">
              ${schs.map(s => `
                <label class="checklist-item">
                  <input type="checkbox" name="recSchs" value="${esc(s.id)}" ${(prev.recommendedScholarships || []).includes(s.id) ? 'checked' : ''}>
                  <span>${esc(s.name)} <small style="color:var(--muted);">(${esc(s.country)})</small></span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="form-group full">
            <label>${L('Required Documents / Information Needed (one per line)', 'ကျောင်းသားထံမှ ထပ်မံလိုအပ်သော စာရွက်စာတမ်း/အချက်အလက်များ (တစ်ကြောင်းလျှင် တစ်ခု)')}</label>
            <textarea name="requiredDocuments" rows="3" placeholder="e.g.&#10;Research Proposal (2 pages)&#10;2 Academic Recommendation Letters&#10;Official English Transcript">${esc((prev.requiredDocuments || []).join('\n'))}</textarea>
          </div>

          <div class="form-group full">
            <label>${L('Advisor Feedback & Guidance Message *', 'Advisor ၏ အကြံပြုချက်နှင့် ပြန်ကြားစာ *')}</label>
            <textarea name="message" rows="3" required placeholder="${L('Explain why these universities/scholarships fit and what to prepare...', 'သင့်တော်သည့် အကြောင်းအရင်းနှင့် ပြင်ဆင်ရန်များကို ရေးသားပါ...')}">${esc(prev.message || '')}</textarea>
          </div>

          <div class="form-group full">
            <label>${L('Next Steps / Action Plan', 'နောက်တစ်ဆင့် လုပ်ဆောင်ရမည့် အစီအစဉ်')}</label>
            <input name="nextSteps" value="${esc(prev.nextSteps || '')}" placeholder="${L('e.g. Upload proposal draft by Friday in your dashboard.', 'ဥပမာ - သောကြာနေ့မတိုင်မီ Dashboard တွင် ထည့်သွင်းပေးပါ။')}">
          </div>

          <div class="full" style="display:flex;gap:10px;justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="cancel-reply-btn">${L('Cancel', 'မလုပ်တော့ပါ')}</button>
            <button type="submit" class="btn btn-primary">${L('Send Reply to Student Dashboard →', 'ကျောင်းသား Dashboard သို့ ပေးပို့မည် →')}</button>
          </div>
        </form>
      `
    );

    body.querySelector('#cancel-reply-btn').onclick = closeModal;
    body.querySelector('#advisor-reply-form').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const reqDocs = String(fd.get('requiredDocuments') || '')
        .split('\n')
        .map(x => x.trim())
        .filter(Boolean);

      S.replyToApplication(appId, {
        advisorId: advisorUser.id,
        advisorName: advisorUser.name,
        advisorEmail: advisorUser.email,
        status: String(fd.get('status') || 'Recommended'),
        recommendedUniversities: fd.getAll('recUnis'),
        recommendedScholarships: fd.getAll('recSchs'),
        requiredDocuments: reqDocs,
        message: String(fd.get('message') || '').trim(),
        nextSteps: String(fd.get('nextSteps') || '').trim()
      });
      closeModal();
      setFlash('success', L(`Response sent to ${app.studentName}'s dashboard!`, `${app.studentName} ၏ Dashboard သို့ အကြောင်းပြန်ပြီးပါပြီ။`));
      renderAdvisorDashboard(root);
    };
  }

  // ==================== 6. ADMIN PORTAL ====================
  function renderAdminDashboard(root) {
    const user = S.getCurrentUser();
    if (!user || user.role !== 'admin') {
      // Strict role routing: students/advisors never see the admin panel
      if (user) {
        location.replace(S.dashboardHrefFor(user.role));
        return;
      }
      root.innerHTML = renderAccessGuard('admin');
      bindGuardDemo('admin');
      return;
    }

    const students = S.getStudents();
    const advisors = S.getAdvisors();
    const unis = S.getUniversities();
    const schs = S.getScholarships();
    const apps = S.getApplications();
    const requestedTab = new URLSearchParams(location.search).get('tab');
    if (['students', 'advisors', 'advisor-requests', 'universities', 'scholarships', 'applications'].includes(requestedTab)) {
      state.adminTab = requestedTab;
    }

    root.innerHTML = `
      ${consumeFlashHtml()}

      <div class="admin-page-heading">
        <div><span class="role-badge role-admin">${L('Admin Management Portal', 'Admin စီမံခန့်ခွဲမှု စနစ်')}</span><h1>${L('System Administration', 'ပလက်ဖောင်း စီမံခန့်ခွဲမှု')}</h1></div>
        <p>${L('Manage students, advisors, universities, scholarships, and submitted applications.', 'ကျောင်းသား၊ Advisor၊ တက္ကသိုလ်၊ ပညာသင်ဆုနှင့် တင်သွင်းထားသော လျှောက်လွှာများကို စီမံပါ။')}</p>
      </div>

      <div class="stats-grid" style="margin-bottom:24px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));">
        <div class="stat-card"><strong>${students.length}</strong><span>${L('Students', 'ကျောင်းသားများ')}</span></div>
        <div class="stat-card"><strong>${advisors.length}</strong><span>${L('Advisors', 'Advisor များ')}</span></div>
        <div class="stat-card"><strong>${unis.length}</strong><span>${L('Universities', 'တက္ကသိုလ်များ')}</span></div>
        <div class="stat-card"><strong>${schs.length}</strong><span>${L('Scholarships', 'ပညာသင်ဆုများ')}</span></div>
        <div class="stat-card"><strong>${apps.length}</strong><span>${L('Applications', 'လျှောက်လွှာများ')}</span></div>
      </div>

      <div id="admin-tab-content"></div>
    `;

    const content = document.getElementById('admin-tab-content');
    const q = state.adminSearch.trim().toLowerCase();

    if (state.adminTab === 'students') {
      const list = students.filter(st =>
        !q || `${st.name} ${st.email} ${st.country} ${st.targetCountry} ${st.targetMajor}`.toLowerCase().includes(q)
      );
      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:16px;">
          <div class="form-group">
            <label>${L('Search Students', 'ကျောင်းသား ရှာဖွေရန်')}</label>
            <input id="adm-search" value="${esc(state.adminSearch)}" placeholder="Name, email, major, country...">
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('Student', 'ကျောင်းသား')}</th>
                <th>${L('Contact', 'ဆက်သွယ်ရန်')}</th>
                <th>${L('Academic Info', 'ပညာရေး')}</th>
                <th>${L('Target', 'ရည်မှန်းချက်')}</th>
                <th>${L('Applications', 'လျှောက်လွှာ')}</th>
                <th>${L('Actions', 'လုပ်ဆောင်ချက်')}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(st => {
                const stApps = apps.filter(a => a.studentId === st.id || a.studentEmail.toLowerCase() === st.email.toLowerCase());
                return `
                  <tr>
                    <td><strong>${esc(st.name)}</strong><br><small style="color:var(--muted);">ID: ${esc(st.id)} · Joined ${esc(st.createdAt || '-')}</small></td>
                    <td>${esc(st.email)}<br><small>${esc(st.phone || '-')}</small></td>
                    <td>${esc(st.currentEdu || '-')}<br><small>GPA: ${esc(st.gpa || '-')} · ${esc(st.language || '-')}</small></td>
                    <td>${esc(st.targetCountry || '-')} · ${esc(st.targetDegree || '-')}<br><small>${esc(st.targetMajor || '-')}</small></td>
                    <td><strong>${stApps.length}</strong> ${L('cases', 'ခု')}</td>
                    <td><button type="button" class="btn btn-outline btn-sm adm-view-stu" data-id="${esc(st.id)}">${L('View Full Info', 'အပြည့်အစုံ ကြည့်ရန်')}</button></td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="6">${L('No students found.', 'မတွေ့ပါ')}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('adm-search').oninput = e => {
        const pos = e.target.selectionStart;
        state.adminSearch = e.target.value;
        renderAdminDashboard(root);
        refocusInput('adm-search', pos);
      };

      content.querySelectorAll('.adm-view-stu').forEach(btn => {
        btn.onclick = () => {
          const st = S.getUserById(btn.dataset.id);
          if (!st) return;
          const stApps = apps.filter(a => a.studentId === st.id || a.studentEmail.toLowerCase() === st.email.toLowerCase());
          openModal(L(`Student Full Information — ${st.name}`, `ကျောင်းသား အချက်အလက်အပြည့်အစုံ — ${st.name}`), `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--surface-alt);padding:14px;border-radius:12px;font-size:0.9rem;margin-bottom:16px;">
              <div><strong>Name:</strong> ${esc(st.name)}</div>
              <div><strong>Email:</strong> ${esc(st.email)}</div>
              <div><strong>Phone:</strong> ${esc(st.phone || '-')}</div>
              <div><strong>Nationality:</strong> ${esc(st.country || '-')}</div>
              <div><strong>Education:</strong> ${esc(st.currentEdu || '-')}</div>
              <div><strong>GPA:</strong> ${esc(st.gpa || '-')}</div>
              <div><strong>Language:</strong> ${esc(st.language || '-')}</div>
              <div><strong>Target:</strong> ${esc(st.targetCountry || '-')} · ${esc(st.targetDegree || '-')}</div>
              <div style="grid-column:1/-1;"><strong>Target Major:</strong> ${esc(st.targetMajor || '-')}</div>
              <div style="grid-column:1/-1;"><strong>Bio / Goals:</strong> ${esc(st.bio || '-')}</div>
            </div>
            <h3>${L('Submitted Applications & Advisor Feedback', 'တင်ထားသော လျှောက်လွှာနှင့် Advisor ပြန်ကြားချက်များ')} (${stApps.length})</h3>
            ${stApps.length ? stApps.map(a => `
              <div class="step-card" style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong>${esc(a.serviceType)} (${esc(a.targetCountry)} · ${esc(a.targetField)})</strong>
                  <span class="status-pill ${statusClass(a.status)}">${esc(statusLabel(a.status))}</span>
                </div>
                <p style="font-size:0.86rem;margin:6px 0;">${esc(a.statement)}</p>
                ${a.advisorResponse ? `<div style="font-size:0.84rem;color:#065f46;background:#ecfdf5;padding:8px 10px;border-radius:8px;"><strong>Advisor (${esc(a.advisorResponse.advisorName)}):</strong> ${esc(a.advisorResponse.message)}</div>` : ''}
              </div>
            `).join('') : `<p>${L('No applications submitted yet.', 'လျှောက်လွှာ မရှိသေးပါ။')}</p>`}
          `);
        };
      });
    } else if (state.adminTab === 'advisor-requests') {
      const requests = S.getAdvisorRequests();
      const list = requests.filter(request => !q || `${request.name} ${request.email} ${request.specialization} ${request.experience} ${request.status}`.toLowerCase().includes(q));
      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:16px;">
          <div class="form-group"><label>${L('Search Advisor Requests', 'Advisor လျှောက်ထားမှုများ ရှာရန်')}</label><input id="adm-search" value="${esc(state.adminSearch)}" placeholder="Name, email, specialization..."></div>
        </div>
        <div style="display:grid;gap:14px;">
          ${list.map(request => `
            <article class="form-panel" style="margin:0;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                <div><h3 style="margin:0 0 4px;">${esc(request.name)}</h3><div>${esc(request.email)} · ${esc(request.phone || '-')}</div></div>
                <span class="status-pill ${request.status === 'Pending' ? 'status-pending' : request.status === 'Approved' ? 'status-recommended' : 'status-rejected'}">${esc(request.status)}</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;background:var(--surface-alt);padding:12px;border-radius:10px;margin:12px 0;font-size:.88rem;">
                <div><strong>${L('Specialization:', 'အထူးပြုနယ်ပယ်:')} </strong>${esc(request.specialization)}</div>
                <div><strong>${L('Experience:', 'အတွေ့အကြုံ:')} </strong>${esc(request.experience)}</div>
                <div><strong>${L('Languages:', 'ဘာသာစကားများ:')} </strong>${esc(request.languages || '-')}</div>
                <div><strong>${L('Availability:', 'ရရှိနိုင်ချိန်:')} </strong>${esc(request.availability || '-')}</div>
                <div><strong>${L('Applied:', 'လျှောက်ထားသည့်ရက်:')} </strong>${esc(request.createdAt)}</div>
              </div>
              <p style="margin:0 0 12px;">${esc(request.bio || L('No bio provided.', 'မိတ်ဆက်စာ မဖြည့်ထားပါ။'))}</p>
              ${request.status === 'Pending' ? `<div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-primary btn-sm adm-approve-advreq" data-id="${esc(request.id)}">${L('Approve & Create Login', 'အတည်ပြုပြီး Login ဖန်တီးမည်')}</button><button type="button" class="btn btn-outline btn-sm adm-reject-advreq" data-id="${esc(request.id)}">${L('Reject', 'ငြင်းပယ်မည်')}</button></div>` : request.status === 'Approved' ? `<small style="color:var(--muted);">${L('Advisor account created. Share the login details with the applicant.', 'Advisor account ဖန်တီးပြီးပါပြီ။ Login အချက်အလက်ကို လျှောက်ထားသူထံ ပေးပါ။')}</small>` : ''}
            </article>
          `).join('') || `<div class="form-panel">${L('No advisor requests found.', 'Advisor လျှောက်ထားမှု မရှိပါ။')}</div>`}
        </div>
      `;
      const search = document.getElementById('adm-search');
      search.oninput = e => { const pos = e.target.selectionStart; state.adminSearch = e.target.value; renderAdminDashboard(root); refocusInput('adm-search', pos); };
      content.querySelectorAll('.adm-approve-advreq').forEach(button => {
        button.onclick = () => {
          const request = requests.find(item => item.id === button.dataset.id);
          if (!request) return;
          const tempPassword = `UF${Math.random().toString(36).slice(2, 8)}!`;
          const body = openModal(L('Approve Advisor Request', 'Advisor လျှောက်လွှာ အတည်ပြုရန်'), `
            <p>${L(`Create an Advisor account for ${request.name}. Share this temporary password with them after approval.`, `${request.name} အတွက် Advisor account ဖန်တီးပါ။ အတည်ပြုပြီးနောက် ယာယီစကားဝှက်ကို Advisor ထံ သီးသန့်ပေးပို့ပါ။`)}</p>
            <form id="adm-approve-advreq-form" class="form-grid">
              <div class="form-group full"><label>${L('Login email', 'Login အီးမေးလ်')}</label><input value="${esc(request.email)}" readonly></div>
              <div class="form-group full"><label>${L('Temporary password (you can edit this)', 'ယာယီစကားဝှက် (ပြင်နိုင်သည်)')}</label><input name="password" value="${esc(tempPassword)}" minlength="4" required></div>
              <div class="full"><button class="btn btn-primary" type="submit">${L('Approve & Create Account', 'အတည်ပြုပြီး Account ဖန်တီးမည်')}</button></div>
            </form>
          `);
          body.querySelector('#adm-approve-advreq-form').onsubmit = e => {
            e.preventDefault();
            const password = new FormData(e.target).get('password');
            const result = S.reviewAdvisorRequest(request.id, 'approve', password);
            if (!result.ok) { S.showToast(L('Could not create the account. Check the password and email.', 'Account ဖန်တီးမရပါ။ စကားဝှက်နှင့် အီးမေးလ်ကို စစ်ဆေးပါ။'), 'error'); return; }
            closeModal();
            const done = openModal(L('Advisor Account Created', 'Advisor Account ဖန်တီးပြီးပါပြီ'), `<div class="step-card"><strong>${esc(result.user.name)}</strong><p style="margin:8px 0;">${L('Login email:', 'Login အီးမေးလ်:')} <strong>${esc(result.user.email)}</strong></p><p style="margin:0;">${L('Temporary password:', 'ယာယီစကားဝှက်:')} <strong>${esc(result.user.password)}</strong></p></div><p>${L('Copy these details and share them with the Advisor directly.', 'ဤအချက်အလက်များကို ကူးယူပြီး Advisor ထံ သီးသန့်ပေးပို့ပါ။')}</p><button type="button" class="btn btn-primary" id="adm-close-created-account">${L('Done', 'ပြီးပါပြီ')}</button>`);
            done.querySelector('#adm-close-created-account').onclick = () => { closeModal(); state.adminTab = 'advisor-requests'; renderAdminDashboard(root); };
          };
        };
      });
      content.querySelectorAll('.adm-reject-advreq').forEach(button => {
        button.onclick = () => {
          if (!confirm(L('Reject this Advisor request?', 'ဤ Advisor လျှောက်ထားမှုကို ငြင်းပယ်မလား?'))) return;
          S.reviewAdvisorRequest(button.dataset.id, 'reject');
          renderAdminDashboard(root);
        };
      });
    } else if (state.adminTab === 'advisors') {
      const list = advisors.filter(a =>
        !q || `${a.name} ${a.email} ${a.specialization} ${a.languages}`.toLowerCase().includes(q)
      );
      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:end;gap:14px;flex-wrap:wrap;">
          <div class="form-group" style="flex:1;min-width:240px;">
            <label>${L('Search Advisors', 'Advisor ရှာဖွေရန်')}</label>
            <input id="adm-search" value="${esc(state.adminSearch)}" placeholder="Name, email, specialization...">
          </div>
          <button type="button" class="btn btn-primary" id="adm-add-advisor-btn">${L('+ Add Advisor', '+ Advisor အသစ်ထည့်မည်')}</button>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('Advisor', 'Advisor')}</th>
                <th>${L('Contact', 'ဆက်သွယ်ရန်')}</th>
                <th>${L('Specialization & Exp', 'အထူးပြုနှင့် အတွေ့အကြုံ')}</th>
                <th>${L('Activity', 'လုပ်ဆောင်မှု')}</th>
                <th>${L('Status', 'အခြေအနေ')}</th>
                <th>${L('Actions', 'လုပ်ဆောင်ချက်')}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(adv => {
                const handled = apps.filter(a => a.advisorResponse && a.advisorResponse.advisorId === adv.id);
                const submitted = apps.filter(a => a.submittedByRole === 'advisor' && a.submittedById === adv.id);
                return `
                  <tr>
                    <td><strong>${esc(adv.name)}</strong><br><small style="color:var(--muted);">ID: ${esc(adv.id)}</small></td>
                    <td>${esc(adv.email)}<br><small>${esc(adv.phone || '-')}</small></td>
                    <td>${esc(adv.specialization || '-')}<br><small>${esc(adv.experience || '-')}</small></td>
                    <td>${handled.length} ${L('replies', 'ပြန်ကြား')} · ${submitted.length} ${L('submitted', 'တင်သွင်း')}</td>
                    <td><span class="status-pill ${adv.verified !== false ? 'status-recommended' : 'status-pending'}">${adv.verified !== false ? L('Verified', 'အတည်ပြုပြီး') : L('Paused', 'ယာယီရပ်')}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-outline btn-sm adm-view-adv" data-id="${esc(adv.id)}">${L('View Full Info', 'အပြည့်အစုံ')}</button>
                        <button type="button" class="btn btn-outline btn-sm adm-toggle-adv" data-id="${esc(adv.id)}">${adv.verified !== false ? L('Pause', 'ရပ်မည်') : L('Verify', 'ဖွင့်မည်')}</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="6">${L('No advisors found.', 'မတွေ့ပါ')}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('adm-search').oninput = e => {
        const pos = e.target.selectionStart;
        state.adminSearch = e.target.value;
        renderAdminDashboard(root);
        refocusInput('adm-search', pos);
      };

      document.getElementById('adm-add-advisor-btn').onclick = () => {
        const body = openModal(L('Add New Advisor', 'Advisor အသစ် ထည့်သွင်းရန်'), `
          <form id="adm-add-adv-form" class="form-grid">
            <div class="form-group"><label>Name *</label><input name="name" required></div>
            <div class="form-group"><label>Email *</label><input name="email" type="email" required></div>
            <div class="form-group"><label>Password *</label><input name="password" value="advisor123" required></div>
            <div class="form-group"><label>Phone</label><input name="phone"></div>
            <div class="form-group"><label>Specialization *</label><input name="specialization" required></div>
            <div class="form-group"><label>Experience</label><input name="experience"></div>
            <div class="form-group"><label>Languages</label><input name="languages" value="English, Myanmar"></div>
            <div class="form-group"><label>Availability</label><input name="availability" value="Mon–Fri · 9:00 AM – 5:00 PM"></div>
            <div class="form-group full"><label>Bio</label><textarea name="bio" rows="2"></textarea></div>
            <div class="full"><button type="submit" class="btn btn-primary">${L('Create Advisor Account', 'Advisor ဖန်တီးမည်')}</button></div>
          </form>
        `);
        body.querySelector('#adm-add-adv-form').onsubmit = e => {
          e.preventDefault();
          const res = S.addAdvisorByAdmin(Object.fromEntries(new FormData(e.target)));
          if (!res.ok) {
            S.showToast(L('Email already exists or required fields missing.', 'အီးမေးလ် ရှိပြီးသား သို့မဟုတ် အချက်အလက် မပြည့်စုံပါ။'), 'error');
            return;
          }
          closeModal();
          setFlash('success', L('New advisor added!', 'Advisor အသစ် ထည့်သွင်းပြီးပါပြီ။'));
          renderAdminDashboard(root);
        };
      };

      content.querySelectorAll('.adm-toggle-adv').forEach(btn => {
        btn.onclick = () => {
          const adv = S.getUserById(btn.dataset.id);
          if (!adv) return;
          S.updateUser(adv.id, { verified: adv.verified === false });
          renderAdminDashboard(root);
        };
      });

      content.querySelectorAll('.adm-view-adv').forEach(btn => {
        btn.onclick = () => {
          const adv = S.getUserById(btn.dataset.id);
          if (!adv) return;
          const handled = apps.filter(a => a.advisorResponse && a.advisorResponse.advisorId === adv.id);
          openModal(L(`Advisor Full Information — ${adv.name}`, `Advisor အချက်အလက်အပြည့်အစုံ — ${adv.name}`), `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--surface-alt);padding:14px;border-radius:12px;font-size:0.9rem;margin-bottom:16px;">
              <div><strong>Name:</strong> ${esc(adv.name)}</div>
              <div><strong>Email:</strong> ${esc(adv.email)}</div>
              <div><strong>Phone:</strong> ${esc(adv.phone || '-')}</div>
              <div><strong>Specialization:</strong> ${esc(adv.specialization || '-')}</div>
              <div><strong>Experience:</strong> ${esc(adv.experience || '-')}</div>
              <div><strong>Languages:</strong> ${esc(adv.languages || '-')}</div>
              <div style="grid-column:1/-1;"><strong>Availability:</strong> ${esc(adv.availability || '-')}</div>
              <div style="grid-column:1/-1;"><strong>Bio:</strong> ${esc(adv.bio || '-')}</div>
            </div>
            <h3>${L('Applications Reviewed / Submitted by Advisor', 'Advisor မှ ပြန်ကြား/တင်သွင်းထားသော လျှောက်လွှာများ')} (${handled.length})</h3>
            ${handled.length ? handled.map(a => `
              <div class="step-card" style="margin-bottom:10px;">
                <strong>${esc(a.studentName)} — ${esc(a.targetCountry)} (${esc(a.targetField)})</strong>
                <span class="status-pill ${statusClass(a.status)}" style="margin-left:8px;">${esc(statusLabel(a.status))}</span>
                <p style="font-size:0.86rem;margin:6px 0 0;">${esc(a.advisorResponse.message)}</p>
              </div>
            `).join('') : `<p>${L('No reviewed cases yet.', 'မရှိသေးပါ။')}</p>`}
          `);
        };
      });
    } else if (state.adminTab === 'universities') {
      const countries = [...new Set(unis.map(u => u.country).filter(Boolean))];
      const list = unis.filter(u =>
        (!state.adminCountryFilter || u.country === state.adminCountryFilter) &&
        (!q || `${u.name} ${u.city} ${u.country} ${(u.programs || []).join(' ')}`.toLowerCase().includes(q))
      );

      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:16px;">
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;">
            <div class="form-group" style="flex:1;min-width:200px;">
              <label>${L('Search Universities', 'တက္ကသိုလ် ရှာဖွေရန်')}</label>
              <input id="adm-search" value="${esc(state.adminSearch)}" placeholder="Name, city, program...">
            </div>
            <div class="form-group" style="min-width:160px;">
              <label>${L('Country', 'နိုင်ငံ')}</label>
              <select id="adm-country">
                <option value="">${L('All Countries', 'အားလုံး')}</option>
                ${countries.map(c => `<option value="${esc(c)}" ${state.adminCountryFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-primary" id="adm-add-uni-btn">${L('+ Add University', '+ တက္ကသိုလ်အသစ် ထည့်မည်')}</button>
            <button type="button" class="btn btn-outline" id="adm-reset-catalog-btn">${L('Reset Defaults', 'မူလအတိုင်း ပြန်ထားမည်')}</button>
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('University', 'တက္ကသိုလ်')}</th>
                <th>${L('Country / City', 'နိုင်ငံ / မြို့')}</th>
                <th>${L('Level & Language', 'ဘွဲ့အဆင့်နှင့် ဘာသာစကား')}</th>
                <th>${L('Programs', 'ဘာသာရပ်များ')}</th>
                <th>${L('Actions', 'စီမံရန်')}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(u => `
                <tr>
                  <td><strong>${esc(u.name)}</strong><br><small style="color:var(--muted);">${esc(u.short || u.id)}</small></td>
                  <td>${esc(u.country)}<br><small>${esc(u.city)}</small></td>
                  <td>${esc(u.level)}<br><small>${esc(u.language)}</small></td>
                  <td><small>${esc((u.programs || []).join(', '))}</small></td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm adm-edit-uni" data-id="${esc(u.id)}">${L('Update', 'ပြင်ဆင်မည်')}</button>
                      <button type="button" class="btn btn-danger btn-sm adm-del-uni" data-id="${esc(u.id)}">${L('Delete', 'ဖျက်မည်')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="5">${L('No universities found.', 'မတွေ့ပါ')}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('adm-search').oninput = e => { const p = e.target.selectionStart; state.adminSearch = e.target.value; renderAdminDashboard(root); refocusInput('adm-search', p); };
      document.getElementById('adm-country').onchange = e => { state.adminCountryFilter = e.target.value; renderAdminDashboard(root); };
      document.getElementById('adm-add-uni-btn').onclick = () => openUniversityFormModal(null, root);
      document.getElementById('adm-reset-catalog-btn').onclick = () => {
        if (confirm(L('Reset all universities and scholarships to the initial catalog?', 'တက္ကသိုလ်နှင့် ပညာသင်ဆု စာရင်းများကို မူလအတိုင်း ပြန်ထားမည်လား?'))) {
          S.resetCatalogToDefaults();
          setFlash('info', L('Catalog restored to default items.', 'မူလစာရင်းအတိုင်း ပြန်လည်သတ်မှတ်ပြီးပါပြီ။'));
          renderAdminDashboard(root);
        }
      };

      content.querySelectorAll('.adm-edit-uni').forEach(btn => {
        btn.onclick = () => {
          const u = unis.find(x => x.id === btn.dataset.id);
          if (u) openUniversityFormModal(u, root);
        };
      });

      content.querySelectorAll('.adm-del-uni').forEach(btn => {
        btn.onclick = () => {
          const u = unis.find(x => x.id === btn.dataset.id);
          if (!u) return;
          if (confirm(L(`Delete university "${u.name}"?`, `"${u.name}" ကို ဖျက်သိမ်းမည်လား?`))) {
            S.deleteUniversity(u.id);
            setFlash('success', L(`Deleted university "${u.name}".`, `"${u.name}" ကို ဖျက်သိမ်းပြီးပါပြီ။`));
            renderAdminDashboard(root);
          }
        };
      });
    } else if (state.adminTab === 'scholarships') {
      const countries = [...new Set(schs.map(s => s.country).filter(Boolean))];
      const list = schs.filter(s =>
        (!state.adminCountryFilter || s.country === state.adminCountryFilter) &&
        (!q || `${s.name} ${s.provider} ${s.country} ${s.category}`.toLowerCase().includes(q))
      );

      content.innerHTML = `
        <div class="form-panel" style="margin-bottom:16px;">
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;">
            <div class="form-group" style="flex:1;min-width:200px;">
              <label>${L('Search Scholarships', 'ပညာသင်ဆု ရှာဖွေရန်')}</label>
              <input id="adm-search" value="${esc(state.adminSearch)}" placeholder="Name, provider, country...">
            </div>
            <div class="form-group" style="min-width:160px;">
              <label>${L('Country', 'နိုင်ငံ')}</label>
              <select id="adm-country">
                <option value="">${L('All Countries', 'အားလုံး')}</option>
                ${countries.map(c => `<option value="${esc(c)}" ${state.adminCountryFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-primary" id="adm-add-sch-btn">${L('+ Add Scholarship', '+ ပညာသင်ဆုအသစ် ထည့်မည်')}</button>
          </div>
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('Scholarship', 'ပညာသင်ဆု')}</th>
                <th>${L('Provider', 'ပေးအပ်သည့်အဖွဲ့')}</th>
                <th>${L('Country / Level', 'နိုင်ငံ / အဆင့်')}</th>
                <th>${L('Funding & Deadline', 'ထောက်ပံ့ကြေးနှင့် ကာလ')}</th>
                <th>${L('Actions', 'စီမံရန်')}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(s => `
                <tr>
                  <td><strong>${esc(s.name)}</strong><br><small style="color:var(--muted);">${esc(s.category || 'Scholarship')}</small></td>
                  <td><small>${esc(s.provider)}</small></td>
                  <td>${esc(s.country)}<br><small>${esc(s.level)}</small></td>
                  <td><small>${esc(s.amount)}<br>${esc(s.deadline)}</small></td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm adm-edit-sch" data-id="${esc(s.id)}">${L('Update', 'ပြင်ဆင်မည်')}</button>
                      <button type="button" class="btn btn-danger btn-sm adm-del-sch" data-id="${esc(s.id)}">${L('Delete', 'ဖျက်မည်')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="5">${L('No scholarships found.', 'မတွေ့ပါ')}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('adm-search').oninput = e => { const p = e.target.selectionStart; state.adminSearch = e.target.value; renderAdminDashboard(root); refocusInput('adm-search', p); };
      document.getElementById('adm-country').onchange = e => { state.adminCountryFilter = e.target.value; renderAdminDashboard(root); };
      document.getElementById('adm-add-sch-btn').onclick = () => openScholarshipFormModal(null, root);

      content.querySelectorAll('.adm-edit-sch').forEach(btn => {
        btn.onclick = () => {
          const s = schs.find(x => x.id === btn.dataset.id);
          if (s) openScholarshipFormModal(s, root);
        };
      });

      content.querySelectorAll('.adm-del-sch').forEach(btn => {
        btn.onclick = () => {
          const s = schs.find(x => x.id === btn.dataset.id);
          if (!s) return;
          if (confirm(L(`Delete scholarship "${s.name}"?`, `"${s.name}" ကို ဖျက်သိမ်းမည်လား?`))) {
            S.deleteScholarship(s.id);
            setFlash('success', L(`Deleted scholarship "${s.name}".`, `"${s.name}" ကို ဖျက်သိမ်းပြီးပါပြီ။`));
            renderAdminDashboard(root);
          }
        };
      });
    } else {
      content.innerHTML = `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${L('ID / Source', 'ID / တင်သွင်းသူ')}</th>
                <th>${L('Student', 'ကျောင်းသား')}</th>
                <th>${L('Target', 'ရည်မှန်းချက်')}</th>
                <th>${L('Status', 'အခြေအနေ')}</th>
                <th>${L('Advisor Reply', 'Advisor ပြန်ကြားမှု')}</th>
              </tr>
            </thead>
            <tbody>
              ${apps.map(a => `
                <tr>
                  <td><strong>${esc(a.id)}</strong><br><small>${esc(a.submittedByRole)} · ${esc(a.createdAt)}</small></td>
                  <td><strong>${esc(a.studentName)}</strong><br><small>${esc(a.studentEmail)} · GPA: ${esc(a.gpa)}</small></td>
                  <td>${esc(a.targetCountry)} · ${esc(a.targetDegree)}<br><small>${esc(a.targetField)}</small></td>
                  <td><span class="status-pill ${statusClass(a.status)}">${esc(statusLabel(a.status))}</span></td>
                  <td>${a.advisorResponse ? `<strong>${esc(a.advisorResponse.advisorName)}</strong><br><small>${esc(a.advisorResponse.message.slice(0, 90))}...</small>` : `<small style="color:var(--muted);">${L('Pending review', 'စောင့်ဆိုင်းဆဲ')}</small>`}</td>
                </tr>
              `).join('') || `<tr><td colspan="5">${L('No applications found.', 'မရှိသေးပါ')}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  function openUniversityFormModal(existing, root) {
    const isEdit = Boolean(existing);
    const u = existing || {};
    const imageChoices = (U.universities || []).map(item => item.image).filter(Boolean);

    const body = openModal(
      isEdit ? L(`Update University — ${u.name}`, `တက္ကသိုလ် ပြင်ဆင်ရန် — ${u.name}`) : L('Add New University', 'တက္ကသိုလ်အသစ် ထည့်သွင်းရန်'),
      `
        <form id="uni-crud-form" class="form-grid">
          <div class="form-group">
            <label>University Name *</label>
            <input name="name" required value="${esc(u.name || '')}">
          </div>
          <div class="form-group">
            <label>Short Name</label>
            <input name="short" value="${esc(u.short || '')}">
          </div>
          <div class="form-group">
            <label>Country *</label>
            <input name="country" required value="${esc(u.country || 'Japan')}" placeholder="Japan / South Korea / Myanmar">
          </div>
          <div class="form-group">
            <label>City *</label>
            <input name="city" required value="${esc(u.city || '')}">
          </div>
          <div class="form-group">
            <label>Degree Level *</label>
            <select name="level" required>
              ${['Undergraduate & Graduate', 'Undergraduate', 'Graduate'].map(lvl =>
                `<option value="${lvl}" ${u.level === lvl ? 'selected' : ''}>${lvl}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Language *</label>
            <input name="language" required value="${esc(u.language || 'English / Japanese')}">
          </div>
          <div class="form-group">
            <label>Tuition Info</label>
            <input name="tuition" value="${esc(u.tuition || 'Check official website')}">
          </div>
          <div class="form-group">
            <label>Campus Image</label>
            <select name="image">
              ${imageChoices.map(img => `<option value="${img}" ${u.image === img ? 'selected' : ''}>${img}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full">
            <label>Programs / Majors (comma-separated) *</label>
            <input name="programs" required value="${esc((u.programs || []).join(', '))}" placeholder="Engineering, Computer Science, Economics">
          </div>
          <div class="form-group full">
            <label>Departments (comma-separated)</label>
            <input name="departments" value="${esc((u.departments || []).join(', '))}" placeholder="Faculty of Engineering, Faculty of Science">
          </div>
          <div class="form-group full">
            <label>Short Description *</label>
            <textarea name="description" rows="2" required>${esc(u.description || '')}</textarea>
          </div>
          <div class="form-group full">
            <label>Detailed Overview</label>
            <textarea name="overview" rows="2">${esc(u.overview || '')}</textarea>
          </div>
          <div class="form-group full">
            <label>Official Website URL *</label>
            <input name="website" type="url" required value="${esc(u.website || 'https://')}" placeholder="https://...">
          </div>
          <div class="full" style="display:flex;gap:10px;justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="uni-cancel-btn">${L('Cancel', 'မလုပ်တော့ပါ')}</button>
            <button type="submit" class="btn btn-primary">${isEdit ? L('Save Changes', 'ပြင်ဆင်မှု သိမ်းမည်') : L('Add University', 'တက္ကသိုလ် ထည့်မည်')}</button>
          </div>
        </form>
      `
    );

    body.querySelector('#uni-cancel-btn').onclick = closeModal;
    body.querySelector('#uni-crud-form').onsubmit = e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const payload = {
        name: fd.name.trim(),
        short: (fd.short || fd.name).trim(),
        country: fd.country.trim(),
        city: fd.city.trim(),
        level: fd.level,
        language: fd.language.trim(),
        tuition: fd.tuition.trim(),
        image: fd.image,
        programs: fd.programs.split(',').map(x => x.trim()).filter(Boolean),
        departments: fd.departments ? fd.departments.split(',').map(x => x.trim()).filter(Boolean) : [],
        description: fd.description.trim(),
        overview: (fd.overview || fd.description).trim(),
        website: fd.website.trim()
      };
      if (isEdit) {
        S.updateUniversity(u.id, payload);
        setFlash('success', L(`Updated university "${payload.name}"!`, `"${payload.name}" ကို ပြင်ဆင်ပြီးပါပြီ။`));
      } else {
        S.addUniversity(payload);
        setFlash('success', L(`Added university "${payload.name}"!`, `"${payload.name}" ကို ထည့်သွင်းပြီးပါပြီ။`));
      }
      closeModal();
      renderAdminDashboard(root);
    };
  }

  function openScholarshipFormModal(existing, root) {
    const isEdit = Boolean(existing);
    const s = existing || {};

    const body = openModal(
      isEdit ? L(`Update Scholarship — ${s.name}`, `ပညာသင်ဆု ပြင်ဆင်ရန် — ${s.name}`) : L('Add New Scholarship', 'ပညာသင်ဆုအသစ် ထည့်သွင်းရန်'),
      `
        <form id="sch-crud-form" class="form-grid">
          <div class="form-group">
            <label>Scholarship Name *</label>
            <input name="name" required value="${esc(s.name || '')}">
          </div>
          <div class="form-group">
            <label>Provider / Organization *</label>
            <input name="provider" required value="${esc(s.provider || '')}">
          </div>
          <div class="form-group">
            <label>Country *</label>
            <input name="country" required value="${esc(s.country || 'Japan')}" placeholder="Japan / South Korea / Myanmar">
          </div>
          <div class="form-group">
            <label>Degree Level *</label>
            <select name="level" required>
              ${['Undergraduate & Graduate', 'Undergraduate', 'Graduate'].map(lvl =>
                `<option value="${lvl}" ${s.level === lvl ? 'selected' : ''}>${lvl}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Category</label>
            <input name="category" value="${esc(s.category || 'Government scholarship')}">
          </div>
          <div class="form-group">
            <label>Funding Amount *</label>
            <input name="amount" required value="${esc(s.amount || '')}" placeholder="e.g. Full tuition + monthly stipend">
          </div>
          <div class="form-group">
            <label>Application Timing / Deadline *</label>
            <input name="deadline" required value="${esc(s.deadline || '')}">
          </div>
          <div class="form-group">
            <label>Application Route *</label>
            <input name="application" required value="${esc(s.application || '')}">
          </div>
          <div class="form-group full">
            <label>Description *</label>
            <textarea name="description" rows="2" required>${esc(s.description || '')}</textarea>
          </div>
          <div class="form-group full">
            <label>Benefits (one per line)</label>
            <textarea name="benefits" rows="3">${esc((s.benefits || []).join('\n'))}</textarea>
          </div>
          <div class="form-group full">
            <label>Eligibility Requirements (one per line)</label>
            <textarea name="eligibility" rows="3">${esc((s.eligibility || []).join('\n'))}</textarea>
          </div>
          <div class="form-group full">
            <label>Official Website URL *</label>
            <input name="website" type="url" required value="${esc(s.website || 'https://')}">
          </div>
          <div class="form-group full">
            <label>Verification / Source Note</label>
            <input name="sourceNote" value="${esc(s.sourceNote || '')}">
          </div>
          <div class="full" style="display:flex;gap:10px;justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="sch-cancel-btn">${L('Cancel', 'မလုပ်တော့ပါ')}</button>
            <button type="submit" class="btn btn-primary">${isEdit ? L('Save Changes', 'ပြင်ဆင်မှု သိမ်းမည်') : L('Add Scholarship', 'ပညာသင်ဆု ထည့်မည်')}</button>
          </div>
        </form>
      `
    );

    body.querySelector('#sch-cancel-btn').onclick = closeModal;
    body.querySelector('#sch-crud-form').onsubmit = e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const payload = {
        name: fd.name.trim(),
        provider: fd.provider.trim(),
        country: fd.country.trim(),
        level: fd.level,
        category: fd.category.trim(),
        amount: fd.amount.trim(),
        deadline: fd.deadline.trim(),
        application: fd.application.trim(),
        description: fd.description.trim(),
        benefits: fd.benefits.split('\n').map(x => x.trim()).filter(Boolean),
        eligibility: fd.eligibility.split('\n').map(x => x.trim()).filter(Boolean),
        website: fd.website.trim(),
        sourceNote: fd.sourceNote.trim()
      };
      if (isEdit) {
        S.updateScholarship(s.id, payload);
        setFlash('success', L(`Updated scholarship "${payload.name}"!`, `"${payload.name}" ကို ပြင်ဆင်ပြီးပါပြီ။`));
      } else {
        S.addScholarship(payload);
        setFlash('success', L(`Added scholarship "${payload.name}"!`, `"${payload.name}" ကို ထည့်သွင်းပြီးပါပြီ။`));
      }
      closeModal();
      renderAdminDashboard(root);
    };
  }

  U.renderPortalPage = function (page) {
    const root = document.getElementById('portal-root');
    if (!root) return;
    if (page === 'login') renderLoginPage(root);
    if (page === 'agency') renderAgencyPage(root);
    if (page === 'services') renderServicesPage(root);
    if (page === 'student-dashboard') renderStudentDashboard(root);
    if (page === 'advisor-dashboard') renderAdvisorDashboard(root);
    if (page === 'admin-dashboard') renderAdminDashboard(root);
  };
})();
