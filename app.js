/* Komarock Modern Healthcare: improved UI web app.
   Same pages and order as the original site; each page lives at #/<original-slug>. */
(function () {
  'use strict';

  const { items, branches } = window.KMH;
  const clinics = items.filter(i => i.kind === 'clinic');
  const services = items.filter(i => i.kind === 'service');
  const bySlug = Object.fromEntries(items.map(i => [i.slug, i]));
  const branchBySlug = Object.fromEntries(branches.map(b => [b.slug, b]));
  const main = document.getElementById('main');
  const SITE = 'Komarock Modern Healthcare';
  const EMAIL = 'info@komarockmodernhealthcare.co.ke';

  // Clinics and services featured on the home page (as on the live site)
  const HOME_SERVICES = ['nbu', 'ctscan', 'dialysis'];
  const HOME_CLINICS = ['general-surgeon', 'dermatology', 'cardiology'];

  const ICON = {
    phone: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    chat: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    pin: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    search: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    map: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>',
    mail: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  };

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const intl = phone => '254' + phone.replace(/^0/, '');
  const tel = phone => 'tel:+' + intl(phone);
  const prettyPhone = p => p.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
  const wa = (phone, text) => 'https://wa.me/' + intl(phone) + (text ? '?text=' + encodeURIComponent(text) : '');
  const mapsLink = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const mapsEmbed = q => 'https://maps.google.com/maps?hl=en&q=' + encodeURIComponent(q) + '&z=13&output=embed';
  const listLabel = kind => (kind === 'clinic' ? 'Our Clinics' : 'Services');
  const listRoute = kind => (kind === 'clinic' ? 'clinics' : 'services');
  const itemTitle = i => (i.kind === 'clinic' && !/clinic$/i.test(i.name) ? i.name + ' Clinic' : i.name);

  function hero(title, crumbs, sub) {
    const trail = crumbs
      ? `<nav class="breadcrumb" aria-label="Breadcrumb"><div class="container"><ol>
          <li><a href="#/home">Home</a></li>
          ${crumbs.map((c, n) => n === crumbs.length - 1
            ? `<li><span aria-current="page">${esc(c.label)}</span></li>`
            : `<li>${c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : esc(c.label)}</li>`).join('')}
        </ol></div></nav>` : '';
    return `<section class="page-hero"><div class="container">
        <h1 class="page-title">${esc(title)}</h1>${sub ? `<span class="page-sub">${esc(sub)}</span>` : ''}
      </div></section>${trail}`;
  }

  function card(i) {
    return `<article class="card hover-box">
      <div class="card-top">
        <span class="icon-wrap"><img src="${i.img}" alt="" width="56" height="56" loading="lazy"></span>
        <h3>${esc(i.name)}${i.full ? `<span class="card-full">${esc(i.full)}</span>` : ''}</h3>
      </div>
      <p>${esc(i.summary)}</p>
      <a class="btn btn-sm stretch" href="#/${i.slug}">More about ${esc(i.name)}<span class="visually-hidden"> ${i.kind}</span></a>
    </article>`;
  }

  // ---------- pages ----------
  function pageHome() {
    const feat = s => s.map(x => card(bySlug[x])).join('');
    return `
    <section class="page-hero home-hero"><div class="container">
      <h1 class="page-title typing" aria-label="Your Pillars To Better Health" data-typing="Your Pillars To Better Health"><span class="ghost" aria-hidden="true">Your Pillars To Better Health</span><span aria-hidden="true"><span data-typed></span><i class="caret"></i></span></h1>
      <p class="hero-text">Personalized, affordable, all-round health care, open 24 hours at our Komarock, Utawala, Kathwana and Chuka branches.</p>
      <div class="hero-actions">
        <button class="btn" data-call>${ICON.phone} Call us</button>
        <a class="btn btn-outline" href="#/contact">${ICON.pin} Find a branch</a>
      </div>
    </div>
    <button class="scroll-cue" data-scroll-to="pillars" aria-label="Scroll to vision, mission and core values"
      style="background:none;cursor:pointer"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
    </section>

    <section class="section section-bg" id="pillars" aria-labelledby="pillars-h">
      <div class="container">
        <h2 id="pillars-h" class="visually-hidden">Vision, mission and core values</h2>
        <div class="pillars">
          <div class="pillar hover-box" tabindex="0"><span class="icon-wrap"><img src="img/vision.png" alt="" width="64" height="64"></span><h3>Vision</h3>
            <p>A personalized, affordable, all-round health care provider.</p></div>
          <div class="pillar hover-box" tabindex="0"><span class="icon-wrap"><img src="img/mission.png" alt="" width="64" height="64"></span><h3>Mission</h3>
            <p>To provide outstanding health care services through highly skilled competent personnel and modern technology.</p></div>
          <div class="pillar hover-box" tabindex="0"><span class="icon-wrap"><img src="img/core-values.png" alt="" width="64" height="64"></span><h3>Core Values</h3>
            <ul><li>Timeliness and Effectiveness</li><li>Professionalism and Integrity</li><li>Diversity and Inclusivity</li><li>Compassion</li></ul></div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="svc-h">
      <div class="container">
        <div class="section-head"><h2 id="svc-h">Our Services at a Glance</h2>
          <a class="btn btn-outline" href="#/services">View all ${services.length} services</a></div>
        <div class="cards">${feat(HOME_SERVICES)}</div>
      </div>
    </section>

    <section class="section section-bg" aria-labelledby="cl-h">
      <div class="container">
        <div class="section-head"><h2 id="cl-h">Our Clinics</h2>
          <a class="btn btn-outline" href="#/clinics">View all ${clinics.length} clinics</a></div>
        <div class="cards">${feat(HOME_CLINICS)}</div>
      </div>
    </section>`;
  }

  function pageAbout() {
    return hero('About Us', [{ label: 'About' }]) + `
    <section class="section section-bg"><div class="container">
      <div class="section-head"><div><h2>Our story</h2>
        <p class="lead">KMH was started in 2006 as a small outpatient clinic in Komarock. Today it runs four 24-hour branches in Nairobi and Tharaka Nithi County.</p></div></div>
      ${branches.map(b => `
        <article class="branch-block split hover-box">
          <img src="${b.img}" alt="${esc(b.name)} branch building" width="300" height="300" loading="lazy">
          <div>
            <h3>${esc(b.name)} Branch</h3>
            <ul class="facts">${b.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
            <p>${esc(b.about)}</p>
            <a class="btn btn-sm" href="#/${b.slug}">More about ${esc(b.name)} Branch</a>
          </div>
        </article>`).join('')}
    </div></section>`;
  }

  function pageList(kind) {
    const list = kind === 'clinic' ? clinics : services;
    const noun = kind === 'clinic' ? 'clinics' : 'services';
    const lead = kind === 'clinic'
      ? 'Our specialist clinics run at our branches. Choose a clinic to see what it treats and to call us.'
      : 'Inpatient, outpatient, critical care and diagnostic services. Choose a service to learn more and to call us.';
    return hero(listLabel(kind), [{ label: listLabel(kind) }]) + `
    <section class="section section-bg"><div class="container">
      <p class="lead" style="margin-bottom:20px">${lead}</p>
      <div class="search-row">
        <div class="search">${ICON.search}
          <label for="filter" class="visually-hidden">Search ${noun}</label>
          <input id="filter" type="search" placeholder="Search ${noun}, e.g. ${kind === 'clinic' ? 'dental, heart, skin' : 'scan, kidney, X-ray'}" autocomplete="off">
        </div>
        <p class="result-count" aria-live="polite" data-count>Showing all ${list.length} ${noun}</p>
      </div>
      <div class="cards" data-cards>${list.map(card).join('')}</div>
      <div class="empty" data-empty hidden>
        <h3>No ${noun} match “<span data-term></span>”</h3>
        <p>Try another word, or call us and we will direct you.</p>
        <div class="actions" style="justify-content:center"><button class="btn btn-outline" data-clear>Clear search</button>
          <button class="btn" data-call>${ICON.phone} Call us</button></div>
      </div>
    </div></section>`;
  }

  function pageDetail(i) {
    const others = (i.kind === 'clinic' ? clinics : services).filter(x => x.slug !== i.slug);
    const body = i.body.map(b => b.t === 'ul'
      ? `<ul>${b.items.map(li => `<li>${rich(li)}</li>`).join('')}</ul>`
      : b.t === 'h' ? `<h3>${rich(b.x)}</h3>` : `<p>${rich(b.x)}</p>`).join('');
    const ask = `Hello, I would like to ask about ${itemTitle(i)} at Komarock Modern Healthcare.`;
    return hero(itemTitle(i), [{ label: listLabel(i.kind), href: '#/' + listRoute(i.kind) }, { label: i.name }], i.full) + `
    <section class="section section-bg"><div class="container">
      <div class="detail">
        <article class="detail-main">
          <div class="detail-intro">
            <img src="${i.img}" alt="" width="120" height="120">
            <h2>${esc(i.name)}${i.full ? `<span class="card-full" style="font-size:15px">${esc(i.full)}</span>` : ''}</h2>
          </div>
          ${body}
        </article>
        <aside class="detail-aside">
          <div class="contact-card">
            <h2>Talk to us about ${esc(i.name)}</h2>
            <label for="branch-pick">Choose a branch</label>
            <select id="branch-pick" data-branch-pick>
              ${branches.map(b => `<option value="${b.slug}">${esc(b.name)} (${prettyPhone(b.phone)})</option>`).join('')}
            </select>
            <a class="btn" data-pick-call href="${tel(branches[0].phone)}">${ICON.phone} Call ${esc(branches[0].name)}</a>
            <a class="btn btn-whatsapp" data-pick-wa data-ask="${esc(ask)}" href="${wa(branches[0].phone, ask)}" target="_blank" rel="noopener">${ICON.chat} Chat on WhatsApp</a>
            <small>All branches are open 24 hours.</small>
          </div>
        </aside>
      </div>
      <h2 style="font-size:22px;margin-top:40px">Other ${i.kind === 'clinic' ? 'clinics' : 'services'}</h2>
      <ul class="chips">${others.map(o => `<li><a href="#/${o.slug}">${esc(o.name)}</a></li>`).join('')}</ul>
    </div></section>`;
  }

  function pageBranch(b) {
    return hero(b.name + ' Branch', [{ label: 'Our Branches' }, { label: b.name }]) + `
    <section class="section section-bg"><div class="container">
      <article class="branch-block split hover-box">
        <img src="${b.img}" alt="${esc(b.name)} branch building" width="300" height="300">
        <div>
          <ul class="info-list">
            <li>${ICON.pin}<span><strong>Address</strong>${esc(b.address)}</span></li>
            <li>${ICON.clock}<span><strong>Opening hours</strong>${esc(b.hours)}</span></li>
            <li>${ICON.phone}<span><strong>Phone</strong><a href="${tel(b.phone)}">${prettyPhone(b.phone)}</a></span></li>
          </ul>
          <div class="actions">
            <a class="btn" href="${tel(b.phone)}">${ICON.phone} Call ${esc(b.name)}</a>
            <a class="btn btn-whatsapp" href="${wa(b.phone)}" target="_blank" rel="noopener">${ICON.chat} WhatsApp</a>
            <a class="btn btn-outline" href="${mapsLink(b.map)}" target="_blank" rel="noopener">${ICON.map} Get directions</a>
          </div>
        </div>
      </article>
      <article class="branch-block hover-box">
        <h2>About the ${esc(b.name)} Branch</h2>
        <ul class="facts">${b.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <p>${esc(b.about)}</p>
        <iframe class="map" title="Map showing the ${esc(b.name)} branch" loading="lazy" src="${mapsEmbed(b.map)}"></iframe>
      </article>
    </div></section>`;
  }

  function pageCareers() {
    return hero('Careers', [{ label: 'Careers' }]) + `
    <section class="section section-bg"><div class="container">
      <div class="form-card hover-box" style="max-width:720px">
        <h2>Careers &amp; Opportunities</h2>
        <h3 style="font-size:19px">Current vacancies</h3>
        <p>There are no vacancies at the moment. Please check this page again later.</p>
        <div class="actions"><a class="btn btn-outline" href="#/about">Learn about KMH</a>
          <a class="btn btn-outline" href="#/contact">Contact us</a></div>
      </div>
    </div></section>`;
  }

  function pageContact() {
    const field = (id, label, type, opts = {}) => `
      <div class="field" data-field="${id}">
        <label for="${id}">${label} ${opts.required ? '<span class="req" aria-hidden="true">*</span>' : '<span class="optional">(optional)</span>'}</label>
        ${type === 'textarea'
          ? `<textarea id="${id}" name="${id}" ${opts.required ? 'required' : ''} placeholder="${opts.ph || ''}" aria-describedby="${id}-err"></textarea>`
          : type === 'select'
          ? `<select id="${id}" name="${id}"><option value="">Any branch</option>${branches.map(b => `<option>${esc(b.name)}</option>`).join('')}</select>`
          : `<input id="${id}" name="${id}" type="${type}" ${opts.required ? 'required' : ''} autocomplete="${opts.ac || 'off'}" placeholder="${opts.ph || ''}" aria-describedby="${id}-err">`}
        <p class="error" id="${id}-err">${opts.err || ''}</p>
      </div>`;
    return hero('Contact Us', [{ label: 'Contact' }]) + `
    <section class="section section-bg"><div class="container">
      <div class="contact-grid">
        <div>
          <h2>Contact information</h2>
          <p>All four branches are open 24 hours. Call the branch nearest to you.</p>
          <div class="branch-cards">
            ${branches.map(b => `
              <article class="branch-card hover-box">
                <h3>${esc(b.name)} Branch</h3>
                <p>${esc(b.address)}</p>
                <p><a href="${tel(b.phone)}"><strong>${prettyPhone(b.phone)}</strong></a> · ${esc(b.hours)}</p>
                <div class="actions">
                  <a class="btn" href="${tel(b.phone)}">${ICON.phone} Call</a>
                  <a class="btn btn-whatsapp" href="${wa(b.phone)}" target="_blank" rel="noopener">${ICON.chat} WhatsApp</a>
                  <a class="btn btn-outline" href="#/${b.slug}">Branch details</a>
                </div>
              </article>`).join('')}
            <article class="branch-card hover-box">
              <h3>Email</h3>
              <p class="email-line">${ICON.mail} <a href="mailto:${EMAIL}">${EMAIL}</a></p>
            </article>
          </div>
        </div>
        <div>
          <div class="form-card lift-box" data-form-wrap>
            <h2>Send us a message</h2>
            <p>Fields marked <span class="req">*</span> are required.</p>
            <form novalidate data-contact>
              <div class="form-row">
                ${field('fname', 'First name', 'text', { required: true, ac: 'given-name', ph: 'e.g. Jane', err: 'Please enter your first name.' })}
                ${field('lname', 'Last name', 'text', { required: true, ac: 'family-name', ph: 'e.g. Wanjiku', err: 'Please enter your last name.' })}
              </div>
              ${field('email', 'Email', 'email', { required: true, ac: 'email', ph: 'name@example.com', err: 'Please enter a valid email address, like name@example.com.' })}
              ${field('phone', 'Phone number', 'tel', { ac: 'tel', ph: 'e.g. 0712 345 678', err: 'Please enter a valid phone number, like 0712 345 678.' })}
              ${field('branch', 'Branch', 'select')}
              ${field('subject', 'Subject', 'text', { required: true, ph: 'e.g. Booking a dental appointment', err: 'Please add a subject.' })}
              ${field('message', 'Message', 'textarea', { required: true, ph: 'How can we help you?', err: 'Please write your message (at least 10 characters).' })}
              <button class="btn btn-block" type="submit">Send message</button>
              <p class="hint">This opens your email app with your message ready to send to ${EMAIL}.</p>
            </form>
          </div>
        </div>
      </div>
    </div></section>`;
  }

  function pageNotFound() {
    return hero('Page not found') + `<section class="section notfound"><div class="container">
      <h2>We couldn’t find that page</h2><p>It may have moved. Try one of these instead:</p>
      <div class="actions" style="justify-content:center"><a class="btn" href="#/home">Home</a>
      <a class="btn btn-outline" href="#/clinics">Our clinics</a><a class="btn btn-outline" href="#/services">Services</a></div>
    </div></section>`;
  }

  // ---------- page behaviour ----------
  function wireList() {
    const input = main.querySelector('#filter');
    if (!input) return;
    const cards = [...main.querySelectorAll('[data-cards] .card')];
    const count = main.querySelector('[data-count]');
    const empty = main.querySelector('[data-empty]');
    const noun = location.hash.includes('clinics') ? 'clinics' : 'services';
    const run = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(c => { const hit = !q || c.textContent.toLowerCase().includes(q); c.hidden = !hit; if (hit) shown++; });
      count.textContent = q ? `Showing ${shown} of ${cards.length} ${noun}` : `Showing all ${cards.length} ${noun}`;
      empty.hidden = shown > 0;
      main.querySelector('[data-term]').textContent = input.value.trim();
    };
    input.addEventListener('input', run);
    main.querySelector('[data-clear]').addEventListener('click', () => { input.value = ''; run(); input.focus(); });
  }

  function wireDetail() {
    const pick = main.querySelector('[data-branch-pick]');
    if (!pick) return;
    const call = main.querySelector('[data-pick-call]');
    const chat = main.querySelector('[data-pick-wa]');
    pick.addEventListener('change', () => {
      const b = branchBySlug[pick.value];
      call.href = tel(b.phone);
      call.innerHTML = `${ICON.phone} Call ${esc(b.name)}`;
      chat.href = wa(b.phone, chat.dataset.ask);
    });
  }

  function wireContact() {
    const form = main.querySelector('[data-contact]');
    if (!form) return;
    const rules = {
      fname: v => v.trim().length > 0,
      lname: v => v.trim().length > 0,
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      phone: v => !v.trim() || /^(\+?254|0)?[17]\d{8}$/.test(v.replace(/[\s-]/g, '')),
      subject: v => v.trim().length > 0,
      message: v => v.trim().length >= 10,
    };
    const check = (id) => {
      const el = form.elements[id];
      const ok = rules[id](el.value);
      el.closest('.field').classList.toggle('invalid', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    Object.keys(rules).forEach(id => {
      const el = form.elements[id];
      // Small delay so an error appearing on blur cannot shift the Send button away mid-click
      el.addEventListener('blur', () => { if (el.value) setTimeout(() => check(id), 150); });
      el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) check(id); });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(id => !check(id));
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      const v = id => form.elements[id].value.trim();
      const body = `${v('message')}\n\nName: ${v('fname')} ${v('lname')}\nEmail: ${v('email')}` +
        (v('phone') ? `\nPhone: ${v('phone')}` : '') + (v('branch') ? `\nBranch: ${v('branch')}` : '');
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(v('subject'))}&body=${encodeURIComponent(body)}`;
      const wrap = main.querySelector('[data-form-wrap]');
      wrap.innerHTML = `<div class="success" role="status" tabindex="-1">
        <h3>Thank you, ${esc(v('fname'))}. Your message is ready.</h3>
        <p>Your email app has opened with your message to <strong>${EMAIL}</strong>. Press <strong>Send</strong> there to deliver it.</p>
        <p>If your email app didn’t open, <a href="${href}">open it again</a> or call any branch. We are open 24 hours.</p>
        <div class="actions"><button class="btn btn-outline" data-again>Write another message</button>
          <button class="btn" data-call>${ICON.phone} Call us</button></div></div>`;
      wrap.querySelector('.success').focus();
      wrap.querySelector('[data-again]').addEventListener('click', () => render());
      window.location.href = href;
    });
  }

  // Types the home title one letter at a time (shown at once for users who reduce motion)
  let typingTimer;
  function typeTitle() {
    clearTimeout(typingTimer);
    const h1 = main.querySelector('[data-typing]');
    if (!h1) return;
    const text = h1.dataset.typing;
    const out = h1.querySelector('[data-typed]');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { out.textContent = text; h1.classList.add('done'); return; }
    let n = 0;
    const step = () => {
      out.textContent = text.slice(0, ++n);
      if (n < text.length) typingTimer = setTimeout(step, text[n - 1] === ' ' ? 120 : 75);
      else h1.classList.add('done');
    };
    typingTimer = setTimeout(step, 400);
  }

  // ---------- shared chrome ----------
  function fillMenus() {
    const link = i => `<li><a href="#/${i.slug}" data-slug="${i.slug}">${esc(i.name)}</a></li>`;
    document.querySelector('[data-list="clinic"]').innerHTML = clinics.map(link).join('') +
      '<li class="dropdown-all"><a href="#/clinics">View all clinics</a></li>';
    document.querySelector('[data-list="service"]').innerHTML = services.map(link).join('') +
      '<li class="dropdown-all"><a href="#/services">View all services</a></li>';
    document.querySelector('[data-list="branch"]').innerHTML = branches.map(b =>
      `<li><a href="#/${b.slug}" data-slug="${b.slug}">${esc(b.name)} Branch</a></li>`).join('');
    const mlist = arr => arr.map(i => `<a href="#/${i.slug}">${esc(i.name)}</a>`).join('');
    document.querySelector('[data-list="clinic-m"]').innerHTML = mlist(clinics);
    document.querySelector('[data-list="service-m"]').innerHTML = mlist(services);
    document.querySelector('[data-list="branch-m"]').innerHTML = branches.map(b => `<a href="#/${b.slug}">${esc(b.name)} Branch</a>`).join('');
    document.querySelector('[data-list="branch-footer"]').innerHTML = branches.map(b =>
      `<li><a href="#/${b.slug}">${esc(b.name)} Branch</a><br><a href="${tel(b.phone)}"><span>${prettyPhone(b.phone)}</span></a></li>`).join('');
  }

  function wireDropdowns() {
    const items = [...document.querySelectorAll('.nav-list .has-menu')];
    const close = (except) => items.forEach(li => {
      if (li === except) return;
      li.querySelector('.dropdown').classList.remove('open');
      li.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'false');
    });
    items.forEach(li => {
      const btn = li.querySelector('[aria-expanded]');
      const dd = li.querySelector('.dropdown');
      const open = (state) => { close(li); dd.classList.toggle('open', state); btn.setAttribute('aria-expanded', String(state)); };
      let timer;
      btn.addEventListener('click', () => open(!dd.classList.contains('open')));
      li.addEventListener('mouseenter', () => { clearTimeout(timer); open(true); });
      li.addEventListener('mouseleave', () => { timer = setTimeout(() => open(false), 180); });
      li.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); btn.focus(); } });
    });
    document.addEventListener('click', e => { if (!e.target.closest('.has-menu')) close(); });
    document.addEventListener('focusin', e => { if (!e.target.closest('.has-menu')) close(); });
    window.addEventListener('hashchange', () => close());
  }

  function wireMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const burger = document.querySelector('.burger');
    const closeBtn = menu.querySelector('.mobile-close');
    const setOpen = (open) => {
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      (open ? closeBtn : burger).focus();
    };
    burger.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    menu.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    menu.querySelectorAll('.m-group').forEach(g => g.addEventListener('click', () => {
      const sub = document.getElementById(g.getAttribute('aria-controls'));
      const open = g.getAttribute('aria-expanded') !== 'true';
      g.setAttribute('aria-expanded', String(open));
      sub.hidden = !open;
    }));
  }

  function wireDialog() {
    const dlg = document.querySelector('.branch-dialog');
    const list = dlg.querySelector('[data-list="branch-dialog"]');
    const title = dlg.querySelector('#branch-dialog-title');
    const show = (mode) => {
      const item = bySlug[(location.hash.split('/')[1] || '')];
      const ask = item ? `Hello, I would like to ask about ${itemTitle(item)} at Komarock Modern Healthcare.` : '';
      title.textContent = mode === 'whatsapp' ? 'Which branch would you like to chat with?' : 'Which branch would you like to call?';
      list.innerHTML = branches.map(b => `<li>
        <span class="b-name"><strong>${esc(b.name)} Branch</strong>${prettyPhone(b.phone)}</span>
        ${mode === 'whatsapp'
          ? `<a class="btn btn-whatsapp" href="${wa(b.phone, ask)}" target="_blank" rel="noopener">${ICON.chat} Chat</a>`
          : `<a class="btn" href="${tel(b.phone)}">${ICON.phone} Call</a>`}
      </li>`).join('');
      dlg.showModal();
    };
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-call]');
      if (t) { e.preventDefault(); show(t.dataset.call === 'whatsapp' ? 'whatsapp' : 'call'); }
    });
    dlg.querySelector('.dialog-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  function wireChrome() {
    const top = document.querySelector('.to-top');
    const header = document.querySelector('.site-header');
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      top.hidden = y < 600;
      // Hide the header while scrolling down; bring it back when scrolling up or near the top
      const menuOpen = !!document.querySelector('.dropdown.open');
      if (y > 120 && y > lastY + 4 && !menuOpen) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 120) header.classList.remove('is-hidden');
      lastY = y;
    }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-scroll-to]');
      if (t) document.getElementById(t.dataset.scrollTo).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    top.addEventListener('click', () => { window.scrollTo({ top: 0 }); document.querySelector('.logo').focus(); });
    document.querySelector('.skip-link').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  }

  function setActive(route, item) {
    const section = item ? listRoute(item.kind) : branchBySlug[route] ? 'branch' : route;
    document.querySelectorAll('[data-nav]').forEach(a => {
      const on = a.dataset.nav === section;
      if (a.tagName === 'A') { on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }
      else a.classList.toggle('is-current', on);
    });
    document.querySelectorAll('[data-slug], .m-list a').forEach(a => {
      a.getAttribute('href') === '#/' + route ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }

  // ---------- router ----------
  let first = true;
  function render() {
    const route = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0].toLowerCase();
    const item = bySlug[route];
    const branch = branchBySlug[route];
    let html, title;
    if (route === 'home') { html = pageHome(); title = SITE; }
    else if (route === 'about') { html = pageAbout(); title = 'About Us'; }
    else if (route === 'clinics') { html = pageList('clinic'); title = 'Our Clinics'; }
    else if (route === 'services') { html = pageList('service'); title = 'Services'; }
    else if (route === 'careers') { html = pageCareers(); title = 'Careers'; }
    else if (route === 'contact') { html = pageContact(); title = 'Contact Us'; }
    else if (item) { html = pageDetail(item); title = itemTitle(item); }
    else if (branch) { html = pageBranch(branch); title = branch.name + ' Branch'; }
    else { html = pageNotFound(); title = 'Page not found'; }

    main.innerHTML = html;
    document.title = route === 'home' ? SITE : `${title} | ${SITE}`;
    setActive(route, item);
    const callBar = document.querySelector('.call-bar');
    const withBar = !!(item || branch);
    callBar.hidden = !withBar;
    document.body.classList.toggle('has-call-bar', withBar);
    wireList(); wireDetail(); wireContact(); typeTitle();
    if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    first = false;
  }

  fillMenus(); wireDropdowns(); wireMobileMenu(); wireDialog(); wireChrome();
  window.addEventListener('hashchange', render);
  render();
})();
