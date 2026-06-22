/**
 * SecureAuth – dashboard.js
 * Dashboard Page Logic
 * Vanilla ES6+ JavaScript
 */

/* =====================================================
   1. STATE
   ===================================================== */
const state = {
  theme: localStorage.getItem('theme') || 'dark',
  sessionStart: Date.now(),
  loginCount: parseInt(localStorage.getItem('loginCount') || '0') + 1,
};

/* =====================================================
   2. DOM REFERENCES
   ===================================================== */
const $ = id => document.getElementById(id);

const dom = {
  heroName:     $('heroName'),
  heroEmail:    $('heroEmail'),
  heroDate:     $('heroDate'),
  avatarLarge:  $('avatarLarge'),
  navAvatar:    $('navAvatar'),
  navClock:     $('navClock'),
  sessionTime:  $('sessionTime'),
  loginCount:   $('loginCount'),
  loginTime:    $('loginTime'),
  themeToggle:  $('themeToggle'),
  themeIcon:    $('themeIcon'),
  logoutBtn:    $('logoutBtn'),
  logoutModal:  $('logoutModal'),
  confirmLogout:$('confirmLogout'),
  cancelLogout: $('cancelLogout'),
  toastContainer:$('toastContainer'),
  cursor:       $('cursor'),
  cursorFollower:$('cursorFollower'),
  canvas:       $('particleCanvas'),
};

/* =====================================================
   3. TOAST NOTIFICATIONS
   ===================================================== */
/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {number} duration
 */
