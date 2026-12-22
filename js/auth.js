/**
 * CreditBoost - Authentication Module (auth.js)
 * Handles Login, Registration, Password Toggle, Form Validation & Demo Login
 */

(function (window) {
  'use strict';

  const { DataService, DEFAULT_DEMO_USER, showToast } = window.CreditBoost;

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add('is-invalid');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('visible');
      }
      return false;
    } else {
      inputEl.classList.remove('is-invalid');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('visible');
      }
      return true;
    }
  }

  function showAuthAlert(alertEl, message, type = 'error') {
    if (!alertEl) return;
    alertEl.className = `auth-alert visible ${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    alertEl.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
  }

  function initPasswordToggles() {
    const toggleBtns = document.querySelectorAll('[data-toggle-password]');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        const icon = btn.querySelector('i');
        if (!input) return;

        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        if (icon) {
          icon.classList.toggle('fa-eye', !isPassword);
          icon.classList.toggle('fa-eye-slash', isPassword);
        }
      });
    });
  }

  function initLoginPage() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const rememberCheck = document.getElementById('rememberMe');
    const emailError = document.getElementById('loginEmailError');
    const passwordError = document.getElementById('loginPasswordError');
    const authAlert = document.getElementById('loginAlert');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const demoFillBtn = document.getElementById('fillDemoBtn');
    const forgotLink = document.getElementById('forgotPasswordLink');

    // Prefill remembered email
    const rememberedEmail = localStorage.getItem('cb_remembered_email');
    if (rememberedEmail) {
      emailInput.value = rememberedEmail;
      if (rememberCheck) rememberCheck.checked = true;
    }

    if (demoFillBtn) {
      demoFillBtn.addEventListener('click', () => {
        emailInput.value = DEFAULT_DEMO_USER.email;
        passwordInput.value = DEFAULT_DEMO_USER.password;
        setFieldError(emailInput, emailError, '');
        setFieldError(passwordInput, passwordError, '');
        showToast('Demo Credentials Filled', 'Click Login to enter the dashboard.', 'info');
      });
    }

    if (forgotLink) {
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(
          'Password Reset (Demo)',
          'Use demo credentials ronit.gandhi@example.in / Password@123 or register a new account.',
          'info'
        );
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (authAlert) authAlert.className = 'auth-alert';

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmailValid = setFieldError(
        emailInput,
        emailError,
        !email ? 'Email address is required.' : !emailRegex.test(email) ? 'Please enter a valid email address.' : ''
      );

      const isPasswordValid = setFieldError(
        passwordInput,
        passwordError,
        !password ? 'Password is required.' : password.length < 6 ? 'Password must be at least 6 characters.' : ''
      );

      if (!isEmailValid || !isPasswordValid) return;

      // Loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Signing in...';

      setTimeout(() => {
        const users = DataService.getUsers();
        const user = users.find(
          u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (!user) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Login to Dashboard <i class="fa-solid fa-arrow-right"></i>';
          showAuthAlert(authAlert, 'Invalid email or password. Try the demo account below.', 'error');
          return;
        }

        if (rememberCheck && rememberCheck.checked) {
          localStorage.setItem('cb_remembered_email', email);
        } else {
          localStorage.removeItem('cb_remembered_email');
        }

        DataService.setSession(user);
        showAuthAlert(authAlert, 'Login successful! Redirecting to your dashboard...', 'success');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 500);
      }, 450);
    });
  }

  function initRegisterPage() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    const nameInput = document.getElementById('regName');
    const emailInput = document.getElementById('regEmail');
    const phoneInput = document.getElementById('regPhone');
    const passwordInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regConfirmPassword');
    const termsCheck = document.getElementById('regTerms');

    const nameError = document.getElementById('regNameError');
    const emailError = document.getElementById('regEmailError');
    const phoneError = document.getElementById('regPhoneError');
    const passwordError = document.getElementById('regPasswordError');
    const confirmError = document.getElementById('regConfirmError');
    const termsError = document.getElementById('regTermsError');
    const authAlert = document.getElementById('registerAlert');
    const submitBtn = document.getElementById('registerSubmitBtn');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (authAlert) authAlert.className = 'auth-alert';

      const fullName = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();
      const password = passwordInput.value;
      const confirm = confirmInput.value;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneDigits = phone.replace(/\D/g, '');

      const v1 = setFieldError(
        nameInput,
        nameError,
        fullName.length < 3 ? 'Please enter your full name (min 3 characters).' : ''
      );
      const v2 = setFieldError(
        emailInput,
        emailError,
        !emailRegex.test(email) ? 'Please enter a valid email address.' : ''
      );
      const v3 = setFieldError(
        phoneInput,
        phoneError,
        phoneDigits.length < 10 ? 'Please enter a valid 10-digit Indian mobile number.' : ''
      );
      const v4 = setFieldError(
        passwordInput,
        passwordError,
        password.length < 8 ? 'Password must be at least 8 characters long.' : ''
      );
      const v5 = setFieldError(
        confirmInput,
        confirmError,
        confirm !== password ? 'Passwords do not match.' : ''
      );

      let v6 = true;
      if (!termsCheck.checked) {
        if (termsError) {
          termsError.textContent = 'You must accept the terms and conditions to continue.';
          termsError.classList.add('visible');
        }
        v6 = false;
      } else if (termsError) {
        termsError.classList.remove('visible');
      }

      if (!(v1 && v2 && v3 && v4 && v5 && v6)) return;

      const users = DataService.getUsers();
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        showAuthAlert(authAlert, 'An account with this email already exists. Please login.', 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Creating Account...';

      setTimeout(() => {
        const newUser = {
          id: 'user_' + Date.now(),
          fullName,
          email,
          phone,
          password,
          employmentType: 'Salaried',
          companyName: 'Not specified',
          city: 'India',
          createdAt: new Date().toISOString()
        };

        DataService.saveUser(newUser);
        DataService.ensureUserSeed(newUser.id);
        DataService.setSession(newUser);

        showAuthAlert(authAlert, 'Account created! Taking you to your dashboard...', 'success');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 600);
      }, 500);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    initLoginPage();
    initRegisterPage();
  });
})(window);
