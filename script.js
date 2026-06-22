/**
 * SecureAuth – script.js
 * Advanced Login Authentication System
 * Vanilla ES6+ JavaScript
 */

/* =====================================================
   1. CONSTANTS & STATE
   ===================================================== */
const MAX_ATTEMPTS = 5;

const state = {
  loginAttempts: parseInt(localStorage.getItem('loginAttempts') || '0'),
  theme: localStorage.getItem('theme') || 'dark',
  passwordVisible: false,
  confirmVisible:  false,
};

/* =====================================================
   2. DOM REFERENCES
   ===================================================== */
const $ = id => document.getElementById(id);

const dom = {
  // Form
  form:          $('authForm'),
  fullName:      $('fullName'),
  email:         $('emailAddress'),
  password:      $('password'),
  confirm:       $('confirmPassword'),
  rememberMe:    $('rememberMe'),
  loginBtn:      $('loginBtn'),
  btnText:       $('btnText'),
  btnSpinner:    $('btnSpinner'),
  resetBtn:      $('resetBtn'),
  forgotLink:    $('forgotLink'),
  // Validation messages
  nameError:     $('nameError'),
  nameSuccess:   $('nameSuccess'),
  nameStatus:    $('nameStatus'),
  emailError:    $('emailError'),
  emailSuccess:  $('emailSuccess'),
  emailStatus:   $('emailStatus'),
  passwordError: $('passwordError'),
  passwordSuccess:$('passwordSuccess'),
  confirmError:  $('confirmError'),
  confirmSuccess:$('confirmSuccess'),
  // Password features
  togglePassword:$('togglePassword'),
  toggleConfirm: $('toggleConfirm'),
  strengthMeter: $('strengthMeter'),
  strengthLabel: $('strengthLabel'),
  bar1: $('bar1'), bar2: $('bar2'), bar3: $('bar3'), bar4: $('bar4'),
  strengthDesc:  $('passwordStrengthDesc'),
  generatePwBtn: $('generatePwBtn'),
  // UI
  themeToggle:   $('themeToggle'),
  themeIcon:     $('themeIcon'),
  clockDisplay:  $('clockDisplay'),
  toastContainer:$('toastContainer'),
  typingText:    $('typingText'),
  capsWarning:   $('capsWarning'),
  attemptCounter:$('attemptCounter'),
  attemptText:   $('attemptText'),
  // Modal
  forgotModal:   $('forgotModal'),
  modalClose:    $('modalClose'),
  resetEmail:    $('resetEmail'),
  sendResetBtn:  $('sendResetBtn'),
  // Cursor
  cursor:        $('cursor'),
  cursorFollower:$('cursorFollower'),
  // Canvas
  canvas:        $('particleCanvas'),
};

/* =====================================================
   3. THEME SYSTEM
   ===================================================== */
/**
 * Apply theme and persist to localStorage.
 * @param {string} theme - 'dark' | 'light'
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  dom.themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
  dom.themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  localStorage.setItem('theme', theme);
  state.theme = theme;
}

function toggleTheme() {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  showToast(next === 'dark' ? '🌙 Dark mode enabled' : '☀️ Light mode enabled', 'info');
}

/* =====================================================
   4. CLOCK
   ===================================================== */
function updateClock() {
  const now = new Date();
  const opts = { weekday:'short', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12: true };
  dom.clockDisplay.textContent = now.toLocaleString('en-US', opts);
}

/* =====================================================
   5. TOAST NOTIFICATIONS
   ===================================================== */
/**
 * Display a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {number} duration - ms
 */
