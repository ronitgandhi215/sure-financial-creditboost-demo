/**
 * CreditBoost - Dashboard Module (dashboard.js)
 */

(function (window) {
  'use strict';

  const {
    DataService,
    formatINR,
    calculateDemoScore,
    getScoreCategory,
    requireAuth,
    initAppShell
  } = window.CreditBoost;

  function renderGauge(score) {
    const arc = document.getElementById('scoreGaugeArc');
    const scoreEl = document.getElementById('demoScoreValue');
    const categoryBadge = document.getElementById('scoreCategoryBadge');
    if (!arc || !scoreEl || !categoryBadge) return;

    const category = getScoreCategory(score);
    const totalLength = 301.6; // Semicircle arc length for r=96
    const ratio = Math.max(0, Math.min(1, (score - 300) / 600));
    const offset = totalLength * (1 - ratio);

    scoreEl.textContent = score;
    arc.style.strokeDashoffset = offset.toFixed(1);
    arc.style.stroke = category.color;

    categoryBadge.className = `badge ${category.badgeClass}`;
    categoryBadge.textContent = category.label;
  }

  function renderActivities(activities) {
    const container = document.getElementById('recentActivitiesList');
    if (!container) return;

    const colorMap = {
      success: 'background-color: var(--success-light); color: var(--success);',
      teal: 'background-color: var(--secondary-light); color: var(--secondary);',
      primary: 'background-color: var(--primary-light); color: var(--primary);',
      warning: 'background-color: var(--warning-light); color: var(--warning);'
    };

    container.innerHTML = activities.slice(0, 5).map(item => `
      <div class="activity-item">
        <div class="activity-left">
          <div class="activity-dot" style="${colorMap[item.type] || colorMap.primary}">
            <i class="fa-solid ${item.icon || 'fa-circle-info'}"></i>
          </div>
          <div>
            <div class="activity-title">${item.title}</div>
            <div class="activity-time">${item.time}</div>
          </div>
        </div>
        <div class="activity-amount">${item.amount}</div>
      </div>
    `).join('');
  }

  function renderScoreChart(history) {
    const canvas = document.getElementById('dashboardScoreChart');
    if (!canvas || typeof window.Chart === 'undefined') return;

    const ctx = canvas.getContext('2d');
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: history.map(h => h.month),
        datasets: [{
          label: 'Demo Credit Score',
          data: history.map(h => h.score),
          borderColor: '#2563EB',
          backgroundColor: 'rgba(37, 99, 235, 0.09)',
          borderWidth: 3,
          pointBackgroundColor: '#14B8A6',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          y: {
            min: 600,
            max: 900,
            grid: { color: '#F1F5F9' },
            ticks: { color: '#64748B' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#64748B' }
          }
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const user = requireAuth();
    if (!user) return;
    initAppShell(user);

    const welcomeEl = document.getElementById('welcomeHeading');
    if (welcomeEl) {
      const firstName = user.fullName.split(' ')[0];
      welcomeEl.textContent = `Welcome back, ${firstName}!`;
    }

    const profile = DataService.getFinancialProfile(user.id);
    const history = DataService.getScoreHistory(user.id);
    const activities = DataService.getActivities(user.id);
    const recs = DataService.getRecommendations(user.id);

    const score = calculateDemoScore(profile);
    renderGauge(score);

    // Score improvement badge
    const improvementBadge = document.getElementById('scoreImprovementBadge');
    if (improvementBadge && history.length >= 2) {
      const delta = score - history[0].score;
      const sign = delta >= 0 ? '+' : '';
      improvementBadge.innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> ${sign}${delta} pts (6M)`;
    }

    // Utilization
    const limit = Number(profile.totalCreditLimit) || 1;
    const balance = Number(profile.currentBalance) || 0;
    const utilization = Math.round((balance / limit) * 100);
    document.getElementById('kpiUtilizationValue').textContent = `${utilization}%`;
    document.getElementById('kpiUtilizationSub').textContent = `${formatINR(balance)} of ${formatINR(limit)} limit`;

    // Total Outstanding Debt
    const totalDebt = balance + (Number(profile.outstandingLoan) || 0);
    document.getElementById('kpiDebtValue').textContent = formatINR(totalDebt);

    // Monthly EMI
    const emi = Number(profile.monthlyEmi) || 0;
    const income = Number(profile.monthlyIncome) || 1;
    const emiRatio = Math.round((emi / income) * 100);
    document.getElementById('kpiEmiValue').textContent = formatINR(emi);
    document.getElementById('kpiEmiSub').textContent = `${emiRatio}% of monthly income`;

    // Payment History
    const onTime = Number(profile.onTimePayments) || 0;
    const late = Number(profile.latePayments) || 0;
    const missed = Number(profile.missedPayments) || 0;
    const totalPayments = onTime + late + missed;
    const onTimePct = totalPayments > 0 ? ((onTime / totalPayments) * 100).toFixed(1) : '100.0';
    document.getElementById('kpiPaymentValue').textContent = `${onTimePct}%`;
    document.getElementById('kpiPaymentSub').textContent = `${onTime} on-time • ${late} late • ${missed} missed`;

    // Quick link recommendation count
    const pendingRecs = recs.filter(r => !r.completed).length;
    const quickRecEl = document.getElementById('quickRecCount');
    if (quickRecEl) {
      quickRecEl.textContent = `${pendingRecs} pending action${pendingRecs === 1 ? '' : 's'}`;
    }

    renderScoreChart(history);
    renderActivities(activities);
  });
})(window);
