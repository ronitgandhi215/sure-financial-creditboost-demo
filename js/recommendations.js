/**
 * CreditBoost - Recommendations Module (recommendations.js)
 */

(function (window) {
  'use strict';

  const {
    DataService,
    showToast,
    requireAuth,
    initAppShell
  } = window.CreditBoost;

  let activeCategory = 'All';

  function getPriorityBadge(priority) {
    if (priority === 'High') return '<span class="badge badge-danger">High Priority</span>';
    if (priority === 'Medium') return '<span class="badge badge-warning">Medium Priority</span>';
    return '<span class="badge badge-primary">Low Priority</span>';
  }

  function renderRecommendations(user) {
    const grid = document.getElementById('recommendationsGrid');
    const progressBadge = document.getElementById('recProgressBadge');
    if (!grid) return;

    const allRecs = DataService.getRecommendations(user.id);
    const completedCount = allRecs.filter(r => r.completed).length;
    if (progressBadge) {
      progressBadge.textContent = `${completedCount} of ${allRecs.length} Completed`;
    }

    const filtered = activeCategory === 'All'
      ? allRecs
      : allRecs.filter(r => r.category === activeCategory);

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="text-secondary">No recommendations found in this category.</p></div>`;
      return;
    }

    grid.innerHTML = filtered.map(rec => `
      <article class="card rec-card ${rec.completed ? 'completed' : ''}">
        <div>
          <div class="rec-top">
            <span class="badge badge-muted">${rec.category}</span>
            ${getPriorityBadge(rec.priority)}
          </div>
          <h3>${rec.title}</h3>
          <p>${rec.explanation}</p>
          <div class="rec-steps">
            <h5>Actionable Steps</h5>
            <ul>
              ${rec.steps.map(step => `
                <li><i class="fa-solid fa-check"></i><span>${step}</span></li>
              `).join('')}
            </ul>
          </div>
        </div>

        <div class="rec-footer">
          <span class="rec-benefit"><i class="fa-solid fa-sparkles"></i> ${rec.expectedBenefit}</span>
          <button
            type="button"
            class="btn btn-sm ${rec.completed ? 'btn-secondary' : 'btn-outline'}"
            data-rec-id="${rec.id}"
          >
            ${rec.completed
              ? '<i class="fa-solid fa-circle-check"></i> Completed'
              : '<i class="fa-regular fa-circle"></i> Mark as Completed'}
          </button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-rec-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const recId = btn.getAttribute('data-rec-id');
        const updated = DataService.toggleRecommendation(user.id, recId);
        const target = updated.find(r => r.id === recId);
        renderRecommendations(user);
        showToast(
          target.completed ? 'Action Completed' : 'Marked Pending',
          target.title,
          target.completed ? 'success' : 'info'
        );
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const user = requireAuth();
    if (!user) return;
    initAppShell(user);

    const tabs = document.querySelectorAll('#recFilterTabs .filter-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.getAttribute('data-category');
        renderRecommendations(user);
      });
    });

    renderRecommendations(user);
  });
})(window);
