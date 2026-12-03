document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registration-form');
  const sessionSelect = document.getElementById('sessionId');
  const feedbackBox = document.getElementById('form-feedback');
  const registrationsList = document.getElementById('registrations-list');
  const submitBtn = document.getElementById('submit-btn');
  const bypassCheckbox = document.getElementById('bypassClientValidation');

  const pollingIndicator = document.getElementById('polling-indicator');
  const togglePollingBtn = document.getElementById('toggle-polling-btn');
  const manualRefreshBtn = document.getElementById('manual-refresh-btn');
  const pollCountEl = document.getElementById('poll-count');
  const lastSyncEl = document.getElementById('last-sync-time');
  const clubVibeEl = document.getElementById('club-vibe');
  const metricPlayersEl = document.getElementById('metric-players');
  const metricSeatsEl = document.getElementById('metric-seats');
  const metricDiceEl = document.getElementById('metric-dice');
  const metricCoffeeEl = document.getElementById('metric-coffee');
  const tablesGrid = document.getElementById('tables-grid');
  const liveFeedList = document.getElementById('live-feed-list');

  let pollingTimer = null;
  let isPolling = true;
  const POLL_INTERVAL_MS = 4000;

  function clearFieldErrors() {
    document.querySelectorAll('.error-msg').forEach((el) => {
      el.textContent = '';
    });
    document.querySelectorAll('.input-invalid').forEach((el) => {
      el.classList.remove('input-invalid');
    });
  }

  function displayFieldErrors(errors) {
    clearFieldErrors();
    Object.entries(errors).forEach(([field, message]) => {
      const errorEl = document.getElementById(`error-${field}`);
      const inputEl = document.getElementById(field);
      if (errorEl) errorEl.textContent = message;
      if (inputEl) inputEl.classList.add('input-invalid');
    });
  }

  function showFeedback(type, htmlMessage) {
    feedbackBox.className = `feedback-box ${type === 'success' ? 'feedback-success' : 'feedback-error'}`;
    feedbackBox.innerHTML = htmlMessage;
  }

  function hideFeedback() {
    feedbackBox.className = 'feedback-box hidden';
    feedbackBox.innerHTML = '';
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function populateSessionSelect(sessions) {
    const currentSelection = sessionSelect.value;
    sessionSelect.innerHTML = '<option value="">-- Select a club game or workshop --</option>';

    sessions.forEach((session) => {
      const opt = document.createElement('option');
      opt.value = session.id;
      opt.textContent = `${session.title} (${session.availableSeats}/${session.maxSeats} seats left)`;
      if (session.availableSeats === 0) {
        opt.disabled = true;
        opt.textContent += ' [FULL]';
      }
      sessionSelect.appendChild(opt);
    });

    if (currentSelection) {
      sessionSelect.value = currentSelection;
    }
  }

  function renderRegistrations(registrations) {
    if (!registrations || registrations.length === 0) {
      registrationsList.innerHTML = '<li class="reg-item">No reservations yet. Be the first!</li>';
      return;
    }

    registrationsList.innerHTML = registrations
      .slice(0, 6)
      .map(
        (r) => `
        <li class="reg-item">
          <div>
            <strong>${escapeHtml(r.fullName)}</strong> (${escapeHtml(r.memberCode)})<br/>
            <span style="color: var(--text-muted)">${escapeHtml(r.sessionTitle)} • ${r.seatsCount} seat(s) • ${escapeHtml(r.experienceLevel)}</span>
          </div>
          <span class="reg-code">${escapeHtml(r.confirmationCode)}</span>
        </li>
      `
      )
      .join('');
  }

  async function loadInitialState() {
    try {
      const response = await fetch('/api/registrations');
      const data = await response.json();
      if (data.success) {
        populateSessionSelect(data.sessions);
        renderRegistrations(data.registrations);
      }
    } catch (err) {
      console.error('Failed to load initial registrations:', err);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideFeedback();
    clearFieldErrors();

    const selectedRadio = form.querySelector('input[name="experienceLevel"]:checked');

    const payload = {
      fullName: document.getElementById('fullName').value,
      email: document.getElementById('email').value,
      memberCode: document.getElementById('memberCode').value,
      sessionId: document.getElementById('sessionId').value,
      seatsCount: document.getElementById('seatsCount').value,
      experienceLevel: selectedRadio ? selectedRadio.value : '',
      notes: document.getElementById('notes').value,
      agreedToRules: document.getElementById('agreedToRules').checked
    };

    if (!bypassCheckbox.checked) {
      const validation = window.ClubValidators.validateClientForm(payload);
      if (!validation.isValid) {
        displayFieldErrors(validation.errors);
        showFeedback('error', '<strong>Frontend Validation Failed:</strong> Please fix the highlighted fields above.');
        return;
      }
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          displayFieldErrors(result.errors);
        }
        showFeedback(
          'error',
          `<strong>Backend Response (${response.status}):</strong> ${escapeHtml(result.message || 'Registration failed.')}`
        );
        return;
      }

      showFeedback(
        'success',
        `<strong>Booking Confirmed!</strong> ${escapeHtml(result.message)}<br/>
         Session: <em>${escapeHtml(result.registration.sessionTitle)}</em> (${result.registration.seatsCount} seat(s))`
      );

      form.reset();
      await loadInitialState();
      await fetchLivePulse();
    } catch (networkErr) {
      showFeedback('error', '<strong>Network Error:</strong> Unable to reach the club server.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm Reservation';
    }
  });

  form.addEventListener('reset', () => {
    clearFieldErrors();
    hideFeedback();
  });

  function renderLiveDashboard(pulse) {
    pollCountEl.textContent = pulse.pollNumber;
    lastSyncEl.textContent = new Date(pulse.timestamp).toLocaleTimeString();
    clubVibeEl.textContent = pulse.metrics.currentVibe;

    metricPlayersEl.textContent = pulse.metrics.activePlayersInHall;
    metricSeatsEl.textContent = `${pulse.metrics.totalReservedSeats}/${pulse.metrics.totalCapacity}`;
    metricDiceEl.textContent = pulse.metrics.diceRollsThisHour;
    metricCoffeeEl.textContent = pulse.metrics.coffeeCupsLeft;

    tablesGrid.innerHTML = pulse.tables
      .map((t) => {
        const pct = Math.min(100, Math.round((t.reservedSeats / t.maxSeats) * 100));
        return `
          <div class="table-card">
            <div class="table-card-top">
              <span class="table-title">${escapeHtml(t.title)}</span>
              <span class="table-category">${escapeHtml(t.category)}</span>
            </div>
            <div class="table-meta">
              Host: ${escapeHtml(t.host)} • ${escapeHtml(t.room)} • ${escapeHtml(t.schedule)}
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%"></div>
            </div>
            <div class="table-status-row">
              <span>${escapeHtml(t.statusLabel)}</span>
              <span><strong>${t.reservedSeats}/${t.maxSeats}</strong> seats booked</span>
            </div>
          </div>
        `;
      })
      .join('');

    liveFeedList.innerHTML = pulse.liveFeed
      .map(
        (item) => `
        <li class="feed-item">
          <span>${escapeHtml(item.text)}</span>
          <span class="feed-time">${escapeHtml(item.time)}</span>
        </li>
      `
      )
      .join('');
  }

  async function fetchLivePulse() {
    try {
      const response = await fetch('/api/live/pulse');
      const payload = await response.json();
      if (payload.success && payload.data) {
        renderLiveDashboard(payload.data);
      }
    } catch (err) {
      console.error('Live polling error:', err);
    }
  }

  function startPolling() {
    if (pollingTimer) clearInterval(pollingTimer);
    isPolling = true;
    pollingIndicator.className = 'status-pill status-active';
    pollingIndicator.innerHTML = '<span class="pulse-dot"></span> Live Feed: Active (4s)';
    togglePollingBtn.textContent = 'Pause Updates';
    pollingTimer = setInterval(fetchLivePulse, POLL_INTERVAL_MS);
  }

  function stopPolling() {
    if (pollingTimer) clearInterval(pollingTimer);
    pollingTimer = null;
    isPolling = false;
    pollingIndicator.className = 'status-pill status-paused';
    pollingIndicator.innerHTML = '<span class="pulse-dot"></span> Live Feed: Paused';
    togglePollingBtn.textContent = 'Resume Updates';
  }

  togglePollingBtn.addEventListener('click', () => {
    if (isPolling) {
      stopPolling();
    } else {
      fetchLivePulse();
      startPolling();
    }
  });

  manualRefreshBtn.addEventListener('click', () => {
    fetchLivePulse();
  });

  loadInitialState();
  fetchLivePulse();
  startPolling();
});
