/**
 * CreditBoost - Core Application Utilities & LocalStorage Data Service
 * Structured with a modular DataService layer so Firebase Auth & Firestore
 * can replace localStorage in Phase 2 without rewriting UI modules.
 */

(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    USERS: 'cb_users',
    SESSION: 'cb_session',
    FINANCIAL_PREFIX: 'cb_financial_',
    RECOMMENDATIONS_PREFIX: 'cb_recommendations_',
    HABITS_PREFIX: 'cb_habits_',
    ACTIVITIES_PREFIX: 'cb_activities_',
    SCORE_HISTORY_PREFIX: 'cb_score_history_'
  };

  // Default seeded demo user for instant interview/demo walkthroughs
  const DEFAULT_DEMO_USER = {
    id: 'demo_user_1',
    fullName: 'Ronit Gandhi',
    email: 'ronit.gandhi@example.in',
    phone: '+91 98765 43210',
    password: 'Password@123',
    employmentType: 'Salaried',
    companyName: 'SURE Financial',
    city: 'Bengaluru, Karnataka',
    createdAt: '2026-01-15T09:00:00.000Z'
  };

  const DEFAULT_FINANCIAL_PROFILE = {
    monthlyIncome: 85000,
    employmentType: 'Salaried',
    totalCreditLimit: 250000,
    currentBalance: 60000,
    activeCreditCards: 2,
    loanType: 'Personal Loan',
    outstandingLoan: 320000,
    monthlyEmi: 14500,
    loanPaymentStatus: 'Regular (On Time)',
    onTimePayments: 28,
    missedPayments: 0,
    latePayments: 1,
    updatedAt: new Date().toISOString()
  };

  const DEFAULT_SCORE_HISTORY = [
    { month: 'Jul', score: 694 },
    { month: 'Aug', score: 702 },
    { month: 'Sep', score: 710 },
    { month: 'Oct', score: 719 },
    { month: 'Nov', score: 731 },
    { month: 'Dec', score: 742 }
  ];

  const DEFAULT_RECOMMENDATIONS = [
    {
      id: 'rec_1',
      category: 'Payment History',
      title: 'Enable Auto-Debit (NACH) for All Monthly EMIs',
      explanation: 'Payment history carries the highest weight in creditworthiness models. Automating EMI and card minimum payments prevents accidental delays.',
      priority: 'High',
      steps: [
        'Log in to your net banking or UPI AutoPay mandate portal.',
        'Set up NACH auto-debit at least 3 days before your EMI due date.',
        'Maintain a buffer balance of ₹15,000 in your primary salary account.'
      ],
      expectedBenefit: 'Supports consistent on-time payment streaks over time',
      completed: false
    },
    {
      id: 'rec_2',
      category: 'Credit Utilization',
      title: 'Keep Credit Card Utilization Below 30%',
      explanation: 'Using a lower share of your ₹2,50,000 total credit limit signals disciplined credit management and lower dependency on revolving debt.',
      priority: 'High',
      steps: [
        'Aim to keep monthly card spends under ₹75,000 across all cards.',
        'Pay down high-balance cards mid-cycle before the statement generation date.',
        'Spread recurring utility bills evenly across active cards.'
      ],
      expectedBenefit: 'Helps strengthen your utilization ratio profile',
      completed: true
    },
    {
      id: 'rec_3',
      category: 'Credit Applications',
      title: 'Pause New Unsecured Loan & Card Applications',
      explanation: 'Each new credit application triggers a hard inquiry on your credit file. Multiple inquiries within a short window can signal credit hunger.',
      priority: 'Medium',
      steps: [
        'Avoid applying for instant personal loans or BNPL accounts for 6 months.',
        'Use soft-check pre-qualification tools before submitting formal applications.',
        'Space out any essential credit requests by at least 4–6 months.'
      ],
      expectedBenefit: 'Minimizes hard inquiry impact on your credit profile',
      completed: false
    },
    {
      id: 'rec_4',
      category: 'Outstanding Debt',
      title: 'Prepay High-Interest Personal Loan Principal',
      explanation: 'Reducing your outstanding ₹3,20,000 loan balance lowers your overall debt-to-income burden and frees up monthly cash flow.',
      priority: 'Medium',
      steps: [
        'Allocate 20% of annual bonuses or tax refunds toward principal prepayment.',
        'Check with your lender for zero-foreclosure-fee windows.',
        'Keep your EMI-to-income ratio comfortably below 35%.'
      ],
      expectedBenefit: 'Gradually lowers total debt load and improves DTI ratio',
      completed: false
    },
    {
      id: 'rec_5',
      category: 'Credit Mix',
      title: 'Maintain a Balanced Secured & Unsecured Mix',
      explanation: 'A healthy combination of revolving credit cards and installment loans demonstrates your ability to manage different credit structures.',
      priority: 'Low',
      steps: [
        'Keep your oldest active credit card open to preserve credit age.',
        'Avoid closing zero-annual-fee cards unless necessary.',
        'Continue timely servicing of your existing installment loan.'
      ],
      expectedBenefit: 'Preserves average credit age and healthy account diversity',
      completed: true
    },
    {
      id: 'rec_6',
      category: 'Payment History',
      title: 'Clear Card Statement Balances in Full Every Month',
      explanation: 'Paying only the minimum due attracts high APR charges (36%–42% p.a. in India) and keeps balances elevated across billing cycles.',
      priority: 'High',
      steps: [
        'Review your credit card statement 5 days before the due date.',
        'Set a calendar alert for the full Total Amount Due (TAD).',
        'Avoid carrying forward revolving balances on lifestyle spends.'
      ],
      expectedBenefit: 'Eliminates revolving interest and stabilizes utilization',
      completed: false
    }
  ];

  const DEFAULT_HABITS = [
    { id: 'hab_1', label: 'Paid all monthly EMIs before due date', streak: '6 months', checked: true },
    { id: 'hab_2', label: 'Kept credit card utilization under 30%', streak: '3 months', checked: true },
    { id: 'hab_3', label: 'Checked monthly credit statement for errors', streak: '2 months', checked: false },
    { id: 'hab_4', label: 'Avoided new hard credit inquiries this month', streak: '4 months', checked: true },
    { id: 'hab_5', label: 'Set aside emergency fund for 1x EMI buffer', streak: '1 month', checked: false }
  ];

  const DEFAULT_ACTIVITIES = [
    {
      id: 'act_1',
      title: 'Personal Loan EMI Paid On Time',
      time: '2 days ago • HDFC Bank',
      amount: '₹14,500',
      type: 'success',
      icon: 'fa-check'
    },
    {
      id: 'act_2',
      title: 'Credit Card Utilization Updated (24%)',
      time: '5 days ago • 2 Active Cards',
      amount: '₹60,000',
      type: 'primary',
      icon: 'fa-credit-card'
    },
    {
      id: 'act_3',
      title: 'Recommendation Completed: Utilization < 30%',
      time: '1 week ago • Credit Utilization',
      amount: 'Done',
      type: 'teal',
      icon: 'fa-award'
    },
    {
      id: 'act_4',
      title: 'Monthly Financial Profile Reviewed',
      time: '2 weeks ago • Income ₹85,000',
      amount: 'Verified',
      type: 'primary',
      icon: 'fa-file-invoice-dollar'
    }
  ];

  // Utility: Format currency in Indian Rupees (INR)
  function formatINR(amount) {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  }

  function getInitials(name) {
    if (!name) return 'CB';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // Simulated CIBIL-style Demo Score Calculator (300 - 900)
  function calculateDemoScore(profile) {
    if (!profile) return 742;
    let score = 700;

    // Utilization impact
    const limit = Number(profile.totalCreditLimit) || 1;
    const balance = Number(profile.currentBalance) || 0;
    const utilization = (balance / limit) * 100;

    if (utilization <= 15) score += 48;
    else if (utilization <= 30) score += 32;
    else if (utilization <= 50) score += 5;
    else if (utilization <= 75) score -= 25;
    else score -= 55;

    // Payment history impact
    const onTime = Number(profile.onTimePayments) || 0;
    const late = Number(profile.latePayments) || 0;
    const missed = Number(profile.missedPayments) || 0;

    score += Math.min(onTime * 1.2, 35);
    score -= late * 18;
    score -= missed * 38;

    // Loan status impact
    if (profile.loanPaymentStatus === 'Overdue') score -= 45;
    else if (profile.loanPaymentStatus === 'Occasional Delay') score -= 20;
    else score += 10;

    // Clamp between 300 and 900
    return Math.max(300, Math.min(900, Math.round(score)));
  }

  function getScoreCategory(score) {
    if (score >= 800) return { label: 'Excellent', badgeClass: 'badge-teal', color: '#14B8A6' };
    if (score >= 750) return { label: 'Very Good', badgeClass: 'badge-teal', color: '#14B8A6' };
    if (score >= 650) return { label: 'Good', badgeClass: 'badge-primary', color: '#2563EB' };
    if (score >= 550) return { label: 'Fair', badgeClass: 'badge-warning', color: '#F59E0B' };
    return { label: 'Poor', badgeClass: 'badge-danger', color: '#EF4444' };
  }

  // Toast Notification System
  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(title, message, type = 'info') {
    const container = ensureToastContainer();
    const icons = {
      success: 'fa-circle-check',
      error: 'fa-circle-exclamation',
      warning: 'fa-triangle-exclamation',
      info: 'fa-circle-info'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${icons[type] || icons.info} toast-icon"></i>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Close notification">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4200);
  }

  // Data Service (LocalStorage-backed, Firebase-ready interface)
  const DataService = {
    seedDefaults() {
      const users = this.getUsers();
      const demoIdx = users.findIndex(u => u.id === DEFAULT_DEMO_USER.id);
      if (demoIdx === -1) {
        users.push(DEFAULT_DEMO_USER);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      } else if (
        users[demoIdx].fullName !== DEFAULT_DEMO_USER.fullName ||
        users[demoIdx].companyName !== DEFAULT_DEMO_USER.companyName
      ) {
        users[demoIdx] = { ...users[demoIdx], ...DEFAULT_DEMO_USER };
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        const session = this.getSession();
        if (session && session.id === DEFAULT_DEMO_USER.id) {
          this.setSession(users[demoIdx]);
        }
      }
      this.ensureUserSeed(DEFAULT_DEMO_USER.id);
    },

    ensureUserSeed(userId) {
      if (!localStorage.getItem(STORAGE_KEYS.FINANCIAL_PREFIX + userId)) {
        localStorage.setItem(
          STORAGE_KEYS.FINANCIAL_PREFIX + userId,
          JSON.stringify(DEFAULT_FINANCIAL_PROFILE)
        );
      }
      if (!localStorage.getItem(STORAGE_KEYS.RECOMMENDATIONS_PREFIX + userId)) {
        localStorage.setItem(
          STORAGE_KEYS.RECOMMENDATIONS_PREFIX + userId,
          JSON.stringify(DEFAULT_RECOMMENDATIONS)
        );
      }
      if (!localStorage.getItem(STORAGE_KEYS.HABITS_PREFIX + userId)) {
        localStorage.setItem(
          STORAGE_KEYS.HABITS_PREFIX + userId,
          JSON.stringify(DEFAULT_HABITS)
        );
      }
      if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES_PREFIX + userId)) {
        localStorage.setItem(
          STORAGE_KEYS.ACTIVITIES_PREFIX + userId,
          JSON.stringify(DEFAULT_ACTIVITIES)
        );
      }
      if (!localStorage.getItem(STORAGE_KEYS.SCORE_HISTORY_PREFIX + userId)) {
        localStorage.setItem(
          STORAGE_KEYS.SCORE_HISTORY_PREFIX + userId,
          JSON.stringify(DEFAULT_SCORE_HISTORY)
        );
      }
    },

    getUsers() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
      } catch {
        return [];
      }
    },

    saveUser(user) {
      const users = this.getUsers();
      const idx = users.findIndex(u => u.id === user.id);
      if (idx >= 0) users[idx] = user;
      else users.push(user);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      // Update active session if it matches
      const session = this.getSession();
      if (session && session.id === user.id) {
        this.setSession(user);
      }
    },

    getSession() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION));
      } catch {
        return null;
      }
    },

    setSession(user) {
      const safeSession = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        employmentType: user.employmentType || 'Salaried',
        companyName: user.companyName || '',
        city: user.city || ''
      };
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeSession));
    },

    clearSession() {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    },

    getCurrentUser() {
      this.seedDefaults();
      let session = this.getSession();
      if (!session) return null;
      const users = this.getUsers();
      return users.find(u => u.id === session.id) || session;
    },

    getFinancialProfile(userId) {
      this.ensureUserSeed(userId);
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.FINANCIAL_PREFIX + userId));
    },

    saveFinancialProfile(userId, profile) {
      const updated = { ...profile, updatedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEYS.FINANCIAL_PREFIX + userId, JSON.stringify(updated));

      // Update latest score point in history
      const newScore = calculateDemoScore(updated);
      const history = this.getScoreHistory(userId);
      if (history.length > 0) {
        history[history.length - 1].score = newScore;
        localStorage.setItem(STORAGE_KEYS.SCORE_HISTORY_PREFIX + userId, JSON.stringify(history));
      }

      this.addActivity(userId, {
        title: 'Financial Profile Updated',
        time: 'Just now • Self-reported',
        amount: `Score ${newScore}`,
        type: 'primary',
        icon: 'fa-sliders'
      });

      return updated;
    },

    resetFinancialProfile(userId) {
      localStorage.setItem(
        STORAGE_KEYS.FINANCIAL_PREFIX + userId,
        JSON.stringify(DEFAULT_FINANCIAL_PROFILE)
      );
      localStorage.setItem(
        STORAGE_KEYS.SCORE_HISTORY_PREFIX + userId,
        JSON.stringify(DEFAULT_SCORE_HISTORY)
      );
      return DEFAULT_FINANCIAL_PROFILE;
    },

    getRecommendations(userId) {
      this.ensureUserSeed(userId);
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.RECOMMENDATIONS_PREFIX + userId));
    },

    toggleRecommendation(userId, recId) {
      const recs = this.getRecommendations(userId);
      const idx = recs.findIndex(r => r.id === recId);
      if (idx >= 0) {
        recs[idx].completed = !recs[idx].completed;
        localStorage.setItem(STORAGE_KEYS.RECOMMENDATIONS_PREFIX + userId, JSON.stringify(recs));

        if (recs[idx].completed) {
          this.addActivity(userId, {
            title: `Completed: ${recs[idx].title}`,
            time: `Just now • ${recs[idx].category}`,
            amount: 'Done',
            type: 'teal',
            icon: 'fa-circle-check'
          });
        }
      }
      return recs;
    },

    getHabits(userId) {
      this.ensureUserSeed(userId);
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS_PREFIX + userId));
    },

    toggleHabit(userId, habitId) {
      const habits = this.getHabits(userId);
      const idx = habits.findIndex(h => h.id === habitId);
      if (idx >= 0) {
        habits[idx].checked = !habits[idx].checked;
        localStorage.setItem(STORAGE_KEYS.HABITS_PREFIX + userId, JSON.stringify(habits));
      }
      return habits;
    },

    getScoreHistory(userId) {
      this.ensureUserSeed(userId);
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCORE_HISTORY_PREFIX + userId));
    },

    getActivities(userId) {
      this.ensureUserSeed(userId);
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES_PREFIX + userId));
    },

    addActivity(userId, activity) {
      const list = this.getActivities(userId);
      list.unshift({
        id: 'act_' + Date.now(),
        ...activity
      });
      localStorage.setItem(
        STORAGE_KEYS.ACTIVITIES_PREFIX + userId,
        JSON.stringify(list.slice(0, 8))
      );
    }
  };

  // Require Authentication for internal app pages
  function requireAuth() {
    DataService.seedDefaults();
    let user = DataService.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    return user;
  }

  // Initialize Sidebar, Mobile Drawer, User Info, and Logout
  function initAppShell(user) {
    if (!user) return;

    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const menuBtn = document.getElementById('topbarMenuBtn');
    const closeBtn = document.getElementById('sidebarCloseBtn');

    function openSidebar() {
      if (sidebar) sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('visible');
    }

    function closeSidebar() {
      if (sidebar) sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('visible');
    }

    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeSidebar);

    // Populate sidebar user card
    const avatarEls = document.querySelectorAll('[data-user-initials]');
    avatarEls.forEach(el => {
      el.textContent = getInitials(user.fullName);
    });

    const nameEls = document.querySelectorAll('[data-user-name]');
    nameEls.forEach(el => {
      el.textContent = user.fullName;
    });

    const emailEls = document.querySelectorAll('[data-user-email]');
    emailEls.forEach(el => {
      el.textContent = user.email;
    });

    // Logout buttons
    const logoutBtns = document.querySelectorAll('[data-logout-btn]');
    logoutBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        DataService.clearSession();
        showToast('Logged Out', 'You have been signed out safely.', 'info');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 550);
      });
    });
  }

  // Landing Page Interactions (Mobile Nav + FAQ Accordion)
  function initLandingPage() {
    const navbar = document.getElementById('landingNavbar');
    const toggle = document.getElementById('mobileMenuToggle');
    if (navbar && toggle) {
      toggle.addEventListener('click', () => {
        navbar.classList.toggle('mobile-open');
      });
    }

    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        faqItems.forEach(other => {
          other.classList.remove('open');
          const otherAns = other.querySelector('.faq-answer');
          if (otherAns) otherAns.style.maxHeight = null;
        });

        if (!isOpen) {
          item.classList.add('open');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    });
  }

  // Expose public API
  window.CreditBoost = {
    DataService,
    DEFAULT_DEMO_USER,
    formatINR,
    getInitials,
    calculateDemoScore,
    getScoreCategory,
    showToast,
    requireAuth,
    initAppShell,
    initLandingPage
  };

  // Auto-init landing page if on index.html
  document.addEventListener('DOMContentLoaded', () => {
    DataService.seedDefaults();
    if (document.getElementById('landingNavbar')) {
      initLandingPage();
    }
  });
})(window);
