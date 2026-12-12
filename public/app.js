(() => {
  const state = {
    selectedFood: 'Ramen & Gyoza Hangat',
    selectedActivity: 'Nonton Bioskop',
    selectedDress: 'Kasual Santai & Nyaman',
    currentInvite: null,
    lastCreatedUrl: '',
    declineCount: 0
  };

  const TEASE_MESSAGES = [
    'Eits, tombolnya kabur! Coba pikir-pikir lagi deh 🥺',
    'Yakin mau nolak makan enak bareng? 🍜✨',
    'Tombol yang pink lebih gampang diklik loh 👉💕',
    'Masa tega nolak undangan se-niat ini sih 😆',
    'Udah deh, klik "Mau Banget!" aja, dijamin seru! 🎉'
  ];

  // Elements
  const views = {
    create: document.getElementById('createView'),
    list: document.getElementById('listView'),
    invite: document.getElementById('inviteView')
  };

  const navBtns = document.querySelectorAll('.nav-btn');
  const inviteCountBadge = document.getElementById('inviteCountBadge');
  const dateForm = document.getElementById('dateForm');
  const fromNameInput = document.getElementById('fromName');
  const toNameInput = document.getElementById('toName');
  const dateInput = document.getElementById('dateInput');
  const timeInput = document.getElementById('timeInput');
  const customFoodInput = document.getElementById('customFood');
  const locationInput = document.getElementById('locationInput');
  const noteInput = document.getElementById('noteInput');
  const formError = document.getElementById('formError');
  const submitBtn = document.getElementById('submitBtn');

  // Preview elements
  const prevFrom = document.getElementById('prevFrom');
  const prevTo = document.getElementById('prevTo');
  const prevDate = document.getElementById('prevDate');
  const prevTime = document.getElementById('prevTime');
  const prevFood = document.getElementById('prevFood');
  const prevLocation = document.getElementById('prevLocation');
  const prevActivity = document.getElementById('prevActivity');
  const prevDress = document.getElementById('prevDress');
  const prevNote = document.getElementById('prevNote');

  // Share result elements
  const createdResult = document.getElementById('createdResult');
  const shareUrlInput = document.getElementById('shareUrlInput');
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const shareWaBtn = document.getElementById('shareWaBtn');

  // List elements
  const invitesList = document.getElementById('invitesList');
  const newFromListBtn = document.getElementById('newFromListBtn');

  // Invite mode elements
  const inviteAskCard = document.getElementById('inviteAskCard');
  const inviteAcceptedCard = document.getElementById('inviteAcceptedCard');
  const invToName = document.getElementById('invToName');
  const invFromName = document.getElementById('invFromName');
  const invDateTime = document.getElementById('invDateTime');
  const invFood = document.getElementById('invFood');
  const invLocation = document.getElementById('invLocation');
  const invActivity = document.getElementById('invActivity');
  const invDress = document.getElementById('invDress');
  const invNote = document.getElementById('invNote');
  const replyNoteInput = document.getElementById('replyNoteInput');
  const acceptBtn = document.getElementById('acceptBtn');
  const declineBtn = document.getElementById('declineBtn');
  const teaseMsg = document.getElementById('teaseMsg');

  // Accepted mode elements
  const accToName = document.getElementById('accToName');
  const countdownText = document.getElementById('countdownText');
  const accFrom = document.getElementById('accFrom');
  const accTo = document.getElementById('accTo');
  const accDate = document.getElementById('accDate');
  const accTime = document.getElementById('accTime');
  const accFood = document.getElementById('accFood');
  const accLocation = document.getElementById('accLocation');
  const accActivity = document.getElementById('accActivity');
  const accDress = document.getElementById('accDress');
  const accNote = document.getElementById('accNote');
  const accReplyBox = document.getElementById('accReplyBox');
  const accReplyText = document.getElementById('accReplyText');
  const gcalBtn = document.getElementById('gcalBtn');
  const accWaBtn = document.getElementById('accWaBtn');
  const backHomeBtn = document.getElementById('backHomeBtn');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function formatDateID(dateStr) {
    if (!dateStr) return 'Pilih tanggal';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dt);
  }

  function encodeFallback(invite) {
    try {
      const compact = {
        id: invite.id,
        f: invite.fromName,
        t: invite.toName,
        dt: invite.date,
        tm: invite.time,
        fd: invite.food,
        lc: invite.location,
        ac: invite.activity,
        dr: invite.dressCode,
        nt: invite.note
      };
      const json = JSON.stringify(compact);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch {
      return '';
    }
  }

  function decodeFallback(encoded) {
    try {
      let b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const c = JSON.parse(new TextDecoder().decode(bytes));
      return {
        id: c.id || 'local',
        fromName: c.f || 'Seseorang',
        toName: c.t || 'Kamu',
        date: c.dt || '',
        time: c.tm || '18:30',
        food: c.fd || 'Makan bareng',
        location: c.lc || 'Lokasi fleksibel',
        activity: c.ac || 'Jalan bareng',
        dressCode: c.dr || 'Bebas nyaman',
        note: c.nt || 'Aku udah nggak sabar ketemu kamu!',
        status: 'pending',
        replyNote: ''
      };
    } catch {
      return null;
    }
  }

  function buildInviteUrl(invite) {
    const fallback = encodeFallback(invite);
    const query = fallback ? `?d=${encodeURIComponent(fallback)}` : '';
    return `${window.location.origin}/invite/${encodeURIComponent(invite.id)}${query}`;
  }

  function buildWhatsAppInviteLink(invite, url) {
    const text = `Hai ${invite.toName}! 💌 Aku udah bikin undangan kencan spesial buat kita (${formatDateID(invite.date)}, jam ${invite.time} WIB). Buka link ini ya:\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function buildGoogleCalendarUrl(invite) {
    const cleanDate = (invite.date || '').replace(/-/g, '');
    const [hh, mm] = (invite.time || '18:30').split(':');
    const startH = String(Number(hh || 18)).padStart(2, '0');
    const startM = String(Number(mm || 0)).padStart(2, '0');
    const endHourNum = (Number(hh || 18) + 2) % 24;
    const endH = String(endHourNum).padStart(2, '0');
    const dates = cleanDate ? `${cleanDate}T${startH}${startM}00/${cleanDate}T${endH}${startM}00` : '';
    const title = `Kencan ${invite.fromName} & ${invite.toName} 💕`;
    const details = `Makan: ${invite.food}\nAktivitas: ${invite.activity}\nDress Code: ${invite.dressCode}\nCatatan: ${invite.note}`;
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      details,
      location: invite.location || ''
    });
    if (dates) params.set('dates', dates);
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function getCountdownLabel(dateStr, timeStr) {
    if (!dateStr) return 'Sampai ketemu di hari-H! 💕';
    const target = new Date(`${dateStr}T${timeStr || '18:00'}:00`);
    const diffMs = target.getTime() - Date.now();
    if (Number.isNaN(diffMs)) return 'Sampai ketemu di hari-H! 💕';
    if (diffMs <= 0) return '🔥 Waktunya kencan! Selamat bersenang-senang!';
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    if (days > 0) return `⏳ ${days} hari ${hours} jam lagi menuju kencan!`;
    const mins = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
    return `⏳ ${hours} jam ${mins} menit lagi menuju kencan!`;
  }

  function switchView(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    navBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updatePreview() {
    const foodVal = customFoodInput.value.trim() || state.selectedFood;
    prevFrom.textContent = fromNameInput.value.trim() || 'Kamu';
    prevTo.textContent = toNameInput.value.trim() || 'Doi';
    prevDate.textContent = formatDateID(dateInput.value);
    prevTime.textContent = `${timeInput.value || '18:30'} WIB`;
    prevFood.textContent = foodVal;
    prevLocation.textContent = locationInput.value.trim() || 'Nanti kita pilih spot terbaik bareng';
    prevActivity.textContent = state.selectedActivity;
    prevDress.textContent = state.selectedDress;
    prevNote.textContent = `“${noteInput.value.trim() || 'Aku udah nggak sabar ketemu kamu!'}”`;
  }

  // Default date = tomorrow
  function setDefaultDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  // Option handlers
  document.querySelectorAll('.quick-times .chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quick-times .chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      timeInput.value = btn.dataset.time;
      updatePreview();
    });
  });

  document.querySelectorAll('#foodOptions .option-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#foodOptions .option-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      state.selectedFood = card.dataset.value;
      customFoodInput.value = '';
      updatePreview();
    });
  });

  document.querySelectorAll('#activityOptions .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#activityOptions .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.selectedActivity = chip.dataset.value;
      updatePreview();
    });
  });

  document.querySelectorAll('#dressOptions .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#dressOptions .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.selectedDress = chip.dataset.value;
      updatePreview();
    });
  });

  [fromNameInput, toNameInput, dateInput, timeInput, customFoodInput, locationInput, noteInput].forEach((el) => {
    el.addEventListener('input', updatePreview);
  });

  // Navigation
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.view;
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
      switchView(target);
      if (target === 'list') loadInvitesList();
    });
  });

  document.getElementById('brandLink').addEventListener('click', (e) => {
    e.preventDefault();
    window.history.pushState({}, '', '/');
    switchView('create');
  });

  newFromListBtn.addEventListener('click', () => {
    window.history.pushState({}, '', '/');
    switchView('create');
  });

  backHomeBtn.addEventListener('click', () => {
    window.history.pushState({}, '', '/');
    switchView('create');
  });

  // Form submit
  dateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.classList.add('hidden');

    const payload = {
      fromName: fromNameInput.value.trim(),
      toName: toNameInput.value.trim(),
      date: dateInput.value,
      time: timeInput.value,
      food: customFoodInput.value.trim() || state.selectedFood,
      location: locationInput.value.trim(),
      activity: state.selectedActivity,
      dressCode: state.selectedDress,
      note: noteInput.value.trim()
    };

    if (!payload.fromName || !payload.toName) {
      formError.textContent = 'Isi dulu Nama Kamu dan Nama Doi ya biar undangannya personal 😊';
      formError.classList.remove('hidden');
      return;
    }

    if (!payload.date || !payload.time) {
      formError.textContent = 'Tanggal dan jam kencan jangan lupa dipilih ya!';
      formError.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Menyiapkan undangan...';

    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat undangan.');

      const invite = data.invite;
      const url = buildInviteUrl(invite);
      state.currentInvite = invite;
      state.lastCreatedUrl = url;

      shareUrlInput.value = url;
      shareWaBtn.href = buildWhatsAppInviteLink(invite, url);
      createdResult.classList.remove('hidden');
      createdResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      showToast('🎉 Undangan kencan berhasil dibuat!');
      refreshInviteCount();
    } catch (err) {
      formError.textContent = err.message || 'Terjadi kesalahan jaringan.';
      formError.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '💌 Buat Undangan & Dapatkan Link';
    }
  });

  copyLinkBtn.addEventListener('click', async () => {
    if (!shareUrlInput.value) return;
    try {
      await navigator.clipboard.writeText(shareUrlInput.value);
      showToast('📋 Link undangan berhasil disalin!');
    } catch {
      shareUrlInput.select();
      document.execCommand('copy');
      showToast('📋 Link disalin!');
    }
  });

  openInviteBtn.addEventListener('click', () => {
    if (!state.currentInvite) return;
    const url = buildInviteUrl(state.currentInvite);
    window.history.pushState({}, '', new URL(url).pathname + new URL(url).search);
    renderInviteView(state.currentInvite);
    switchView('invite');
  });

  // Render list of invitations safely using DOM APIs (XSS-safe)
  async function refreshInviteCount() {
    try {
      const res = await fetch('/api/invites');
      if (!res.ok) return;
      const data = await res.json();
      inviteCountBadge.textContent = String((data.invites || []).length);
    } catch {
      // ignore
    }
  }

  async function loadInvitesList() {
    invitesList.textContent = 'Memuat daftar janji kencan...';
    try {
      const res = await fetch('/api/invites');
      const data = await res.json();
      const list = data.invites || [];
      inviteCountBadge.textContent = String(list.length);
      invitesList.textContent = '';

      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'card empty-state';
        const h3 = document.createElement('h3');
        h3.textContent = 'Belum ada janji kencan nih 💌';
        const p = document.createElement('p');
        p.className = 'hero-sub';
        p.style.marginTop = '6px';
        p.textContent = 'Yuk bikin undangan pertamamu sekarang dan kirim ke doi!';
        empty.append(h3, p);
        invitesList.appendChild(empty);
        return;
      }

      list.forEach((inv) => {
        const card = document.createElement('article');
        card.className = 'card invite-list-card';

        const top = document.createElement('div');
        top.className = 'list-card-top';

        const title = document.createElement('div');
        title.className = 'list-card-title';
        title.textContent = `${inv.fromName} ♥ ${inv.toName}`;

        const badge = document.createElement('span');
        badge.className = `status-tag ${inv.status === 'accepted' ? 'status-accepted' : 'status-pending'}`;
        badge.textContent = inv.status === 'accepted' ? 'Diterima 💕' : 'Menunggu ⏳';
        top.append(title, badge);

        const details = document.createElement('div');
        details.className = 'list-card-details';

        const row1 = document.createElement('div');
        row1.textContent = `📅 ${formatDateID(inv.date)} · ${inv.time} WIB`;
        const row2 = document.createElement('div');
        row2.textContent = `🍽️ ${inv.food} (${inv.location})`;
        const row3 = document.createElement('div');
        row3.textContent = `🎡 ${inv.activity}`;
        details.append(row1, row2, row3);

        card.append(top, details);

        if (inv.replyNote) {
          const reply = document.createElement('div');
          reply.className = 'list-card-reply';
          reply.textContent = `💬 Balasan ${inv.toName}: “${inv.replyNote}”`;
          card.appendChild(reply);
        }

        const actions = document.createElement('div');
        actions.className = 'list-card-actions';

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn-primary';
        openBtn.textContent = 'Buka Undangan';
        openBtn.addEventListener('click', () => {
          const url = buildInviteUrl(inv);
          window.history.pushState({}, '', new URL(url).pathname + new URL(url).search);
          renderInviteView(inv);
          switchView('invite');
        });

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn-secondary';
        copyBtn.textContent = 'Salin Link';
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(buildInviteUrl(inv));
            showToast('📋 Link undangan disalin!');
          } catch {
            showToast('Gagal menyalin otomatis.');
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger-icon';
        delBtn.title = 'Hapus undangan';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', async () => {
          await fetch(`/api/invites/${encodeURIComponent(inv.id)}`, { method: 'DELETE' });
          showToast('Undangan dihapus.');
          loadInvitesList();
        });

        actions.append(openBtn, copyBtn, delBtn);
        card.appendChild(actions);
        invitesList.appendChild(card);
      });
    } catch {
      invitesList.textContent = 'Gagal memuat daftar janji kencan.';
    }
  }

  // Interactive Invite View
  function renderInviteView(invite) {
    state.currentInvite = invite;
    state.declineCount = 0;
    declineBtn.style.transform = 'translate(0, 0)';
    acceptBtn.style.transform = 'scale(1)';
    teaseMsg.textContent = '';
    replyNoteInput.value = '';

    invToName.textContent = invite.toName;
    invFromName.textContent = invite.fromName;
    invDateTime.textContent = `${formatDateID(invite.date)} · ${invite.time} WIB`;
    invFood.textContent = invite.food;
    invLocation.textContent = invite.location;
    invActivity.textContent = invite.activity;
    invDress.textContent = invite.dressCode;
    invNote.textContent = `“${invite.note}”`;

    if (invite.status === 'accepted') {
      showAcceptedTicket(invite, false);
    } else {
      inviteAskCard.classList.remove('hidden');
      inviteAcceptedCard.classList.add('hidden');
    }
  }

  function showAcceptedTicket(invite, withConfetti = true) {
    inviteAskCard.classList.add('hidden');
    inviteAcceptedCard.classList.remove('hidden');

    accToName.textContent = invite.toName;
    countdownText.textContent = getCountdownLabel(invite.date, invite.time);
    accFrom.textContent = invite.fromName;
    accTo.textContent = invite.toName;
    accDate.textContent = formatDateID(invite.date);
    accTime.textContent = `${invite.time} WIB`;
    accFood.textContent = invite.food;
    accLocation.textContent = invite.location;
    accActivity.textContent = invite.activity;
    accDress.textContent = invite.dressCode;
    accNote.textContent = `“${invite.note}”`;

    if (invite.replyNote) {
      accReplyText.textContent = `“${invite.replyNote}”`;
      accReplyBox.classList.remove('hidden');
    } else {
      accReplyBox.classList.add('hidden');
    }

    gcalBtn.href = buildGoogleCalendarUrl(invite);
    const waReply = `Hai ${invite.fromName}! Aku udah terima undangan kencannya 💕 Sampai ketemu tanggal ${formatDateID(invite.date)} jam ${invite.time} WIB untuk ${invite.food}!${invite.replyNote ? `\nCatatan: "${invite.replyNote}"` : ''}`;
    accWaBtn.href = `https://wa.me/?text=${encodeURIComponent(waReply)}`;

    if (withConfetti) launchConfetti();
  }

  // Playful runaway decline button
  function dodgeDeclineButton() {
    state.declineCount += 1;
    const maxX = 110;
    const maxY = 55;
    const rx = Math.round((Math.random() * 2 - 1) * maxX);
    const ry = Math.round((Math.random() * 2 - 1) * maxY);
    declineBtn.style.transform = `translate(${rx}px, ${ry}px)`;

    const scale = Math.min(1.24, 1 + state.declineCount * 0.05);
    acceptBtn.style.transform = `scale(${scale})`;

    const msg = TEASE_MESSAGES[(state.declineCount - 1) % TEASE_MESSAGES.length];
    teaseMsg.textContent = msg;
  }

  declineBtn.addEventListener('mouseenter', dodgeDeclineButton);
  declineBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeDeclineButton();
  });

  acceptBtn.addEventListener('click', async () => {
    if (!state.currentInvite) return;
    const replyNote = replyNoteInput.value.trim();
    acceptBtn.disabled = true;
    acceptBtn.textContent = 'Mengonfirmasi... 💕';

    try {
      const res = await fetch(`/api/invites/${encodeURIComponent(state.currentInvite.id)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replyNote })
      });
      if (res.ok) {
        const data = await res.json();
        state.currentInvite = data.invite;
      } else {
        state.currentInvite.status = 'accepted';
        state.currentInvite.replyNote = replyNote;
      }
    } catch {
      state.currentInvite.status = 'accepted';
      state.currentInvite.replyNote = replyNote;
    } finally {
      acceptBtn.disabled = false;
      acceptBtn.textContent = '💕 Mau Banget! Gas!';
    }

    showAcceptedTicket(state.currentInvite, true);
    refreshInviteCount();
    showToast('💘 Janji kencan resmi dikonfirmasi!');
  });

  // Confetti animation on canvas
  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#e11d64', '#ff7b54', '#fbbf24', '#ec4899', '#34d399', '#a855f7'];
    const pieces = Array.from({ length: 95 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -11 - 4,
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      life: 110 + Math.random() * 50
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      pieces.forEach((p) => {
        if (p.life <= 0) return;
        alive += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.life -= 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (alive > 0) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(frame);
  }

  // Route handling on initial load & browser back/forward
  async function handleRoute() {
    const match = window.location.pathname.match(/^\/invite\/([^/]+)$/);
    const params = new URLSearchParams(window.location.search);
    const fallbackParam = params.get('d');

    if (match) {
      const inviteId = decodeURIComponent(match[1]);
      try {
        const res = await fetch(`/api/invites/${encodeURIComponent(inviteId)}`);
        if (res.ok) {
          const data = await res.json();
          renderInviteView(data.invite);
          switchView('invite');
          return;
        }
      } catch {
        // fall through to URL fallback
      }

      if (fallbackParam) {
        const decoded = decodeFallback(fallbackParam);
        if (decoded) {
          renderInviteView(decoded);
          switchView('invite');
          return;
        }
      }

      showToast('Undangan tidak ditemukan, yuk buat yang baru!');
      window.history.replaceState({}, '', '/');
    }

    switchView('create');
  }

  window.addEventListener('popstate', handleRoute);

  // Init
  setDefaultDate();
  updatePreview();
  refreshInviteCount();
  handleRoute();
})();
