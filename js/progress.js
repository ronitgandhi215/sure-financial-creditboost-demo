/**
 * CreditBoost - Progress Tracking Module (progress.js)
 */

(function (window) {
  'use strict';

  const {
    DataService,
    showToast,
    requireAuth,
    initAppShell
  } = window.CreditBoost;

  function renderCharts(history) {
    if (typeof window.Chart === 'undefined') return;

    const lineCanvas = document.getElementById('progressLineChart');
    if (lineCanvas) {
      new window.Chart(lineCanvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: history.map(h => h.month),
          datasets: [{
            label: 'Demo Credit Score',
            data: history.map(h => h.score),
            borderColor: '#2563EB',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            borderWidth: 3,
            pointBackgroundColor: '#14B8A6',
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 2,
            pointRadius: 5,
            fill: true,
            tension: 0.35
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { min: 600, max: 900, grid: { color: '#F1F5F9' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    const barCanvas = document.getElementById('progressBarChart');
    if (barCanvas) {
      const deltas = history.map((item, idx) => (idx === 0 ? 0 : item.score - history[idx - 1].score));
      new window.Chart(barCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: history.map(h => h.month),
          datasets: [{
            label: 'Monthly Change (pts)',
            data: deltas,
            backgroundColor: deltas.map(d => (d >= 0 ? '#14B8A6' : '#EF4444')),
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { color: '#F1F5F9' } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  function renderRecommendationSummary(user) {
    const recs = DataService.getRecommendations(user.id);
    const completed = recs.filter(r => r.completed);
    const pending = recs.filter(r => !r.completed);

    document.getElementById('progCompletedCount').textContent = completed.length;
    document.getElementById('progPendingCount').textContent = pending.length;
    document.getElementById('recStatusBadge').textContent = `${completed.length}/${recs.length} Done`;

    const completedList = document.getElementById('completedRecList');
    const pendingList = document.getElementById('pendingRecList');

    completedList.innerHTML = completed.length
      ? completed.map(r => `
          <li class="activity-item">
            <div>
              <div class="activity-title">${r.title}</div>
              <div class="activity-time">${r.category}</div>
            </div>
            <span class="badge badge-teal">Done</span>
          </li>
        `).join('')
      : '<li class="text-secondary" style="font-size: 0.88rem;">No completed recommendations yet.</li>';

    pendingList.innerHTML = pending.length
      ? pending.map(r => `
          <li class="activity-item">
            <div>
              <div class="activity-title">${r.title}</div>
              <div class="activity-time">${r.category} • ${r.priority} Priority</div>
            </div>
            <span class="badge badge-warning">Pending</span>
          </li>
        `).join('')
      : '<li class="text-secondary" style="font-size: 0.88rem;">All recommendations completed!</li>';
  }

  function renderHabits(user) {
    const container = document.getElementById('habitTrackerList');
    const habitScoreEl = document.getElementById('progHabitScore');
    if (!container) return;

    const habits = DataService.getHabits(user.id);
    const checkedCount = habits.filter(h => h.checked).length;
    if (habitScoreEl) {
      habitScoreEl.textContent = `${checkedCount} / ${habits.length}`;
    }

    container.innerHTML = habits.map(habit => `
      <div class="habit-item">
        <div class="habit-left">
          <input type="checkbox" id="${habit.id}" ${habit.checked ? 'checked' : ''} data-habit-id="${habit.id}" />
          <label for="${habit.id}">${habit.label}</label>
        </div>
        <span class="badge ${habit.checked ? 'badge-teal' : 'badge-muted'}">${habit.streak}</span>
      </div>
    `).join('');

    container.querySelectorAll('[data-habit-id]').forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        const id = checkbox.getAttribute('data-habit-id');
        DataService.toggleHabit(user.id, id);
        renderHabits(user);
        showToast('Habit Updated', 'Your monthly habit tracker has been saved.', 'success');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const user = requireAuth();
    if (!user) return;
    initAppShell(user);

    const history = DataService.getScoreHistory(user.id);
    if (history.length >= 2) {
      const gain = history[history.length - 1].score - history[0].score;
      const sign = gain >= 0 ? '+' : '';
      document.getElementById('progScoreGain').textContent = `${sign}${gain} pts`;
    }

    renderCharts(history);
    renderRecommendationSummary(user);
    renderHabits(user);
  });
})(window);