function showToast(message, type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[type]}</span><span>${message}</span>`;
  dom.toastContainer.appendChild(toast);
  const remove = () => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 320);
  };
  toast.addEventListener('click', remove);
  setTimeout(remove, duration);
}

/* =====================================================
   4. THEME SYSTEM
   ===================================================== */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  dom.themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('theme', theme);
  state.theme = theme;
}

function toggleTheme() {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  showToast(next === 'dark' ? '🌙 Dark mode enabled' : '☀️ Light mode enabled', 'info');
}

/* =====================================================
   5. CLOCK
   ===================================================== */
function updateClock() {
  const now = new Date();
  const opts = { weekday:'short', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true };
  dom.navClock.textContent = now.toLocaleString('en-US', opts);

  // Update hero date
  const dateOpts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
  dom.heroDate.textContent = '📅 ' + now.toLocaleDateString('en-US', dateOpts);
}

/* =====================================================
   6. SESSION TIMER
   ===================================================== */
function updateSessionTime() {
  const elapsed = Math.floor((Date.now() - state.sessionStart) / 60000);
  dom.sessionTime.textContent = elapsed < 1 ? '<1m' : elapsed + 'm';
}

/* =====================================================
   7. USER DATA LOAD
   ===================================================== */
function loadUserData() {
  const name  = sessionStorage.getItem('loggedUser')  || localStorage.getItem('userName')  || 'User';
  const email = sessionStorage.getItem('loggedEmail') || localStorage.getItem('userEmail') || '';

  // Update hero
  dom.heroName.textContent  = name;
  dom.heroEmail.textContent = email || 'user@secureauth.io';

  // Avatar initials
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  dom.avatarLarge.textContent = initials;
  dom.navAvatar.textContent   = initials;

  // Login count
  localStorage.setItem('loginCount', state.loginCount);
  dom.loginCount.textContent = state.loginCount;

  // Login time
  const now = new Date();
  dom.loginTime.textContent = now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:true });
}

/* =====================================================
   8. PARTICLE SYSTEM
   ===================================================== */
const particleSystem = (() => {
  const ctx = dom.canvas.getContext('2d');
  let particles = [];

  function resize() {
    dom.canvas.width  = window.innerWidth;
    dom.canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * dom.canvas.width;
      this.y  = Math.random() * dom.canvas.height;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.r  = Math.random() * 1.6 + 0.4;
      this.alpha = Math.random() * 0.4 + 0.08;
      this.color = ['#4F46E5','#7C3AED','#06B6D4'][Math.floor(Math.random()*3)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > dom.canvas.width || this.y < 0 || this.y > dom.canvas.height) this.reset();
    }
    draw() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
      ctx.restore();
    }
  }

  function drawConnections() {
    const maxDist = 90;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < maxDist) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#4F46E5';
          ctx.globalAlpha = (1 - d/maxDist) * 0.1;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, dom.canvas.width, dom.canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
  }

  function init() {
    resize();
    const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 14000));
    particles = Array.from({ length: count }, () => new Particle());
    animate();
    window.addEventListener('resize', resize);
  }

  return { init };
})();

/* =====================================================
   9. CUSTOM CURSOR – disabled (using default OS cursor)
   ===================================================== */
function initCursor() {
  // Custom cursor disabled; default OS cursor is active.
}

/* =====================================================
   10. LOGOUT FLOW
   ===================================================== */
function openLogoutModal() {
  dom.logoutModal.hidden = false;
  dom.logoutModal.removeAttribute('hidden');
  dom.confirmLogout.focus();
}

function closeLogoutModal() {
  dom.logoutModal.hidden = true;
}

function performLogout() {
  closeLogoutModal();
  sessionStorage.removeItem('loggedUser');
  sessionStorage.removeItem('loggedEmail');
  showToast('👋 Logged out successfully. Goodbye!', 'info', 2000);
  setTimeout(() => { window.location.href = 'index.html'; }, 1000);
}

/* =====================================================
   11. DASHBOARD CARD INTERACTIONS
   ===================================================== */
function initCardInteractions() {
  const cards = {
    cardProfile:       { title: 'Profile',       msg: '👤 Profile settings coming soon!' },
    cardSettings:      { title: 'Settings',      msg: '⚙️ Settings panel coming soon!' },
    cardNotifications: { title: 'Notifications', msg: '🔔 You have 5 unread notifications!' },
    cardSecurity:      { title: 'Security',      msg: '🛡️ Your account is secure and verified.' },
  };

  Object.entries(cards).forEach(([id, info]) => {
    const card = $(id);
    if (!card) return;
    card.addEventListener('click', () => showToast(info.msg, 'info'));
    // Keyboard accessibility
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showToast(info.msg, 'info');
      }
    });
  });
}

/* =====================================================
   12. EVENT WIRING
   ===================================================== */
function wireEvents() {
  // Theme toggle
  dom.themeToggle.addEventListener('click', toggleTheme);

  // Logout
  dom.logoutBtn.addEventListener('click', openLogoutModal);
  dom.confirmLogout.addEventListener('click', performLogout);
  dom.cancelLogout.addEventListener('click', closeLogoutModal);

  // ESC key closes modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLogoutModal();
  });

  // Modal backdrop
  dom.logoutModal.addEventListener('click', e => {
    if (e.target === dom.logoutModal) closeLogoutModal();
  });

  // Card clicks
  initCardInteractions();
}

/* =====================================================
   13. GUARD – Redirect if not logged in
   ===================================================== */
function guardRoute() {
  const user = sessionStorage.getItem('loggedUser') || localStorage.getItem('userName');
  if (!user) {
    // Allow demo access if directly opened
    sessionStorage.setItem('loggedUser',  'Demo User');
    sessionStorage.setItem('loggedEmail', 'demo@secureauth.io');
  }
}

/* =====================================================
   14. INITIALISE
   ===================================================== */
function init() {
  guardRoute();
  applyTheme(state.theme);
  loadUserData();

  // Clock
  updateClock();
  setInterval(updateClock, 1000);

  // Session timer
  updateSessionTime();
  setInterval(updateSessionTime, 60000);

  // Particles & cursor
  particleSystem.init();
  initCursor();

  // Wire events
  wireEvents();

  // Welcome toast
  const name = sessionStorage.getItem('loggedUser') || 'User';
  setTimeout(() => showToast(`Welcome back, ${name}! 🎉`, 'success', 4000), 600);

  console.log('%cSecureAuth Dashboard ✓', 'color:#06B6D4;font-weight:700;font-size:14px;');
}

document.addEventListener('DOMContentLoaded', init);
