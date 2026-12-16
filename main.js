(() => {
  const U = window.UNIFIND;
  const $ = (s, r = document) => r.querySelector(s);

  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
  };

  // Native alert() is jarring on mobile; the shared toast lives in store.js.
  const toast = (msg, type) => { if (U.store && U.store.showToast) U.store.showToast(msg, type); };

  function getLang() {
    try {
      const v = localStorage.getItem('unifind-lang');
      if (v) return v;
    } catch {}
    // Fallback for file:// contexts where localStorage is isolated per page:
    // window.name survives same-tab navigations.
    const m = (window.name || '').match(/(?:^|\s)ulang:(mm|en)(?:\s|$)/);
    return (m && m[1]) || 'en';
  }
  function t(key) {
    const lang = getLang();
    return (U.i18n && U.i18n[lang] && U.i18n[lang][key]) || (U.i18n && U.i18n.en && U.i18n.en[key]) || key;
  }
  // ---- localized display helpers (MM mode falls back to English data) ----
  function isMM() { return getLang() === 'mm'; }
  function tU(u) {
    if (!u || !isMM()) return u;
    const m = (U.mmUnis || {})[u.id];
    return m ? { ...u, ...m } : u;
  }
  function tS(s) {
    if (!s || !isMM()) return s;
    const m = (U.mmSchs || {})[s.id];
    return m ? { ...s, ...m } : s;
  }
  function tC(c) { return isMM() && U.mmCountries && U.mmCountries[c] ? U.mmCountries[c] : c; }
  function hayU(u) {
    const m = (U.mmUnis || {})[u.id] || {};
    return `${u.name} ${m.name || ''} ${u.city} ${m.city || ''} ${u.country} ${(u.programs || []).join(' ')} ${(m.programs || []).join(' ')}`.toLowerCase();
  }
  function hayS(s) {
    const m = (U.mmSchs || {})[s.id] || {};
    return `${s.name} ${m.name || ''} ${s.provider} ${m.provider || ''} ${s.description} ${m.description || ''}`.toLowerCase();
  }
  function setLang(lang) {
    try { localStorage.setItem('unifind-lang', lang); } catch {}
    window.name = (window.name || '').replace(/\bulang:(mm|en)\b/g, '').trim() + ' ulang:' + lang;
    document.documentElement.lang = lang === 'mm' ? 'my' : 'en';
    renderApp();
  }
  function isFav(type, id) { return store.get('unifind-favorites', []).includes(`${type}:${id}`); }
  function toggleFav(type, id) {
    const key = `${type}:${id}`;
    const list = store.get('unifind-favorites', []);
    store.set('unifind-favorites', list.includes(key) ? list.filter(x => x !== key) : [...list, key]);
    renderApp();
  }

  function renderHeader() {
    const page = document.body.dataset.page || '';
    const lang = getLang();
    const currentUser = U.store ? U.store.getCurrentUser() : null;

    // Role-based nav: advisors/admins only see their own section's links
    const isAdvisor = currentUser && currentUser.role === 'advisor';
    const isAdmin = currentUser && currentUser.role === 'admin';
    const navItems = isAdmin ? [
      [`admin-dashboard.html?tab=students`, `${t('adminStudents')} (${U.store.getStudents().length})`, 'admin-students'],
      [`admin-dashboard.html?tab=advisors`, `${t('adminAdvisors')} (${U.store.getAdvisors().length})`, 'admin-advisors'],
      [`admin-dashboard.html?tab=advisor-requests`, `${t('adminAdvisorRequests')} (${U.store.getAdvisorRequests().filter(request => request.status === 'Pending').length})`, 'admin-advisor-requests'],
      [`admin-dashboard.html?tab=universities`, `${t('navUniversities')} (${U.store.getUniversities().length})`, 'admin-universities'],
      [`admin-dashboard.html?tab=scholarships`, `${t('navScholarships')} (${U.store.getScholarships().length})`, 'admin-scholarships'],
      [`admin-dashboard.html?tab=applications`, `${t('adminApplications')} (${U.store.getApplications().length})`, 'admin-applications']
    ] : isAdvisor ? [
    ] : [
      ['index.html', t('navHome'), 'home'],
      ['browse.html?type=universities', t('navUniversities'), 'universities'],
      ['browse.html?type=scholarships', t('navScholarships'), 'scholarships']
    ];
    const adminTab = new URLSearchParams(location.search).get('tab') || 'students';

    if (!isAdvisor && !isAdmin) navItems.push(['eligibility-checker.html', t('navEligibility'), 'eligibility']);
    if (!isAdvisor && !isAdmin) navItems.push(['services.html', t('navServices'), 'services']);
    // Keep the primary bar focused; platform details live in the footer.
    if (!isAdvisor && !isAdmin) {
      navItems.push(['compare.html', t('navCompare'), 'compare']);
      navItems.push(['agency.html', t('navAgency'), 'agency']);
    }

    // Advisors have no nav links of their own (their dashboard renders tabs in
    // the header instead), so give them one way back to the portal from any
    // public page.
    if (isAdvisor && page !== 'advisor-dashboard') {
      navItems.push(['advisor-dashboard.html', t('navAdvisorDash'), 'advisor-dashboard']);
    }

    if (currentUser && currentUser.role === 'student') {
      const profileLabel = lang === 'mm' ? 'ကျောင်းသား ပရိုဖိုင်' : 'Student Profile';
      navItems.push(['student-dashboard.html', `<span class="nav-student-profile"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"></circle><path d="M4.8 20c.5-4 3.1-6 7.2-6s6.7 2 7.2 6"></path></svg>${profileLabel}</span>`, 'student-dashboard']);
    }

    const header = $('#site-header');
    if (!header) return;
    const esc = U.store ? U.store.escapeHtml : (s => String(s ?? ''));
    const roleLabel = currentUser ? (currentUser.role === 'admin' ? t('roleAdmin') : currentUser.role === 'advisor' ? t('roleAdvisor') : t('roleStudent')) : '';

    header.innerHTML = `
      <header class="site-header ${isAdmin ? 'admin-site-header' : ''} ${isAdvisor ? 'advisor-site-header' : ''} ${currentUser && currentUser.role === 'student' ? 'student-site-header' : ''} ${isAdvisor && page === 'advisor-dashboard' ? 'has-header-tabs' : ''}">
        <div class="container nav">
          <a class="brand" href="index.html">
            <img class="brand-logo" src="images/unifind-logo.svg" alt="UniFind logo">
            <span>UniFind <span class="brand-sub">${t('brandSub')}</span></span>
          </a>
          ${isAdvisor && page === 'advisor-dashboard' ? '<div id="advisor-header-tabs" class="advisor-header-tabs"></div>' : ''}
          <nav class="nav-links ${isAdmin ? 'admin-nav-links' : ''}" id="primary-nav">
            ${navItems.map(([href, label, key]) => `<a href="${href}" class="${(isAdmin ? key === `admin-${adminTab}` : page === key) ? 'active' : ''}">${label}</a>`).join('')}
          </nav>
          <div class="nav-auth">
            <div class="lang-switch" role="group" aria-label="Language switcher">
              <button type="button" data-lang="en" class="${lang === 'en' ? 'active' : ''}">EN</button>
              <button type="button" data-lang="mm" class="${lang === 'mm' ? 'active' : ''}">MM</button>
            </div>
            ${currentUser ? `
              <button type="button" id="btn-header-logout" class="btn btn-outline btn-sm">${t('navLogout')}</button>
            ` : `
              <a href="login.html" class="btn btn-primary btn-sm ${page === 'login' ? 'active' : ''}">${t('navLogin')}</a>
            `}
            ${navItems.length ? '<button type="button" id="mobile-toggle" class="btn btn-outline mobile-toggle" style="padding:6px 12px;">Menu</button>' : ''}
          </div>
        </div>
      </header>`;

    header.querySelectorAll('[data-lang]').forEach(btn => { btn.onclick = () => setLang(btn.dataset.lang); });
    const logoutBtn = $('#btn-header-logout');
    if (logoutBtn && U.store) logoutBtn.onclick = () => { U.store.logout(); location.href = 'index.html'; };
    const toggle = $('#mobile-toggle');
    const primaryNav = $('#primary-nav');
    if (toggle && primaryNav) {
      const setOpen = (open) => {
        primaryNav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
      };
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', 'primary-nav');
      toggle.onclick = () => setOpen(!primaryNav.classList.contains('open'));
      // Close the dropdown with Escape or by clicking outside it (bound once per page).
      if (!window.__unifindMenuBound) {
        window.__unifindMenuBound = true;
        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return;
          const n = $('#primary-nav'), t = $('#mobile-toggle');
          if (n && n.classList.contains('open')) {
            n.classList.remove('open');
            if (t) { t.setAttribute('aria-expanded', 'false'); t.focus(); }
          }
        });
        document.addEventListener('click', (e) => {
          const n = $('#primary-nav'), t = $('#mobile-toggle');
          if (!n || !n.classList.contains('open')) return;
          if (n.contains(e.target) || (t && t.contains(e.target))) return;
          n.classList.remove('open');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    }
  }

  function renderFooter() {
    const footer = $('#site-footer');
    if (!footer) return;
    footer.innerHTML = `
      <footer class="footer">
        <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;">
          <div><strong>© 2026 UniFind</strong> · ${t('brandSub')}</div>
          <div><a href="agency.html">${t('navAgency')}</a> · ${t('verifyDisclaimer')} · <a href="images/ATTRIBUTION.txt">${getLang() === 'mm' ? 'ဓာတ်ပုံရင်းမြစ်' : 'Photo credits'}</a></div>
        </div>
      </footer>`;
  }

  function uniCardHtml(u0) {
    const u = tU(u0);
    const lang = getLang();
    const saved = isFav('university', u.id);
    return `<article class="card">
      <div class="card-img uni-campus-photo"><img src="${u.image}" alt="${u.name} campus" loading="lazy"><span>${u.short}</span></div>
      <div class="card-body">
        <small style="color:var(--primary);font-weight:700;">${tC(u.country)} • ${u.city}</small>
        <h3>${u.name}</h3>
        <p style="font-size:0.9rem;margin:0 0 12px;">${u.description}</p>
        <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn-primary" href="details.html?type=university&id=${u.id}">${lang === 'mm' ? 'အသေးစိတ်' : 'Details'}</a>
          <button type="button" class="btn btn-outline" data-fav-btn="university:${u.id}">${saved ? (lang === 'mm' ? 'သိမ်းပြီး' : 'Saved') : (lang === 'mm' ? 'သိမ်းမည်' : 'Save')}</button>
        </div>
      </div>
    </article>`;
  }

  function schCardHtml(s0) {
    const s = tS(s0);
    const lang = getLang();
    const saved = isFav('scholarship', s.id);
    return `<article class="card">
      <div class="card-body">
        <small style="color:var(--secondary);font-weight:700;">${tC(s.country)} • ${s.level}</small>
        <h3>${s.name}</h3>
        <p style="font-size:0.86rem;font-weight:600;color:var(--navy);margin:0 0 8px;">${s.provider}</p>
        <p style="font-size:0.9rem;margin:0 0 12px;">${s.description}</p>
        ${s.relatedUniversityIds?.length ? `<p class="eligible-schools"><strong>${lang === 'mm' ? 'ဆက်စပ်တက္ကသိုလ်များ:' : 'Possible universities:'}</strong> ${s.relatedUniversityIds.map(id => U.universities.find(u => u.id === id)).filter(Boolean).map(u => tU(u).short).join(', ')}<br><small>${lang === 'mm' ? 'တက္ကသိုလ်နှင့် ဌာန ပါဝင်မှုကို လက်ရှိခေါ်ယူမှုတွင် ထပ်မံစစ်ဆေးပါ။' : 'Check the current call to confirm the university and department participate.'}</small></p>` : ''}
        <div style="font-size:0.84rem;background:var(--surface-alt);padding:10px 12px;border-radius:10px;margin-bottom:14px;">
          <div><strong>${lang === 'mm' ? 'ထောက်ပံ့မှု:' : 'Funding:'}</strong> ${s.amount}</div>
          <div><strong>${lang === 'mm' ? 'အချိန်:' : 'Timing:'}</strong> ${s.deadline}</div>
        </div>
        <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn-primary" href="details.html?type=scholarship&id=${s.id}">${lang === 'mm' ? 'အသေးစိတ်' : 'Details'}</a>
          <button type="button" class="btn btn-outline" data-fav-btn="scholarship:${s.id}">${saved ? (lang === 'mm' ? 'သိမ်းပြီး' : 'Saved') : (lang === 'mm' ? 'သိမ်းမည်' : 'Save')}</button>
        </div>
      </div>
    </article>`;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-btn]');
    if (!btn) return;
    const [type, id] = btn.dataset.favBtn.split(':');
    toggleFav(type, id);
  });

  function renderHome() {
    const fu = $('#featured-unis');
    const fs = $('#featured-scholarships');
    const uc = $('#stat-uni-count');
    const sc = $('#stat-sch-count');
    // Featured picks: mix Japan + South Korea so both countries are visible
    const mix = (list, field) => {
      const first = list[0];
      const alt = list.find(x => x && first && x[field] !== first[field]);
      const third = list.find(x => x && first && x !== first && x[field] === first[field]);
      return [first, alt || list[1], third || list[2]].filter(Boolean).slice(0, 3);
    };
    if (fu) { fu.innerHTML = mix(U.universities, 'country').map(uniCardHtml).join(''); }
    if (fs) fs.innerHTML = mix(U.scholarships, 'country').map(schCardHtml).join('');
    if (uc) uc.textContent = U.universities.length;
    if (sc) sc.textContent = U.scholarships.length;
    const searchForm = $('#home-search-form');
    if (searchForm) {
      let searchType = 'universities';
      searchForm.querySelectorAll('[data-search-type]').forEach(btn => {
        btn.onclick = () => {
          searchType = btn.dataset.searchType;
          searchForm.querySelectorAll('[data-search-type]').forEach(option => {
            const active = option === btn;
            option.classList.toggle('active', active);
            option.setAttribute('aria-pressed', String(active));
          });
          const input = $('#home-search-input');
          if (input) input.placeholder = searchType === 'scholarships'
            ? (getLang() === 'mm' ? 'ပညာသင်ဆု၊ ပံ့ပိုးသူ သို့မဟုတ် နိုင်ငံ ရှာရန်...' : 'Search scholarships, providers, or countries...')
            : t('searchPlaceholder');
        };
      });
      searchForm.onsubmit = (e) => {
        e.preventDefault();
        const q = ($('#home-search-input')?.value || '').trim();
        location.href = `browse.html?type=${searchType}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
      };
    }
  }

  function renderBrowse() {
    const grid = $('#browse-grid');
    const qInput = $('#browse-q');
    const cSelect = $('#browse-country');
    const lSelect = $('#browse-level');
    if (!grid) return;

    const isSch = new URLSearchParams(location.search).get('type') === 'scholarships';
    const titleEl = $('#browse-title');
    if (titleEl) titleEl.textContent = isSch ? (getLang() === 'mm' ? 'ပညာသင်ဆုများ ရှာဖွေရန်' : 'Explore Scholarships') : (getLang() === 'mm' ? 'တက္ကသိုလ်များ ရှာဖွေရန်' : 'Explore Universities');
    document.querySelectorAll('[data-browse-type]').forEach(tab => {
      const active = tab.dataset.browseType === (isSch ? 'scholarships' : 'universities');
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-current', active ? 'page' : 'false');
    });

    if (cSelect) {
      const prevCountry = cSelect.value;
      const sourceList = isSch ? U.scholarships : U.universities;
      const countries = [...new Set(sourceList.map(x => x.country).filter(Boolean))];
      cSelect.innerHTML = `<option value="">${getLang() === 'mm' ? 'နိုင်ငံအားလုံး' : 'All Countries'}</option>` + countries.map(cn => `<option value="${cn}">${tC(cn)}</option>`).join('');
      if (countries.includes(prevCountry)) cSelect.value = prevCountry;
    }

    const params = new URLSearchParams(location.search);
    if (qInput && params.get('q') && !qInput.dataset.init) { qInput.value = params.get('q'); qInput.dataset.init = '1'; }

    const draw = () => {
      const q = (qInput?.value || '').trim().toLowerCase();
      const c = cSelect?.value || '';
      const l = lSelect?.value || '';
      if (isSch) {
        const list = U.scholarships.filter(s => (!c || s.country === c) && (!l || (s.level || '').includes(l)) && (!q || hayS(s).includes(q)));
        grid.innerHTML = list.length ? list.map(schCardHtml).join('') : `<p>${getLang() === 'mm' ? 'ကိုက်ညီသော ပညာသင်ဆုများ မတွေ့ပါ။' : 'No matching scholarships found.'}</p>`;
      } else {
        const list = U.universities.filter(u => (!c || u.country === c) && (!l || (u.level || '').includes(l)) && (!q || hayU(u).includes(q)));
        grid.innerHTML = list.length ? list.map(uniCardHtml).join('') : `<p>${getLang() === 'mm' ? 'ကိုက်ညီသော တက္ကသိုလ်များ မတွေ့ပါ။' : 'No matching universities found.'}</p>`;
      }
    };
    [qInput, cSelect, lSelect].forEach(el => { if (el) { el.oninput = draw; el.onchange = draw; } });
    draw();
  }

  function renderDetails() {
    const container = $('#detail-container');
    if (!container) return;
    const params = new URLSearchParams(location.search);
    const type = params.get('type') || 'university';
    const id = params.get('id');
    const lang = getLang();

    if (type === 'scholarship') {
      const s = tS(U.scholarships.find(x => x.id === id) || U.scholarships[0]);
      if (!s) return;
      const benefits = Array.isArray(s.benefits) ? s.benefits : [];
      const eligibility = Array.isArray(s.eligibility) ? s.eligibility : [];
      container.innerHTML = `
        <div class="card" style="padding:28px;">
          <small style="color:var(--secondary);font-weight:700;">${tC(s.country)} • ${s.level}</small>
          <h1 style="margin:6px 0 12px;">${s.name}</h1>
          <p><strong>${s.provider}</strong> - ${s.description}</p>
          <p><strong>${lang === 'mm' ? 'ထောက်ပံ့မှု:' : 'Funding:'}</strong> ${s.amount}<br>
             <strong>${lang === 'mm' ? 'အချိန်:' : 'Timing:'}</strong> ${s.deadline}<br>
             <strong>${lang === 'mm' ? 'လျှောက်လွှာ:' : 'Application:'}</strong> ${s.application}</p>
          ${benefits.length ? `<h3>${lang === 'mm' ? 'အကျိုးခံစားခွင့်များ' : 'Benefits'}</h3><ul>${benefits.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
          ${eligibility.length ? `<h3>${lang === 'mm' ? 'အရည်အချင်းများ' : 'Eligibility Requirements'}</h3><ul>${eligibility.map(el => `<li>${el}</li>`).join('')}</ul>` : ''}
          ${s.sourceNote ? `<p style="background:var(--warn-bg);color:var(--warn-text);padding:12px 14px;border-radius:12px;">${s.sourceNote}</p>` : ''}
          ${s.relatedUniversityIds?.length ? `<h3>${lang === 'mm' ? 'ဆက်စပ်တက္ကသိုလ်များ' : 'Possible universities'}</h3><p>${s.relatedUniversityIds.map(id => U.universities.find(u => u.id === id)).filter(Boolean).map(u => `<a class="chip" href="details.html?type=university&id=${u.id}">${tU(u).name}</a>`).join(' ')}</p><p class="alert-box alert-info">${lang === 'mm' ? 'Scholarship ပေးအပ်မှုနှင့် သက်ဆိုင်ရာ ဌာန ပါဝင်မှုကို လက်ရှိတရားဝင်ခေါ်ယူမှုတွင် အတည်ပြုပါ။' : 'Confirm university, department, and award eligibility in the current official call.'}</p>` : ''}
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
            <a class="btn btn-primary" href="${s.website}" target="_blank" rel="noopener noreferrer">${t('officialSource')}</a>
            <a class="btn btn-outline" href="services.html?scholarship=${encodeURIComponent(s.id)}">${t('btnApplyServices')}</a>
          </div>
        </div>`;
    } else {
      const u = tU(U.universities.find(x => x.id === id) || U.universities[0]);
      if (!u) return;
      const programs = Array.isArray(u.programs) ? u.programs : [];
      const departments = Array.isArray(u.departments) ? u.departments : [];
      container.innerHTML = `
        <div class="card" style="padding:28px;">
          <div class="detail-logo-panel"><img src="${u.logo || 'images/university-logo-u1.png'}" alt="${u.name} official website icon" onerror="this.hidden=true"><span>${u.name}</span></div>
          <small style="color:var(--primary);font-weight:700;">${tC(u.country)} • ${u.city}</small>
          <h1 style="margin:6px 0 12px;">${u.name}</h1>
          <p>${u.overview || u.description}</p>
          <p><strong>${lang === 'mm' ? 'အဆင့်:' : 'Level:'}</strong> ${u.level}<br>
             <strong>${lang === 'mm' ? 'ဘာသာစကား:' : 'Language:'}</strong> ${u.language}<br>
             <strong>${lang === 'mm' ? 'တက်ရောက်ခ:' : 'Tuition:'}</strong> ${u.tuition || 'N/A'}<br>
             <strong>${lang === 'mm' ? 'ဘာသာရပ်များ:' : 'Programs:'}</strong> ${programs.join(', ')}</p>
          ${departments.length ? `<h3>${lang === 'mm' ? 'ဌာန/ကျောင်းများ' : 'Faculties / Departments'}</h3><div class="chip-list" style="margin-bottom:16px;">${departments.map(d => `<span class="chip">${d}</span>`).join('')}</div>` : ''}
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
            <a class="btn btn-primary" href="${u.website}" target="_blank" rel="noopener noreferrer">${t('officialSource')}</a>
            <a class="btn btn-outline" href="services.html?university=${encodeURIComponent(u.id)}">${t('btnApplyServices')}</a>
          </div>
        </div>`;
    }
  }

  function initEligibilityChecker() {
    const form = $('#eligibility-form');
    const out = $('#eligibility-result');
    if (!form || !out) return;
    const countrySelect = $('#f-country');
    if (countrySelect) {
      const prev = countrySelect.value;
      const schCountries = [...new Set(U.scholarships.map(s => s.country).filter(Boolean))];
      countrySelect.innerHTML = `<option value="">${getLang() === 'mm' ? 'နိုင်ငံ ရွေးချယ်ပါ' : 'Select country'}</option>` + schCountries.map(c => `<option value="${c}">${tC(c)}</option>`).join('');
      if (schCountries.includes(prev)) countrySelect.value = prev;
    }
    const jpQuestion = $('#japan-enrollment-question');
    const syncJapanQuestion = () => {
      if (jpQuestion && countrySelect) jpQuestion.hidden = countrySelect.value !== 'Japan';
    };
    if (countrySelect) {
      countrySelect.addEventListener('change', syncJapanQuestion);
      syncJapanQuestion();
    }

    const runEval = (e) => {
      if (e) e.preventDefault();
      const fd = Object.fromEntries(new FormData(form));
      if (!fd.country || !fd.degreeLevel) return;
      const lang = getLang();
      const gpa = parseFloat(fd.gpa || '0');
      const nationality = (fd.nationality || '').trim().toLowerCase();
      const enrolledJapan = fd.enrolledJapan === 'yes';

      const evaluated = U.scholarships.filter(s => s.country === fd.country).map(s => {
        const met = [];
        const unmet = [];
        met.push(lang === 'mm' ? `ရွေးချယ်ထားသော နိုင်ငံ (${tC(s.country)}) နှင့် ကိုက်ညီသည်` : `Destination country matches (${s.country})`);
        if (s.level.includes(fd.degreeLevel)) met.push(lang === 'mm' ? `ဘွဲ့အဆင့် (${fd.degreeLevel}) ကိုက်ညီသည်` : `Supports desired degree level (${fd.degreeLevel})`);
        else unmet.push(lang === 'mm' ? `ဒီပရိုဂရမ်သည် ${tS(s).level} အတွက် ဖြစ်သည်` : `Program is for ${s.level} (you selected ${fd.degreeLevel})`);

        if ((s.country === 'Japan' && nationality === 'japanese') || (s.country === 'South Korea' && nationality === 'korean')) {
          unmet.push(lang === 'mm' ? 'နိုင်ငံသား လိုအပ်ချက် မကိုက်ညီနိုင်ပါ' : 'Requires non-domestic (international) citizenship');
        } else if (nationality) {
          met.push(lang === 'mm' ? `နိုင်ငံသား (${fd.nationality}) ကို စစ်ဆေးပြီး` : `Citizenship checked (${fd.nationality})`);
        }

        const requiresJapanEnrollment = (s.eligibility || []).some(x => /enrolled.*japan/i.test(x)) || /jasso/i.test(s.name);
        if (requiresJapanEnrollment) {
          if (enrolledJapan) met.push(lang === 'mm' ? 'ဂျပန်တွင် အချိန်ပြည့် တက်ရောက်နေသည်' : 'Currently enrolled full-time in Japan');
          else unmet.push(lang === 'mm' ? 'ဤဆုအတွက် ဂျပန်တက္ကသိုလ်တွင် အချိန်ပြည့် တက်ရောက်နေရန် လိုအပ်နိုင်သည်' : 'May require full-time enrollment at a Japanese institution');
        }

        if (gpa > 0) {
          met.push(lang === 'mm' ? `GPA ${gpa} ကို မှတ်တမ်းတင်ပြီးပါပြီ။ အမှတ်လိုအပ်ချက်ကို ဆုတစ်ခုချင်းစီအတွက် စစ်ဆေးပါ။` : `GPA (${gpa}/4.0) recorded; the required threshold varies by award`);
        }

        if (fd.english && fd.english !== 'none') met.push(lang === 'mm' ? `ဘာသာစကား အရည်အချင်း: ${fd.english}` : `Language proficiency noted (${fd.english})`);
        else unmet.push(lang === 'mm' ? 'ဘာသာစကား အရည်အချင်း (IELTS/TOEFL/JLPT/TOPIK) လိုအပ်နိုင်သည်' : 'Language proficiency proof may be required (IELTS/TOEFL/JLPT/TOPIK)');

        return { scholarship: s, met, unmet, isStrongMatch: unmet.length === 0 };
      }).sort((a, b) => a.unmet.length - b.unmet.length);

      out.innerHTML = evaluated.map(({ scholarship: raw, met, unmet, isStrongMatch }) => {
        const s = tS(raw);
        return `
        <article class="card" style="padding:20px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:12px;flex-wrap:wrap;">
            <div>
              <small style="color:var(--primary);font-weight:700;">${tC(s.country)} • ${s.level}</small>
              <h3 style="margin:4px 0;">${s.name}</h3>
              <p style="margin:0;font-size:0.88rem;">${s.provider} • <strong>${s.amount}</strong></p>
            </div>
            <span class="match-score-pill ${isStrongMatch ? 'match-high' : 'match-partial'}">${isStrongMatch ? (lang === 'mm' ? 'အကြိုစစ်ဆေးမှုတွင် ကိုက်ညီ' : 'No listed blockers') : (lang === 'mm' ? 'ထပ်မံစစ်ဆေးရန်' : 'Review listed requirements')}</span>
          </div>
          <div class="criteria-box">
            <div class="criteria-col met"><strong>${t('metLabel')} (${met.length})</strong><ul style="margin:8px 0 0;padding-left:18px;">${met.map(x => `<li>${x}</li>`).join('')}</ul></div>
            <div class="criteria-col unmet"><strong>${t('unmetLabel')} (${unmet.length})</strong><ul style="margin:8px 0 0;padding-left:18px;">${unmet.length ? unmet.map(x => `<li>${x}</li>`).join('') : `<li>${lang === 'mm' ? 'ထင်ရှားသော အတားအဆီး မတွေ့ပါ' : 'No major blockers detected'}</li>`}</ul></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="btn btn-primary" href="details.html?type=scholarship&id=${s.id}">${lang === 'mm' ? 'အသေးစိတ် ကြည့်ရန်' : 'View Details'}</a>
            <a class="btn btn-outline" href="${s.website}" target="_blank" rel="noopener noreferrer">${t('officialSource')}</a>
          </div>
        </article>`;
      }).join('');
    };

    form.onsubmit = runEval;
    const resetBtn = $('#btn-reset-elig');
    if (resetBtn) resetBtn.onclick = () => { form.reset(); out.innerHTML = ''; };
  }

  function initCompare() {
    const listEl = $('#compare-list');
    const tableWrap = $('#compare-result-wrap');
    const compareNowBtn = $('#btn-compare-now');
    const clearBtn = $('#btn-clear-compare');
    const countBadge = $('#compare-selected-count');
    if (!listEl || !tableWrap || !compareNowBtn) return;
    let activeType = 'universities';
    let selectedIds = [];
    const updateBar = () => { if (countBadge) countBadge.textContent = `${selectedIds.length} / 3`; compareNowBtn.disabled = selectedIds.length < 2; };

    const drawCards = () => {
      const lang = getLang();
      const items = (activeType === 'universities' ? U.universities.map(tU) : U.scholarships.map(tS));
      listEl.innerHTML = items.map(item => {
        const checked = selectedIds.includes(item.id);
        const sub = activeType === 'universities' ? `${tC(item.country)} • ${item.city} • ${item.level}` : `${tC(item.country)} • ${item.level} • ${item.provider}`;
        return `<label class="card" style="padding:16px;cursor:pointer;border-color:${checked ? 'var(--primary)' : 'var(--line)'};">
          <div style="display:flex;gap:12px;align-items:flex-start;">
            <input type="checkbox" value="${item.id}" ${checked ? 'checked' : ''} style="margin-top:4px;">
            <div><strong>${item.name}</strong><div style="font-size:0.84rem;color:var(--muted);margin-top:4px;">${sub}</div></div>
          </div></label>`;
      }).join('');
      listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.onchange = () => {
          if (cb.checked) {
            if (selectedIds.length >= 3) { cb.checked = false; toast(lang === 'mm' ? 'အများဆုံး ၃ ခုသာ ရွေးနိုင်ပါသည်။' : 'Select up to 3 items.', 'error'); return; }
            selectedIds.push(cb.value);
          } else { selectedIds = selectedIds.filter(id => id !== cb.value); }
          updateBar();
        };
      });
      updateBar();
    };

    document.querySelectorAll('[data-compare-tab]').forEach(tab => {
      tab.onclick = () => {
        document.querySelectorAll('[data-compare-tab]').forEach(tEl => tEl.classList.remove('active'));
        tab.classList.add('active');
        activeType = tab.dataset.compareTab; selectedIds = [];
        tableWrap.style.display = 'none'; tableWrap.innerHTML = ''; drawCards();
      };
    });

    compareNowBtn.onclick = () => {
      const lang = getLang();
      if (selectedIds.length < 2) return;
      if (activeType === 'universities') {
        const unis = selectedIds.map(id => U.universities.find(u => u.id === id)).filter(Boolean).map(tU);
        const rows = [
          [lang === 'mm' ? 'တည်နေရာ' : 'Location', u => `${tC(u.country)} - ${u.city}`],
          [lang === 'mm' ? 'ဘွဲ့အဆင့်' : 'Degree Programs', u => u.level],
          [lang === 'mm' ? 'ဘာသာရပ်များ' : 'Courses / Majors', u => (u.programs || []).join(', ')],
          [lang === 'mm' ? 'ဘာသာစကား' : 'Language', u => u.language],
          [lang === 'mm' ? 'တက်ရောက်ခ' : 'Tuition Fees', u => u.tuition || 'N/A'],
          [lang === 'mm' ? 'သင်တန်းကာလ' : 'Study Duration', u => u.studyDuration || (lang === 'mm' ? 'တရားဝင်ဝက်ဘ်ဆိုက်တွင် စစ်ဆေးပါ' : 'Check official website')],
          [lang === 'mm' ? 'တရားဝင်ဝက်ဘ်ဆိုက်' : 'Official Website', u => `<a href="${u.website}" target="_blank" rel="noopener noreferrer">${t('officialSource')}</a>`]
        ];
        tableWrap.innerHTML = `<table class="compare-table"><thead><tr><th>${lang === 'mm' ? 'နှိုင်းယှဉ်ချက်' : 'Criteria'}</th>${unis.map(u => `<th>${u.name}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, fn]) => `<tr><th>${label}</th>${unis.map(u => `<td>${fn(u)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      } else {
        const schs = selectedIds.map(id => U.scholarships.find(s => s.id === id)).filter(Boolean).map(tS);
        const rows = [
          [lang === 'mm' ? 'နိုင်ငံ' : 'Study Country', s => tC(s.country)],
          [lang === 'mm' ? 'ပံ့ပိုးသူ' : 'Provider', s => s.provider],
          [lang === 'mm' ? 'ဘွဲ့အဆင့်' : 'Degree Level', s => s.level],
          [lang === 'mm' ? 'ထောက်ပံ့မှု' : 'Funding Coverage', s => s.amount],
          [lang === 'mm' ? 'အကျိုးခံစားခွင့်များ' : 'Benefits', s => `<ul style="margin:0;padding-left:16px;">${(s.benefits || []).map(b => `<li>${b}</li>`).join('')}</ul>`],
          [lang === 'mm' ? 'အရည်အချင်းများ' : 'Eligibility Requirements', s => `<ul style="margin:0;padding-left:16px;">${(s.eligibility || []).map(e => `<li>${e}</li>`).join('')}</ul>`],
          [lang === 'mm' ? 'အချိန်ကာလ' : 'Application Timing', s => s.deadline],
          [lang === 'mm' ? 'လျှောက်လွှာနည်းလမ်း' : 'Application Route', s => s.application],
          [lang === 'mm' ? 'တရားဝင်လင့်ခ်' : 'Official Link', s => `<a href="${s.website}" target="_blank" rel="noopener noreferrer">${t('officialSource')}</a>`]
        ];
        tableWrap.innerHTML = `<table class="compare-table"><thead><tr><th>${lang === 'mm' ? 'နှိုင်းယှဉ်ချက်' : 'Criteria'}</th>${schs.map(s => `<th>${s.name}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, fn]) => `<tr><th>${label}</th>${schs.map(s => `<td>${fn(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      }
      tableWrap.style.display = 'block';
      tableWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (clearBtn) clearBtn.onclick = () => { selectedIds = []; tableWrap.style.display = 'none'; tableWrap.innerHTML = ''; drawCards(); };
    drawCards();
  }

  function renderFavorites() {
    const fu = $('#fav-unis');
    const fs = $('#fav-scholarships');
    if (!fu || !fs) return;
    const favs = store.get('unifind-favorites', []);
    const unis = favs.filter(x => x.startsWith('university:')).map(x => U.universities.find(u => u.id === x.split(':')[1])).filter(Boolean);
    const schs = favs.filter(x => x.startsWith('scholarship:')).map(x => U.scholarships.find(s => s.id === x.split(':')[1])).filter(Boolean);
    fu.innerHTML = unis.length ? unis.map(uniCardHtml).join('') : '<p>No saved universities yet.</p>';
   
    fs.innerHTML = schs.length ? schs.map(schCardHtml).join('') : '<p>No saved scholarships yet.</p>';
  }

  function renderProfile() {
    const form = $('#profile-form');
    if (!form) return;
    const saved = store.get('unifind-profile', {});
    Object.entries(saved).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
    const dashboardLink = $('#profile-dashboard-link');
    if (dashboardLink) dashboardLink.textContent = getLang() === 'mm' ? 'ကျောင်းသား Dashboard သို့သွားရန်' : 'Open Student Dashboard';
    form.onsubmit = (e) => { e.preventDefault(); store.set('unifind-profile', Object.fromEntries(new FormData(form))); toast(getLang() === 'mm' ? 'ပရိုဖိုင်ကို သိမ်းပြီးပါပြီ။' : 'Profile saved locally.', 'success'); };
  }

  function renderApp() {
    if (U.store && U.store.syncCatalog) U.store.syncCatalog();
    // The browser storage catalog predates these presentation-only routes.
    // Reattach them after catalog sync so scholarship cards keep their links.
    (U.scholarships || []).forEach(s => {
      s.relatedUniversityIds = (U.candidateUniversityRoutes && U.candidateUniversityRoutes[s.id]) || [];
    });
    if (location.pathname.endsWith('browse.html') || document.body.dataset.page === 'universities' || document.body.dataset.page === 'scholarships') {
      const typeParam = new URLSearchParams(location.search).get('type');
      if (location.pathname.endsWith('browse.html')) document.body.dataset.page = (typeParam === 'scholarships') ? 'scholarships' : 'universities';
    }
    const page = document.body.dataset.page;
    const signedInUser = U.store ? U.store.getCurrentUser() : null;
    if (page === 'home' && signedInUser?.role === 'admin') {
      location.replace('admin-dashboard.html');
      return;
    }
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    renderHeader();
    renderFooter();
    if (page === 'home') renderHome();
    if (page === 'universities' || page === 'scholarships') renderBrowse();
    if (page === 'details') renderDetails();
    if (page === 'eligibility') initEligibilityChecker();
    if (page === 'compare') initCompare();
    if (page === 'favorites') renderFavorites();
    if (page === 'profile') renderProfile();
    if (typeof U.renderPortalPage === 'function') U.renderPortalPage(page);
  }

  U.renderApp = renderApp;
  U.getLang = getLang;
  document.addEventListener('DOMContentLoaded', renderApp);
})();



