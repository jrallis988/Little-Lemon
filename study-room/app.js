(() => {
  const KEY = 'study-room-v1';
  const LATE_MS = 2 * 60 * 1000;
  const PRESETS = {
    classic: { focus: 25, short: 5, long: 15 },
    long: { focus: 50, short: 10, long: 20 }
  };

  const $ = (id) => document.getElementById(id);
  const lobby = $('lobby');
  const room = $('room');
  const recap = $('recap');
  const status = $('status');
  const notesEl = $('notes');

  let state = load();
  let audioCtx = null;
  let lastMinuteSpoken = null;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') {
        saved.history = Array.isArray(saved.history) ? saved.history : [];
        if (typeof saved.sound !== 'boolean') saved.sound = true;
        return saved;
      }
    } catch (err) {
      /* ignore broken storage */
    }
    return { active: null, history: [], sound: true, recapId: null };
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      /* private mode or a full disk — the sitting still runs */
    }
  }

  function minutesOf(phase) {
    const active = state.active;
    if (phase === 'short') return active.shortMin;
    if (phase === 'long') return active.longMin;
    return active.focusMin;
  }

  function bankSlice() {
    const active = state.active;
    if (!active || active.phase !== 'focus' || !active.sliceStart || active.paused) return;
    const end = active.endsAt ? Math.min(Date.now(), active.endsAt) : Date.now();
    active.focusSeconds += Math.max(0, end - active.sliceStart) / 1000;
    active.sliceStart = null;
  }

  function startPhase(phase) {
    const active = state.active;
    active.phase = phase;
    active.paused = false;
    active.pausedRemaining = 0;
    active.endsAt = Date.now() + minutesOf(phase) * 60 * 1000;
    active.sliceStart = phase === 'focus' ? Date.now() : null;
    lastMinuteSpoken = null;
  }

  function completePhase() {
    const active = state.active;
    if (!active) return;
    bankSlice();
    if (active.phase === 'focus') {
      active.completedFocusRounds += 1;
      startPhase(active.completedFocusRounds % 4 === 0 ? 'long' : 'short');
    } else {
      startPhase('focus');
    }
  }

  function finishSitting(endNote) {
    const active = state.active;
    if (!active) return;
    bankSlice();
    state.history.unshift({
      id: active.id,
      subject: active.subject,
      aim: active.aim,
      notes: active.notes,
      focusSeconds: Math.round(active.focusSeconds),
      tasksDone: active.tasks.filter((task) => task.done).length,
      tasksTotal: active.tasks.length,
      startedAt: active.startedAt,
      endedAt: Date.now(),
      endNote
    });
    state.history = state.history.slice(0, 30);
    state.recapId = active.id;
    state.active = null;
    save();
  }

  function catchUp() {
    const active = state.active;
    if (!active || active.paused || !active.endsAt) return false;
    if (Date.now() < active.endsAt) return false;
    if (Date.now() > active.endsAt + LATE_MS) {
      finishSitting('You were away when the clock finished.');
      return true;
    }
    completePhase();
    chime();
    save();
    return true;
  }

  function phaseName(phase) {
    if (phase === 'short') return 'Short break';
    if (phase === 'long') return 'Long break';
    return 'Focus';
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function formatFocused(seconds) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 1) return 'Less than a minute';
    if (minutes === 1) return '1 minute';
    return `${minutes} minutes`;
  }

  function remainingMs() {
    const active = state.active;
    if (!active) return 0;
    if (active.paused) return active.pausedRemaining;
    return Math.max(0, active.endsAt - Date.now());
  }

  function focusedNow() {
    const active = state.active;
    if (!active) return 0;
    let extra = 0;
    if (active.phase === 'focus' && active.sliceStart && !active.paused) {
      const end = active.endsAt ? Math.min(Date.now(), active.endsAt) : Date.now();
      extra = Math.max(0, end - active.sliceStart) / 1000;
    }
    return active.focusSeconds + extra;
  }

  function announce(message) {
    status.textContent = '';
    window.setTimeout(() => {
      status.textContent = message;
    }, 30);
  }

  function announcePhase() {
    const active = state.active;
    if (!active) return;
    const minutes = minutesOf(active.phase);
    announce(`${phaseName(active.phase)}, ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}. ${active.subject}.`);
  }

  function chime() {
    if (!state.sound) return;
    try {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      [523.25, 392].forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = now + index * 0.18;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.05, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch (err) {
      /* this browser blocked the chime */
    }
  }

  function show(view) {
    lobby.hidden = view !== 'lobby';
    room.hidden = view !== 'room';
    recap.hidden = view !== 'recap';
    document.body.classList.toggle('is-break', view === 'room' && state.active && state.active.phase !== 'focus');
  }

  function paintClock() {
    const active = state.active;
    if (!active) return;
    const left = remainingMs();
    const clock = formatClock(left);
    $('clock').textContent = clock;
    const duration = minutesOf(active.phase) * 60 * 1000;
    const filled = duration === 0 ? 0 : Math.min(100, Math.max(0, (1 - left / duration) * 100));
    $('pencil-fill').style.width = `${filled}%`;
    $('desk-time').textContent = `${formatFocused(focusedNow())} at the desk`;
    const label = active.paused ? `Paused · ${clock}` : clock;
    document.title = `${label} · ${active.subject} · Study Room`;

    const minute = Math.ceil(left / 60000);
    if (active.phase === 'focus' && !active.paused && minute === 1 && lastMinuteSpoken !== 1 && left > 0) {
      lastMinuteSpoken = 1;
      announce(`One minute left in focus. ${active.subject}.`);
    }
  }

  function renderTasks() {
    const list = $('task-list');
    const tasks = state.active ? state.active.tasks : [];
    list.replaceChildren();
    if (!tasks.length) {
      const item = document.createElement('li');
      item.className = 'empty';
      item.textContent = 'Nothing on the desk yet. Add the next small step.';
      list.appendChild(item);
      return;
    }
    tasks.forEach((task) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      if (task.done) label.className = 'done';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = task.done;
      box.addEventListener('change', () => {
        task.done = box.checked;
        save();
        renderTasks();
      });
      const text = document.createElement('span');
      text.textContent = task.text;
      label.append(box, text);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'task-remove';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${task.text}`);
      remove.addEventListener('click', () => {
        state.active.tasks = state.active.tasks.filter((entry) => entry.id !== task.id);
        save();
        renderTasks();
      });
      item.append(label, remove);
      list.appendChild(item);
    });
  }

  function renderRoom() {
    const active = state.active;
    show('room');
    $('room-phase').textContent = active.paused ? `${phaseName(active.phase)} · paused` : phaseName(active.phase);
    $('room-subject').textContent = active.subject;
    $('room-aim').textContent = active.aim || 'No finish line written down.';
    const round = active.completedFocusRounds + (active.phase === 'focus' ? 1 : 0);
    $('round-label').textContent = active.phase === 'focus'
      ? `Focus ${round}`
      : `Break after focus ${active.completedFocusRounds}`;
    $('break-note').hidden = active.phase === 'focus';
    $('pause').textContent = active.paused ? 'Resume' : 'Pause';
    $('pause').setAttribute('aria-pressed', String(active.paused));
    $('skip').textContent = active.phase === 'focus' ? 'Skip to break' : 'Skip break';
    $('sound-toggle').textContent = state.sound ? 'Sound on' : 'Sound off';
    $('sound-toggle').setAttribute('aria-pressed', String(state.sound));
    if (document.activeElement !== notesEl) notesEl.value = active.notes || '';
    renderTasks();
    paintClock();
  }

  function renderHistory() {
    const mount = $('history-list');
    mount.replaceChildren();
    if (!state.history.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = 'You have not sat down yet.';
      mount.appendChild(p);
      return;
    }
    state.history.forEach((sitting) => {
      const article = document.createElement('article');
      article.className = 'sitting';
      const title = document.createElement('h3');
      title.textContent = sitting.subject;
      const when = document.createElement('p');
      when.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }).format(new Date(sitting.endedAt));
      const detail = document.createElement('p');
      detail.textContent = `${formatFocused(sitting.focusSeconds)} focused · ${sitting.tasksDone} of ${sitting.tasksTotal} tasks`;
      article.append(title, when, detail);
      if (sitting.aim) {
        const aim = document.createElement('p');
        aim.textContent = sitting.aim;
        article.appendChild(aim);
      }
      mount.appendChild(article);
    });
  }

  function renderRecap() {
    const sitting = state.history.find((entry) => entry.id === state.recapId) || state.history[0];
    show('recap');
    document.title = 'Sitting over · Study Room';
    if (!sitting) {
      show('lobby');
      renderHistory();
      return;
    }
    $('recap-title').textContent = sitting.subject;
    $('recap-note').textContent = sitting.endNote || 'You left the room.';
    $('recap-focus').textContent = formatFocused(sitting.focusSeconds);
    $('recap-tasks').textContent = `${sitting.tasksDone} of ${sitting.tasksTotal}`;
    $('recap-aim').textContent = sitting.aim || 'Not written down';
    $('recap-notes').textContent = sitting.notes ? sitting.notes : 'No notes.';
  }

  function render() {
    if (state.active) {
      renderRoom();
      return;
    }
    if (state.recapId) {
      renderRecap();
      return;
    }
    show('lobby');
    document.title = 'Study Room';
    renderHistory();
  }

  function showErrors(messages) {
    const box = $('door-errors');
    box.replaceChildren();
    if (!messages.length) {
      box.hidden = true;
      return;
    }
    const heading = document.createElement('p');
    heading.textContent = messages.length === 1 ? 'One thing to fix' : `${messages.length} things to fix`;
    const list = document.createElement('ul');
    messages.forEach((message) => {
      const item = document.createElement('li');
      item.textContent = message;
      list.appendChild(item);
    });
    box.append(heading, list);
    box.hidden = false;
    box.focus();
  }

  function readMinutes(id, min, max, label) {
    const value = Number($(id).value);
    if (!Number.isInteger(value) || value < min || value > max) {
      return { error: `${label} needs a whole number from ${min} to ${max}.` };
    }
    return { value };
  }

  function applyPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;
    $('focus-min').value = String(preset.focus);
    $('short-min').value = String(preset.short);
    $('long-min').value = String(preset.long);
  }

  $('door-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = [];
    const subject = $('subject').value.trim();
    const aim = $('aim').value.trim();
    if (subject.length < 2) errors.push('Name what you are studying.');
    const focus = readMinutes('focus-min', 5, 90, 'Focus');
    const shortBreak = readMinutes('short-min', 1, 20, 'Short break');
    const longBreak = readMinutes('long-min', 5, 30, 'Long break');
    [focus, shortBreak, longBreak].forEach((result) => {
      if (result.error) errors.push(result.error);
    });
    if (errors.length) {
      showErrors(errors);
      return;
    }
    showErrors([]);
    state.recapId = null;
    state.active = {
      id: crypto.randomUUID(),
      subject,
      aim,
      notes: '',
      tasks: [],
      focusMin: focus.value,
      shortMin: shortBreak.value,
      longMin: longBreak.value,
      phase: 'focus',
      completedFocusRounds: 0,
      paused: false,
      pausedRemaining: 0,
      endsAt: 0,
      sliceStart: null,
      focusSeconds: 0,
      startedAt: Date.now()
    };
    startPhase('focus');
    save();
    render();
    announcePhase();
    $('room-subject').focus();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  });

  document.querySelectorAll('input[name="preset"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) applyPreset(input.value);
    });
  });

  ['focus-min', 'short-min', 'long-min'].forEach((id) => {
    $(id).addEventListener('input', () => {
      const custom = document.querySelector('input[name="preset"][value="custom"]');
      if (custom) custom.checked = true;
    });
  });

  $('pause').addEventListener('click', () => {
    const active = state.active;
    if (!active) return;
    if (active.paused) {
      active.paused = false;
      active.endsAt = Date.now() + active.pausedRemaining;
      active.pausedRemaining = 0;
      if (active.phase === 'focus') active.sliceStart = Date.now();
    } else {
      bankSlice();
      active.pausedRemaining = Math.max(0, active.endsAt - Date.now());
      active.paused = true;
      active.endsAt = null;
    }
    save();
    renderRoom();
    announce(active.paused ? 'Paused.' : 'Resumed.');
  });

  $('skip').addEventListener('click', () => {
    if (!state.active) return;
    completePhase();
    chime();
    announcePhase();
    save();
    renderRoom();
  });

  $('sound-toggle').addEventListener('click', () => {
    state.sound = !state.sound;
    save();
    $('sound-toggle').textContent = state.sound ? 'Sound on' : 'Sound off';
    $('sound-toggle').setAttribute('aria-pressed', String(state.sound));
    announce(state.sound ? 'Sound on.' : 'Sound off.');
  });

  $('leave').addEventListener('click', () => {
    finishSitting('You left the room.');
    render();
    $('recap-title').focus();
  });

  $('task-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('task-input');
    const text = input.value.trim();
    if (!text || !state.active) return;
    state.active.tasks.push({
      id: crypto.randomUUID(),
      text: text.slice(0, 140),
      done: false
    });
    input.value = '';
    save();
    renderTasks();
    input.focus();
  });

  notesEl.addEventListener('input', () => {
    if (!state.active) return;
    state.active.notes = notesEl.value;
    save();
  });

  $('sit-again').addEventListener('click', () => {
    const sitting = state.history.find((entry) => entry.id === state.recapId) || state.history[0];
    state.recapId = null;
    save();
    render();
    if (sitting) {
      $('subject').value = sitting.subject;
      $('aim').value = sitting.aim || '';
    }
    $('subject').focus();
  });

  $('back-door').addEventListener('click', () => {
    state.recapId = null;
    save();
    render();
    $('subject').focus();
  });

  catchUp();
  render();
  if (state.active) {
    const mins = Math.max(1, Math.ceil(remainingMs() / 60000));
    announce(`${phaseName(state.active.phase)}, ${mins} ${mins === 1 ? 'minute' : 'minutes'} left. ${state.active.subject}.`);
  }

  window.setInterval(() => {
    if (!state.active || state.active.paused) return;
    if (state.active.endsAt && Date.now() >= state.active.endsAt) {
      const away = Date.now() > state.active.endsAt + LATE_MS;
      if (away) finishSitting('You were away when the clock finished.');
      else {
        completePhase();
        chime();
        announcePhase();
      }
      save();
      render();
      return;
    }
    paintClock();
  }, 250);
})();
