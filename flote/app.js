(() => {
  const root = document.documentElement;
  const voiceToggle = document.getElementById('voice-toggle');
  const voiceStatus = document.getElementById('voice-status');

  function applyVoice(plain, announce) {
    root.dataset.voice = plain ? 'plain' : 'studio';
    if (voiceToggle) voiceToggle.setAttribute('aria-pressed', String(plain));
    try {
      localStorage.setItem('flote-voice', plain ? 'plain' : 'studio');
    } catch (err) {
      /* storage unavailable — the choice still applies for this page */
    }
    if (announce && voiceStatus) {
      voiceStatus.textContent = plain
        ? 'Simpler words are on.'
        : 'Studio voice is on.';
    }
  }

  applyVoice(root.dataset.voice === 'plain', false);

  if (voiceToggle) {
    voiceToggle.addEventListener('click', () => {
      const next = voiceToggle.getAttribute('aria-pressed') !== 'true';
      applyVoice(next, true);
    });
  }

  const nav = document.getElementById('primary-nav');
  const navToggle = document.querySelector('.nav-toggle');
  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
        navToggle.focus();
      }
    });
  }

  const form = document.getElementById('booking-form');
  if (!form) return;

  const sessions = {
    still60: { name: 'Still 60', minutes: 60, price: 89, family: false },
    still90: { name: 'Still 90', minutes: 90, price: 119, family: false },
    family: { name: 'Family 45', minutes: 45, price: 109, family: true }
  };

  const studios = {
    portsmouth: {
      name: 'Portsmouth',
      place: 'near Market Square',
      closed: ['Tue'],
      open: 9 * 60,
      close: 19 * 60
    },
    hampton: {
      name: 'Hampton',
      place: 'near Ocean Boulevard',
      closed: ['Tue', 'Wed'],
      open: 10 * 60,
      close: 19 * 60
    }
  };

  const dateOptions = document.getElementById('date-options');
  const timeOptions = document.getElementById('time-options');
  const dateEmpty = document.getElementById('date-empty');
  const familyFields = document.getElementById('family-fields');
  const errorsBox = document.getElementById('form-errors');
  const summaryStatus = document.getElementById('summary-status');
  const confirmation = document.getElementById('confirmation');
  const layout = document.querySelector('.book-layout');

  const sumSession = document.getElementById('sum-session');
  const sumStudio = document.getElementById('sum-studio');
  const sumWhen = document.getElementById('sum-when');
  const sumPrice = document.getElementById('sum-price');

  function selected(name) {
    const field = form.querySelector(`input[name="${name}"]:checked`);
    return field ? field.value : '';
  }

  function nyParts(date) {
    const parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date).forEach((part) => {
      parts[part.type] = part.value;
    });
    return parts;
  }

  function nyNoon(dayOffset) {
    const today = nyParts(new Date());
    const base = new Date(`${today.year}-${today.month}-${today.day}T17:00:00Z`);
    base.setUTCDate(base.getUTCDate() + dayOffset);
    return base;
  }

  function formatDay(date) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  function formatLong(date) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  function formatClock(minutes) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const suffix = hour >= 12 ? 'p.m.' : 'a.m.';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
  }

  function slotsFor(sessionId, studioId) {
    const session = sessions[sessionId];
    const studio = studios[studioId];
    if (!session || !studio) return [];
    const turnover = session.minutes <= 45 ? 15 : 30;
    const step = session.minutes + turnover;
    const slots = [];
    for (let start = studio.open; start + session.minutes <= studio.close; start += step) {
      slots.push(start);
    }
    return slots;
  }

  function openDays(studioId) {
    const studio = studios[studioId];
    if (!studio) return [];
    const days = [];
    for (let offset = 1; days.length < 10 && offset < 28; offset += 1) {
      const date = nyNoon(offset);
      const weekday = nyParts(date).weekday;
      if (!studio.closed.includes(weekday)) {
        const iso = `${nyParts(date).year}-${nyParts(date).month}-${nyParts(date).day}`;
        days.push({ iso, date });
      }
    }
    return days;
  }

  function radioGroup(container, name, items, compact) {
    const previous = selected(name);
    container.replaceChildren();
    items.forEach((item, index) => {
      const label = document.createElement('label');
      label.className = compact ? 'choice choice-compact' : 'choice';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = item.value;
      input.id = `${name}-${index}`;
      if (item.value === previous) input.checked = true;
      const face = document.createElement('span');
      face.className = 'choice-face';
      face.textContent = item.label;
      label.append(input, face);
      container.appendChild(label);
    });
  }

  function renderSchedule() {
    const sessionId = selected('session');
    const studioId = selected('studio');
    const ready = Boolean(sessionId && studioId);
    dateEmpty.hidden = ready;
    dateOptions.hidden = !ready;
    timeOptions.hidden = !ready;

    if (!ready) {
      dateOptions.replaceChildren();
      timeOptions.replaceChildren();
      paintSummary();
      return;
    }

    radioGroup(
      dateOptions,
      'date',
      openDays(studioId).map((day) => ({ value: day.iso, label: formatDay(day.date) })),
      true
    );
    radioGroup(
      timeOptions,
      'time',
      slotsFor(sessionId, studioId).map((minutes) => ({
        value: String(minutes),
        label: formatClock(minutes)
      })),
      true
    );
    paintSummary();
  }

  function syncFamily() {
    const on = selected('session') === 'family';
    familyFields.hidden = !on;
    familyFields.querySelectorAll('input').forEach((input) => {
      if (!on) {
        input.value = '';
        input.removeAttribute('aria-invalid');
      }
    });
  }

  function dayLabel(iso) {
    if (!iso) return '';
    const date = new Date(`${iso}T17:00:00Z`);
    return formatLong(date);
  }

  function summarySentence() {
    const session = sessions[selected('session')];
    const studio = studios[selected('studio')];
    const when = selected('date');
    const time = selected('time');
    const bits = [
      session ? session.name : 'No session yet',
      studio ? studio.name : 'no studio yet',
      when ? dayLabel(when) : 'no day yet',
      time ? formatClock(Number(time)) : 'no time yet'
    ];
    return bits.join(', ');
  }

  function paintSummary() {
    const session = sessions[selected('session')];
    const studio = studios[selected('studio')];
    const when = selected('date');
    const time = selected('time');
    sumSession.textContent = session ? `${session.name} · ${session.minutes} min` : 'Not chosen';
    sumStudio.textContent = studio ? `${studio.name} · ${studio.place}` : 'Not chosen';
    sumWhen.textContent = when && time
      ? `${dayLabel(when)} at ${formatClock(Number(time))}`
      : 'Not chosen';
    sumPrice.textContent = session ? `$${session.price}` : '—';
  }

  let summaryTimer = 0;
  function announceSummary() {
    window.clearTimeout(summaryTimer);
    summaryTimer = window.setTimeout(() => {
      if (summaryStatus) summaryStatus.textContent = summarySentence();
    }, 350);
  }

  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');
  const hashParams = new URLSearchParams(hash.includes('=') ? hash : '');
  const presetSession = searchParams.get('session') || hashParams.get('session') || (sessions[hash] ? hash : '');
  const presetStudio = searchParams.get('studio') || hashParams.get('studio') || '';
  if (sessions[presetSession]) {
    const presetInput = form.querySelector(`input[name="session"][value="${presetSession}"]`);
    if (presetInput) presetInput.checked = true;
  }
  if (studios[presetStudio]) {
    const presetInput = form.querySelector(`input[name="studio"][value="${presetStudio}"]`);
    if (presetInput) presetInput.checked = true;
  }

  syncFamily();
  renderSchedule();

  form.addEventListener('change', (event) => {
    const name = event.target.name;
    if (name === 'session') {
      syncFamily();
      renderSchedule();
    } else if (name === 'studio') {
      renderSchedule();
    } else if (name === 'date' || name === 'time') {
      paintSummary();
    }
    if (name) announceSummary();
  });

  function fieldError(id, message) {
    return { id, message };
  }

  function scrollToEl(el) {
    const header = document.querySelector('.header');
    const offset = (header ? header.getBoundingClientRect().height : 72) + 16;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = previous;
  }

  function clearInvalid() {
    form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
      el.removeAttribute('aria-invalid');
    });
  }

  function showErrors(errors) {
    errorsBox.replaceChildren();
    if (!errors.length) {
      errorsBox.hidden = true;
      return;
    }
    const heading = document.createElement('h2');
    heading.id = 'error-heading';
    heading.textContent = errors.length === 1 ? 'One thing to fix' : `${errors.length} things to fix`;
    const list = document.createElement('ul');
    errors.forEach((error) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${error.id}`;
      link.textContent = error.message;
      link.addEventListener('click', () => {
        const target = document.getElementById(error.id);
        if (!target) return;
        const focusable = target.matches('input, textarea, button, select, fieldset')
          ? target
          : target.querySelector('input, textarea, button');
        if (focusable) focusable.focus();
      });
      item.appendChild(link);
      list.appendChild(item);
      const target = document.getElementById(error.id);
      if (target) target.setAttribute('aria-invalid', 'true');
    });
    errorsBox.append(heading, list);
    errorsBox.hidden = false;
    window.setTimeout(() => {
      scrollToEl(errorsBox);
      errorsBox.focus({ preventScroll: true });
    }, 0);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearInvalid();
    const errors = [];
    const sessionId = selected('session');
    const studioId = selected('studio');
    const date = selected('date');
    const time = selected('time');

    if (!sessionId) errors.push(fieldError('session-group', 'Choose a session.'));
    if (!studioId) errors.push(fieldError('studio-group', 'Choose a studio.'));
    if (sessionId && studioId && !date) errors.push(fieldError('date-group', 'Choose a day.'));
    if (sessionId && studioId && !time) errors.push(fieldError('time-group', 'Choose a start time.'));

    const name = document.getElementById('guest-name').value.trim();
    const email = document.getElementById('guest-email').value.trim();
    const phone = document.getElementById('guest-phone').value.trim();

    if (name.length < 2) errors.push(fieldError('guest-name', 'Enter your name.'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(fieldError('guest-email', 'Enter an email address like name@example.com.'));
    }
    if (phone && phone.replace(/\D/g, '').length < 7) {
      errors.push(fieldError('guest-phone', 'Enter a phone number with at least 7 digits, or leave it blank.'));
    }

    if (sessionId === 'family') {
      const child = document.getElementById('child-name').value.trim();
      const age = Number(document.getElementById('child-age').value);
      if (child.length < 2) errors.push(fieldError('child-name', 'Enter the child’s name.'));
      if (!Number.isInteger(age) || age < 8 || age > 15) {
        errors.push(fieldError('child-age', 'Enter an age from 8 to 15.'));
      }
    }

    if (!document.getElementById('concept-ok').checked) {
      errors.push(fieldError('concept-ok', 'Confirm that this booking stays in the browser.'));
    }

    if (errors.length) {
      showErrors(errors);
      return;
    }

    const session = sessions[sessionId];
    const studio = studios[studioId];
    const sensory = Array.from(form.querySelectorAll('input[name="sensory"]:checked')).map((input) => input.value);
    const notes = document.getElementById('guest-notes').value.trim();
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    let reference = 'SF-';
    bytes.forEach((byte) => {
      reference += alphabet[byte % alphabet.length];
    });

    document.getElementById('confirmation-ref').textContent = reference;
    const detail = document.getElementById('confirmation-details');
    detail.replaceChildren();
    const rows = [
      ['Session', `${session.name} · ${session.minutes} minutes · $${session.price}`],
      ['Studio', `${studio.name}, ${studio.place}`],
      ['When', `${dayLabel(date)} at ${formatClock(Number(time))} Eastern`],
      ['Name', name],
      ['Email', email]
    ];
    if (phone) rows.push(['Phone', phone]);
    if (session.family) {
      rows.push(['Child', `${document.getElementById('child-name').value.trim()}, age ${document.getElementById('child-age').value}`]);
    }
    if (sensory.length) rows.push(['Cabin', sensory.join(', ')]);
    if (notes) rows.push(['Note', notes]);

    rows.forEach(([term, value]) => {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = term;
      dd.textContent = value;
      wrap.append(dt, dd);
      detail.appendChild(wrap);
    });

    layout.hidden = true;
    confirmation.hidden = false;
    window.setTimeout(() => {
      scrollToEl(confirmation);
      confirmation.focus({ preventScroll: true });
    }, 0);
    if (summaryStatus) summaryStatus.textContent = `Concept booking ${reference} is saved in this tab only.`;
  });

  document.getElementById('book-another').addEventListener('click', () => {
    form.reset();
    confirmation.hidden = true;
    layout.hidden = false;
    errorsBox.hidden = true;
    syncFamily();
    renderSchedule();
    const sessionGroup = document.getElementById('session-group');
    sessionGroup.focus({ preventScroll: true });
    scrollToEl(sessionGroup);
  });
})();
