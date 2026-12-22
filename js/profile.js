/**
 * CreditBoost - Profile Page Module (profile.js)
 */

(function (window) {
  'use strict';

  const {
    DataService,
    getInitials,
    showToast,
    requireAuth,
    initAppShell
  } = window.CreditBoost;

  document.addEventListener('DOMContentLoaded', () => {
    let user = requireAuth();
    if (!user) return;
    initAppShell(user);

    const form = document.getElementById('profileForm');
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelProfileBtn');
    const saveActions = document.getElementById('profileSaveActions');

    const inputs = {
      fullName: document.getElementById('profileName'),
      email: document.getElementById('profileEmail'),
      phone: document.getElementById('profilePhone'),
      employmentType: document.getElementById('profileEmployment'),
      companyName: document.getElementById('profileCompany'),
      city: document.getElementById('profileCity')
    };

    function populateProfile(u) {
      inputs.fullName.value = u.fullName || '';
      inputs.email.value = u.email || '';
      inputs.phone.value = u.phone || '';
      inputs.employmentType.value = u.employmentType || 'Salaried';
      inputs.companyName.value = u.companyName || '';
      inputs.city.value = u.city || '';

      document.getElementById('profileDisplayName').textContent = u.fullName;
      document.getElementById('profileDisplayEmail').textContent = u.email;
      document.getElementById('profileDisplayPhone').textContent = u.phone;
      document.getElementById('profileDisplayCompany').textContent = u.companyName || 'Not specified';
      document.getElementById('profileDisplayCity').textContent = u.city || 'India';
      document.getElementById('profileEmploymentBadge').textContent = u.employmentType || 'Salaried';

      document.querySelectorAll('[data-user-initials]').forEach(el => {
        el.textContent = getInitials(u.fullName);
      });
      document.querySelectorAll('[data-user-name]').forEach(el => {
        el.textContent = u.fullName;
      });
      document.querySelectorAll('[data-user-email]').forEach(el => {
        el.textContent = u.email;
      });
    }

    function setEditing(isEditing) {
      Object.values(inputs).forEach(el => {
        el.disabled = !isEditing;
      });
      saveActions.style.display = isEditing ? 'flex' : 'none';
      editBtn.style.display = isEditing ? 'none' : 'inline-flex';
    }

    populateProfile(user);

    editBtn.addEventListener('click', () => {
      setEditing(true);
    });

    cancelBtn.addEventListener('click', () => {
      populateProfile(user);
      setEditing(false);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = inputs.fullName.value.trim();
      const email = inputs.email.value.trim();
      const phone = inputs.phone.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (fullName.length < 3) {
        showToast('Invalid Name', 'Full name must be at least 3 characters.', 'error');
        return;
      }
      if (!emailRegex.test(email)) {
        showToast('Invalid Email', 'Please enter a valid email address.', 'error');
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        showToast('Invalid Phone', 'Please enter a valid 10-digit phone number.', 'error');
        return;
      }

      user = {
        ...user,
        fullName,
        email,
        phone,
        employmentType: inputs.employmentType.value,
        companyName: inputs.companyName.value.trim() || 'Not specified',
        city: inputs.city.value.trim() || 'India'
      };

      DataService.saveUser(user);
      populateProfile(user);
      setEditing(false);
      showToast('Profile Updated', 'Your personal and employment details have been saved.', 'success');
    });
  });
})(window);
