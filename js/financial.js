/**
 * CreditBoost - Financial Profile Module (financial.js)
 */

(function (window) {
  'use strict';

  const {
    DataService,
    showToast,
    requireAuth,
    initAppShell
  } = window.CreditBoost;

  function setError(input, errorEl, msg) {
    if (msg) {
      input.classList.add('is-invalid');
      errorEl.textContent = msg;
      errorEl.classList.add('visible');
      return false;
    }
    input.classList.remove('is-invalid');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    return true;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const user = requireAuth();
    if (!user) return;
    initAppShell(user);

    const form = document.getElementById('financialForm');
    const resetBtn = document.getElementById('resetFinancialBtn');
    const utilBadge = document.getElementById('liveUtilizationBadge');

    const fields = {
      monthlyIncome: document.getElementById('monthlyIncome'),
      employmentType: document.getElementById('employmentType'),
      totalCreditLimit: document.getElementById('totalCreditLimit'),
      currentBalance: document.getElementById('currentBalance'),
      activeCreditCards: document.getElementById('activeCreditCards'),
      loanType: document.getElementById('loanType'),
      outstandingLoan: document.getElementById('outstandingLoan'),
      monthlyEmi: document.getElementById('monthlyEmi'),
      loanPaymentStatus: document.getElementById('loanPaymentStatus'),
      onTimePayments: document.getElementById('onTimePayments'),
      latePayments: document.getElementById('latePayments'),
      missedPayments: document.getElementById('missedPayments')
    };

    function updateUtilizationBadge() {
      const limit = Number(fields.totalCreditLimit.value) || 0;
      const balance = Number(fields.currentBalance.value) || 0;
      const pct = limit > 0 ? Math.round((balance / limit) * 100) : 0;
      utilBadge.textContent = `Utilization: ${pct}%`;
      utilBadge.className = pct <= 30 ? 'badge badge-teal' : pct <= 60 ? 'badge badge-warning' : 'badge badge-danger';
    }

    function populateForm(profile) {
      fields.monthlyIncome.value = profile.monthlyIncome;
      fields.employmentType.value = profile.employmentType;
      fields.totalCreditLimit.value = profile.totalCreditLimit;
      fields.currentBalance.value = profile.currentBalance;
      fields.activeCreditCards.value = profile.activeCreditCards;
      fields.loanType.value = profile.loanType;
      fields.outstandingLoan.value = profile.outstandingLoan;
      fields.monthlyEmi.value = profile.monthlyEmi;
      fields.loanPaymentStatus.value = profile.loanPaymentStatus;
      fields.onTimePayments.value = profile.onTimePayments;
      fields.latePayments.value = profile.latePayments;
      fields.missedPayments.value = profile.missedPayments;
      updateUtilizationBadge();
    }

    const currentProfile = DataService.getFinancialProfile(user.id);
    populateForm(currentProfile);

    fields.totalCreditLimit.addEventListener('input', updateUtilizationBadge);
    fields.currentBalance.addEventListener('input', updateUtilizationBadge);

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const v1 = setError(
        fields.monthlyIncome,
        document.getElementById('monthlyIncomeError'),
        Number(fields.monthlyIncome.value) <= 0 ? 'Monthly income must be greater than ₹0.' : ''
      );

      const v2 = setError(
        fields.totalCreditLimit,
        document.getElementById('totalCreditLimitError'),
        Number(fields.totalCreditLimit.value) < 1000 ? 'Total credit limit must be at least ₹1,000.' : ''
      );

      const v3 = setError(
        fields.currentBalance,
        document.getElementById('currentBalanceError'),
        Number(fields.currentBalance.value) < 0 ? 'Balance cannot be negative.' : ''
      );

      const v4 = setError(
        fields.activeCreditCards,
        document.getElementById('activeCreditCardsError'),
        Number(fields.activeCreditCards.value) < 0 ? 'Cannot be negative.' : ''
      );

      const v5 = setError(
        fields.outstandingLoan,
        document.getElementById('outstandingLoanError'),
        Number(fields.outstandingLoan.value) < 0 ? 'Cannot be negative.' : ''
      );

      const v6 = setError(
        fields.monthlyEmi,
        document.getElementById('monthlyEmiError'),
        Number(fields.monthlyEmi.value) < 0 ? 'Cannot be negative.' : ''
      );

      const v7 = setError(
        fields.onTimePayments,
        document.getElementById('onTimePaymentsError'),
        Number(fields.onTimePayments.value) < 0 ? 'Cannot be negative.' : ''
      );

      const v8 = setError(
        fields.latePayments,
        document.getElementById('latePaymentsError'),
        Number(fields.latePayments.value) < 0 ? 'Cannot be negative.' : ''
      );

      const v9 = setError(
        fields.missedPayments,
        document.getElementById('missedPaymentsError'),
        Number(fields.missedPayments.value) < 0 ? 'Cannot be negative.' : ''
      );

      if (!(v1 && v2 && v3 && v4 && v5 && v6 && v7 && v8 && v9)) {
        showToast('Validation Error', 'Please correct the highlighted fields.', 'error');
        return;
      }

      const updatedProfile = {
        monthlyIncome: Number(fields.monthlyIncome.value),
        employmentType: fields.employmentType.value,
        totalCreditLimit: Number(fields.totalCreditLimit.value),
        currentBalance: Number(fields.currentBalance.value),
        activeCreditCards: Number(fields.activeCreditCards.value),
        loanType: fields.loanType.value,
        outstandingLoan: Number(fields.outstandingLoan.value),
        monthlyEmi: Number(fields.monthlyEmi.value),
        loanPaymentStatus: fields.loanPaymentStatus.value,
        onTimePayments: Number(fields.onTimePayments.value),
        latePayments: Number(fields.latePayments.value),
        missedPayments: Number(fields.missedPayments.value)
      };

      DataService.saveFinancialProfile(user.id, updatedProfile);
      showToast('Profile Saved', 'Your financial details and demo score have been updated.', 'success');
    });

    resetBtn.addEventListener('click', () => {
      const resetData = DataService.resetFinancialProfile(user.id);
      populateForm(resetData);
      showToast('Profile Reset', 'Restored default sample Indian financial data.', 'info');
    });
  });
})(window);
