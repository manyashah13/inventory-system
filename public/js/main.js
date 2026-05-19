// Main JavaScript file for the Stock Management System

// ============================================
// CUSTOM NOTIFICATION SYSTEM (Replaces alert())
// ============================================
function showNotification(message, type = 'info', duration = 3000) {
  // Create notification container if it doesn't exist
  let container = document.getElementById('notification-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'notification-container';
    document.body.appendChild(container);
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  
  // Set icon based on type
  let icon = 'info-circle';
  if (type === 'success') icon = 'check-circle';
  if (type === 'error') icon = 'times-circle';
  if (type === 'warning') icon = 'exclamation-circle';
  
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${icon}"></i>
      <span>${message}</span>
    </div>
  `;
  
  container.appendChild(notification);

  // Trigger animation
  setTimeout(() => notification.classList.add('show'), 10);

  // Auto-remove after duration
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, duration);
}

// ============================================
// CUSTOM CONFIRMATION DIALOG (Replaces confirm())
// ============================================
function showConfirmation(message, onConfirm, onCancel) {
  // Create modal backdrop
  const backdrop = document.createElement('div');
  backdrop.className = 'confirm-backdrop';
  
  // Create modal dialog
  const modal = document.createElement('div');
  modal.className = 'confirm-modal';
  modal.innerHTML = `
    <div class="confirm-header">
      <i class="fas fa-question-circle"></i>
      <span>Confirmation</span>
    </div>
    <div class="confirm-body">
      <p>${message}</p>
    </div>
    <div class="confirm-footer">
      <button class="btn-cancel" type="button">
        <i class="fas fa-times"></i> Cancel
      </button>
      <button class="btn-confirm" type="button">
        <i class="fas fa-check"></i> Confirm
      </button>
    </div>
  `;
  
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  // Handle buttons
  const cancelBtn = modal.querySelector('.btn-cancel');
  const confirmBtn = modal.querySelector('.btn-confirm');
  
  function cleanup() {
    backdrop.classList.remove('show');
    setTimeout(() => backdrop.remove(), 300);
  }
  
  cancelBtn.addEventListener('click', function() {
    cleanup();
    if (onCancel) onCancel();
  });
  
  confirmBtn.addEventListener('click', function() {
    cleanup();
    if (onConfirm) onConfirm();
  });
  
  // Close on backdrop click
  backdrop.addEventListener('click', function(e) {
    if (e.target === backdrop) {
      cleanup();
      if (onCancel) onCancel();
    }
  });
  
  // Trigger animation
  setTimeout(() => backdrop.classList.add('show'), 10);
}

document.addEventListener('DOMContentLoaded', function() {
  // Initialize Bootstrap tooltips
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Initialize Bootstrap popovers
  const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
  popoverTriggerList.map(function (popoverTriggerEl) {
    return new bootstrap.Popover(popoverTriggerEl);
  });
  
  // Mobile sidebar toggle functionality
  const hamburgerMenu = document.getElementById('hamburger-menu');
  const sidebar = document.getElementById('sidebar');
  
  if (hamburgerMenu && sidebar) {
    hamburgerMenu.addEventListener('click', function() {
      sidebar.classList.toggle('show');
    });
    
    // Close sidebar when clicking outside of it
    document.addEventListener('click', function(event) {
      const isClickInsideSidebar = sidebar.contains(event.target);
      const isClickOnHamburger = hamburgerMenu.contains(event.target);
      
      if (!isClickInsideSidebar && !isClickOnHamburger && sidebar.classList.contains('show')) {
        sidebar.classList.remove('show');
      }
    });
  }
  
  // Initialize Bootstrap 5 modals
  const modalTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="modal"]'));
  modalTriggerList.forEach(function (modalTriggerEl) {
    modalTriggerEl.addEventListener('click', function() {
      const targetModal = document.querySelector(this.getAttribute('data-bs-target'));
      
      // If this modal has a form with dynamic action URL
      if (this.hasAttribute('data-id')) {
        const id = this.getAttribute('data-id');
        const form = targetModal.querySelector('form');
        if (form && form.hasAttribute('data-base-action')) {
          const baseAction = form.getAttribute('data-base-action');
          form.action = baseAction.replace(':id', id);
          console.log('Setting form action to:', form.action);
        }
      }
      
      const modal = new bootstrap.Modal(targetModal);
      modal.show();
    });
  });
  
  // Additional check for edit/delete buttons
  document.querySelectorAll('.edit-category, .delete-category, .edit-product, .delete-product').forEach(function(button) {
    button.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      const targetModalId = this.getAttribute('data-bs-target');
      const targetModal = document.querySelector(targetModalId);
      const form = targetModal.querySelector('form');
      
      if (form && form.hasAttribute('data-base-action')) {
        const baseAction = form.getAttribute('data-base-action');
        form.action = baseAction.replace(':id', id);
        console.log('Button click: Setting form action to:', form.action);
      }
    });
  });

  // Auto-hide flash messages after 5 seconds
  setTimeout(function() {
    const alerts = document.querySelectorAll('.alert-dismissible');
    alerts.forEach(function(alert) {
      const bsAlert = new bootstrap.Alert(alert);
      bsAlert.close();
    });
  }, 5000);

  // Toggle sidebar on mobile
  const sidebarToggle = document.getElementById('sidebarToggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function() {
      document.body.classList.toggle('sidebar-collapsed');
    });
  }

  // Set active nav item based on current page
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.sidebar .nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (href !== '/' && currentPath.startsWith(href))) {
      link.classList.add('active');
    }
  });

  // Format currency inputs
  const currencyInputs = document.querySelectorAll('.currency-input');
  currencyInputs.forEach(input => {
    input.addEventListener('blur', function(e) {
      const value = parseFloat(this.value.replace(/[^\d.-]/g, ''));
      if (!isNaN(value)) {
        this.value = value.toFixed(2);
      }
    });
  });

  // Format date inputs to max today
  const dateInputs = document.querySelectorAll('input[type="date"]');
  const today = new Date().toISOString().split('T')[0];
  
  dateInputs.forEach(input => {
    // Only set max date if it's not already set
    if (!input.hasAttribute('max')) {
      input.setAttribute('max', today);
    }
  });
});