function showToast(message, type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[type]}</span><span>${message}</span>`;
  dom.toastContainer.appendChild(toast);

  // Auto-remove
  const remove = () => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 320);
  };

  toast.addEventListener('click', remove);
  setTimeout(remove, duration);
}

/* =====================================================
   6. TYPING ANIMATION (Welcome Text)
   ===================================================== */
const welcomeMessages = [
  'Welcome Back! 👋',
  'Secure Login Portal',
  'Sign In to Continue',
];

let msgIndex = 0, charIndex = 0, isDeleting = false;

function typeAnimation() {
  const currentMsg = welcomeMessages[msgIndex];

  if (!isDeleting) {
    dom.typingText.textContent = currentMsg.slice(0, ++charIndex);
    if (charIndex === currentMsg.length) {
      isDeleting = true;
      setTimeout(typeAnimation, 2200);
      return;
    }
  } else {
    dom.typingText.textContent = currentMsg.slice(0, --charIndex);
    if (charIndex === 0) {
      isDeleting = false;
      msgIndex = (msgIndex + 1) % welcomeMessages.length;
    }
  }
  setTimeout(typeAnimation, isDeleting ? 55 : 90);
}

/* =====================================================
   7. PARTICLE SYSTEM
   ===================================================== */
const particleSystem = (() => {
  const ctx = dom.canvas.getContext('2d');
  let particles = [];
  let animFrame;

  function resize() {
    dom.canvas.width  = window.innerWidth;
    dom.canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * dom.canvas.width;
      this.y  = Math.random() * dom.canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r  = Math.random() * 1.8 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = ['#4F46E5','#7C3AED','#06B6D4'][Math.floor(Math.random()*3)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > dom.canvas.width ||
          this.y < 0 || this.y > dom.canvas.height) this.reset();
    }
    draw() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
      ctx.restore();
    }
  }

  function drawConnections() {
    const maxDist = 100;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#4F46E5';
          ctx.globalAlpha = (1 - dist / maxDist) * 0.12;
          ctx.lineWidth = 0.6;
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
    animFrame = requestAnimationFrame(animate);
  }

  function init() {
    resize();
    const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 12000));
    particles = Array.from({ length: count }, () => new Particle());
    animate();
    window.addEventListener('resize', () => { resize(); });
  }

  return { init };
})();

/* =====================================================
   8. CUSTOM CURSOR – disabled (using default OS cursor)
   ===================================================== */
function initCursor() {
  // Custom cursor disabled; default OS cursor is active.
  // The .cursor and .cursor-follower elements are hidden via CSS.
}

/* =====================================================
   9. CAPS LOCK DETECTION
   ===================================================== */
function initCapsLock() {
  [dom.password, dom.confirm].forEach(input => {
    input.addEventListener('keyup', e => {
      const capsOn = e.getModifierState && e.getModifierState('CapsLock');
      dom.capsWarning.hidden = !capsOn;
    });
    input.addEventListener('blur', () => { dom.capsWarning.hidden = true; });
  });
}

/* =====================================================
   10. VALIDATION ENGINE
   ===================================================== */

const validators = {
  name(value) {
    if (!value.trim()) return { ok: false, msg: '✗ Full name is required' };
    if (value.trim().length < 3) return { ok: false, msg: '✗ Minimum 3 characters required' };
    return { ok: true, msg: '✓ Name looks good!' };
  },

  email(value) {
    if (!value.trim()) return { ok: false, msg: '✗ Email address is required' };
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return { ok: false, msg: '✗ Invalid email address format' };
    return { ok: true, msg: '✓ Valid email address' };
  },

  password(value) {
    if (!value) return { ok: false, msg: '✗ Password is required' };
    if (value.length < 8)       return { ok: false, msg: '✗ Minimum 8 characters required' };
    if (!/[A-Z]/.test(value))   return { ok: false, msg: '✗ At least one uppercase letter required' };
    if (!/[a-z]/.test(value))   return { ok: false, msg: '✗ At least one lowercase letter required' };
    if (!/[0-9]/.test(value))   return { ok: false, msg: '✗ At least one number required' };
    if (!/[^A-Za-z0-9]/.test(value)) return { ok: false, msg: '✗ At least one special character required' };
    return { ok: true, msg: '✓ Strong password!' };
  },

  confirm(value, reference) {
    if (!value) return { ok: false, msg: '✗ Please confirm your password' };
    if (value !== reference) return { ok: false, msg: '✗ Passwords do not match' };
    return { ok: true, msg: '✓ Passwords match!' };
  },
};

/**
 * Apply validation result to a field group.
 */
function applyResult(input, errorEl, successEl, statusEl, result) {
  if (result === null) {
    input.classList.remove('input-valid', 'input-invalid');
    errorEl.textContent   = '';
    successEl.textContent = '';
    statusEl.textContent  = '';
    return;
  }
  input.classList.toggle('input-valid',   result.ok);
  input.classList.toggle('input-invalid', !result.ok);
  errorEl.textContent   = result.ok ? '' : result.msg;
  successEl.textContent = result.ok ? result.msg : '';
  statusEl.textContent  = result.ok ? '✓' : '✗';
}

/* =====================================================
   11. PASSWORD STRENGTH METER
   ===================================================== */
function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { level: 1, label: 'Weak',      cls: 'active-weak',    color: '#EF4444' };
  if (score === 2) return { level: 2, label: 'Medium',   cls: 'active-medium',  color: '#F59E0B' };
  if (score === 3) return { level: 3, label: 'Strong',   cls: 'active-strong',  color: '#10B981' };
  return           { level: 4, label: 'Very Strong', cls: 'active-vstrong', color: '#06B6D4' };
}

function updateStrengthMeter(pw) {
  const bars = [dom.bar1, dom.bar2, dom.bar3, dom.bar4];

  if (!pw) {
    dom.strengthMeter.classList.remove('visible');
    bars.forEach(b => b.className = 'strength-bar');
    dom.strengthLabel.textContent = '';
    dom.strengthDesc.textContent  = '';
    return;
  }

  dom.strengthMeter.classList.add('visible');
  const s = getPasswordStrength(pw);

  bars.forEach((b, i) => {
    b.className = 'strength-bar';
    if (i < s.level) b.classList.add(s.cls);
  });

  dom.strengthLabel.textContent = s.label;
  dom.strengthLabel.style.color = s.color;
  dom.strengthDesc.textContent  = `Password strength: ${s.label}`;
}

/* =====================================================
   12. PASSWORD GENERATOR
   ===================================================== */
function generatePassword() {
  const upper  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower  = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const all = upper + lower + digits + special;

  // Guarantee at least one of each category
  let pw = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  for (let i = 4; i < 14; i++) {
    pw.push(all[Math.floor(Math.random() * all.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = pw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pw[i], pw[j]] = [pw[j], pw[i]];
  }

  const generated = pw.join('');
  dom.password.value = generated;
  dom.password.type  = 'text'; // reveal it
  state.passwordVisible = true;
  updateEyeIcon('eyeIcon1', true);
  updateStrengthMeter(generated);
  validateField('password');
  showToast('🔑 Strong password generated! Copy it now.', 'success', 5000);
}

/* =====================================================
   13. SHOW / HIDE PASSWORD
   ===================================================== */
function updateEyeIcon(iconId, isVisible) {
  const icon = $(iconId);
  if (isVisible) {
    icon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
  } else {
    icon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
  }
}

function togglePasswordVisibility(inputEl, visibleKey, iconId, btnEl) {
  state[visibleKey] = !state[visibleKey];
  inputEl.type = state[visibleKey] ? 'text' : 'password';
  updateEyeIcon(iconId, state[visibleKey]);
  btnEl.setAttribute('aria-label', state[visibleKey] ? 'Hide password' : 'Show password');
}

/* =====================================================
   14. REAL-TIME FIELD VALIDATION
   ===================================================== */
function validateField(field) {
  switch (field) {
    case 'name':
      applyResult(dom.fullName, dom.nameError, dom.nameSuccess, dom.nameStatus,
        validators.name(dom.fullName.value));
      break;
    case 'email':
      applyResult(dom.email, dom.emailError, dom.emailSuccess, dom.emailStatus,
        validators.email(dom.email.value));
      break;
    case 'password': {
      const res = validators.password(dom.password.value);
      applyResult(dom.password, dom.passwordError, dom.passwordSuccess, { textContent: '' }, res);
      updateStrengthMeter(dom.password.value);
      // Re-validate confirm if already filled
      if (dom.confirm.value) validateField('confirm');
      break;
    }
    case 'confirm':
      applyResult(dom.confirm, dom.confirmError, dom.confirmSuccess, { textContent: '' },
        validators.confirm(dom.confirm.value, dom.password.value));
      break;
  }
}

/* =====================================================
   15. FULL FORM VALIDATION (on Submit)
   ===================================================== */
function validateAll() {
  const results = {
    name:    validators.name(dom.fullName.value),
    email:   validators.email(dom.email.value),
    password:validators.password(dom.password.value),
    confirm: validators.confirm(dom.confirm.value, dom.password.value),
  };

  // Apply all results visually
  applyResult(dom.fullName, dom.nameError, dom.nameSuccess, dom.nameStatus, results.name);
  applyResult(dom.email, dom.emailError, dom.emailSuccess, dom.emailStatus, results.email);
  applyResult(dom.password, dom.passwordError, dom.passwordSuccess, { textContent: '' }, results.password);
  applyResult(dom.confirm, dom.confirmError, dom.confirmSuccess, { textContent: '' }, results.confirm);

  // Alert for first error (as required)
  if (!results.name.ok)     { alert('⚠️ ' + results.name.msg.replace('✗ ', ''));    return false; }
  if (!results.email.ok)    { alert('⚠️ ' + results.email.msg.replace('✗ ', ''));   return false; }
  if (!results.password.ok) { alert('⚠️ ' + results.password.msg.replace('✗ ', '')); return false; }
  if (!results.confirm.ok)  { alert('⚠️ Passwords do not match');                    return false; }

  return true;
}

/* =====================================================
   16. LOGIN ATTEMPT COUNTER
   ===================================================== */
function recordFailedAttempt() {
  state.loginAttempts++;
  localStorage.setItem('loginAttempts', state.loginAttempts);
  const remaining = MAX_ATTEMPTS - state.loginAttempts;

  if (state.loginAttempts >= MAX_ATTEMPTS) {
    dom.attemptCounter.hidden = false;
    dom.attemptText.textContent = `🔒 Too many failed attempts. Account temporarily locked.`;
    dom.loginBtn.disabled = true;
    showToast('Account locked due to too many failed attempts.', 'error', 6000);

    // Unlock after 30s (demo)
    setTimeout(() => {
      state.loginAttempts = 0;
      localStorage.setItem('loginAttempts', 0);
      dom.loginBtn.disabled = false;
      dom.attemptCounter.hidden = true;
      showToast('Account unlocked. Please try again.', 'info');
    }, 30000);
  } else if (state.loginAttempts >= 2) {
    dom.attemptCounter.hidden = false;
    dom.attemptText.textContent = `⚠️ ${state.loginAttempts} failed attempt(s). ${remaining} remaining.`;
  }
}

function resetAttempts() {
  state.loginAttempts = 0;
  localStorage.setItem('loginAttempts', 0);
  dom.attemptCounter.hidden = true;
}

/* =====================================================
   17. LOCAL STORAGE – LOAD SAVED DATA
   ===================================================== */
function loadSavedData() {
  const savedName  = localStorage.getItem('userName');
  const savedEmail = localStorage.getItem('userEmail');
  const savedRemember = localStorage.getItem('rememberMe') === 'true';

  if (savedRemember) {
    dom.rememberMe.checked = true;
    if (savedName)  dom.fullName.value = savedName;
    if (savedEmail) dom.email.value    = savedEmail;
    // Trigger validation visuals if pre-filled
    if (savedName)  validateField('name');
    if (savedEmail) validateField('email');
  }
}

function saveUserData() {
  if (dom.rememberMe.checked) {
    localStorage.setItem('userName',    dom.fullName.value.trim());
    localStorage.setItem('userEmail',   dom.email.value.trim());
    localStorage.setItem('rememberMe',  'true');
  } else {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('rememberMe');
  }
  // Always save for dashboard
  sessionStorage.setItem('loggedUser',  dom.fullName.value.trim());
  sessionStorage.setItem('loggedEmail', dom.email.value.trim());
}

/* =====================================================
   18. LOGIN FLOW
   ===================================================== */
function handleLogin(e) {
  e.preventDefault();

  if (!validateAll()) {
    recordFailedAttempt();
    return;
  }

  // Show loading state
  dom.loginBtn.disabled   = true;
  dom.btnText.hidden      = true;
  dom.btnSpinner.hidden   = false;

  // Simulate async login (2 seconds)
  setTimeout(() => {
    // Restore button
    dom.loginBtn.disabled   = false;
    dom.btnText.hidden      = false;
    dom.btnSpinner.hidden   = true;

    saveUserData();
    resetAttempts();

    // Required alert
    alert('✅ Login Successful! Welcome, ' + dom.fullName.value.trim() + '!');
    showToast('Login successful! Redirecting…', 'success');

    // Redirect to dashboard
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
  }, 2000);
}

/* =====================================================
   19. RESET FORM
   ===================================================== */
function handleReset() {
  const confirmed = confirm('⚠️ Are you sure you want to reset all fields?');
  if (!confirmed) return;

  dom.form.reset();
  // Clear validation states
  [dom.fullName, dom.email, dom.password, dom.confirm].forEach(inp => {
    inp.classList.remove('input-valid', 'input-invalid');
  });
  [dom.nameError, dom.nameSuccess, dom.emailError, dom.emailSuccess,
   dom.passwordError, dom.passwordSuccess, dom.confirmError, dom.confirmSuccess].forEach(el => {
    el.textContent = '';
  });
  [dom.nameStatus, dom.emailStatus].forEach(el => el.textContent = '');
  updateStrengthMeter('');
  // Reset password visibility
  dom.password.type = 'password'; state.passwordVisible = false; updateEyeIcon('eyeIcon1', false);
  dom.confirm.type  = 'password'; state.confirmVisible  = false; updateEyeIcon('eyeIcon2', false);
  dom.capsWarning.hidden = true;

  showToast('Form has been reset.', 'warning');
  dom.fullName.focus();
}

/* =====================================================
   20. FORGOT PASSWORD MODAL
   ===================================================== */
function openForgotModal() {
  dom.forgotModal.hidden = false;
  dom.forgotModal.removeAttribute('hidden');
  dom.resetEmail.focus();
}

function closeForgotModal() {
  dom.forgotModal.hidden = true;
}

function sendResetLink() {
  const email = dom.resetEmail.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!email)    { alert('⚠️ Please enter your email address.'); return; }
  if (!emailOk)  { alert('⚠️ Invalid Email Address.'); return; }

  closeForgotModal();
  showToast(`📧 Reset link sent to ${email}`, 'success', 5000);
}

/* =====================================================
   21. KEYBOARD NAVIGATION HELPERS
   ===================================================== */
function initKeyboardHelpers() {
  // Enter key submits form from any field
  dom.form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      dom.loginBtn.click();
    }
  });

  // ESC closes modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeForgotModal();
  });

  // Modal backdrop click
  dom.forgotModal.addEventListener('click', e => {
    if (e.target === dom.forgotModal) closeForgotModal();
  });
}

/* =====================================================
   22. EVENT WIRING
   ===================================================== */
function wireEvents() {
  // Theme
  dom.themeToggle.addEventListener('click', toggleTheme);

  // Real-time validation
  dom.fullName.addEventListener('input', () => validateField('name'));
  dom.email.addEventListener('input',    () => validateField('email'));
  dom.password.addEventListener('input', () => validateField('password'));
  dom.confirm.addEventListener('input',  () => validateField('confirm'));

  // Auto-focus
  dom.fullName.focus();

  // Password toggles
  dom.togglePassword.addEventListener('click', () =>
    togglePasswordVisibility(dom.password, 'passwordVisible', 'eyeIcon1', dom.togglePassword));
  dom.toggleConfirm.addEventListener('click', () =>
    togglePasswordVisibility(dom.confirm, 'confirmVisible', 'eyeIcon2', dom.toggleConfirm));

  // Password generator
  dom.generatePwBtn.addEventListener('click', generatePassword);

  // Form submit & reset
  dom.form.addEventListener('submit', handleLogin);
  dom.resetBtn.addEventListener('click', handleReset);

  // Forgot password
  dom.forgotLink.addEventListener('click', e => { e.preventDefault(); openForgotModal(); });
  dom.modalClose.addEventListener('click', closeForgotModal);
  dom.sendResetBtn.addEventListener('click', sendResetLink);

  // Caps lock
  initCapsLock();

  // Keyboard helpers
  initKeyboardHelpers();
}

/* =====================================================
   23. INITIALISE
   ===================================================== */
function init() {
  // Apply saved theme
  applyTheme(state.theme);

  // Start clock
  updateClock();
  setInterval(updateClock, 1000);

  // Typing animation
  typeAnimation();

  // Particles
  particleSystem.init();

  // Custom cursor
  initCursor();

  // Load persisted user data
  loadSavedData();

  // Wire all events
  wireEvents();

  // Attempt counter restore
  if (state.loginAttempts >= 2) {
    dom.attemptCounter.hidden = false;
    dom.attemptText.textContent = `⚠️ ${state.loginAttempts} previous failed attempt(s).`;
  }

  console.log('%cSecureAuth Loaded ✓', 'color:#4F46E5;font-weight:700;font-size:14px;');
}

// Boot
document.addEventListener('DOMContentLoaded', init);
