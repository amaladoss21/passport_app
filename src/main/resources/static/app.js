/* ===================================================
   GovPass - Premium Single Page Application Logic
   =================================================== */

// Global State Manager
const state = {
    currentUser: null,
    activeView: 'view-landing',
    userApplications: [],
    allApplications: [], // For Admins
    wizardStep: 1
};

// API Endpoint Constants
const API_BASE = window.location.origin;
const ENDPOINTS = {
    register: `${API_BASE}/api/auth/register`,
    login: `${API_BASE}/api/auth/login`,
    apply: `${API_BASE}/api/passport/apply`,
    userApplications: (userId) => `${API_BASE}/api/passport/user/${userId}`,
    allApplications: `${API_BASE}/api/passport/all`,
    updateStatus: (id) => `${API_BASE}/api/passport/update/${id}`
};

// Document DOM Element Cache
const DOM = {
    // Navigation
    navMenu: document.getElementById('nav-menu'),
    navApplyLink: document.getElementById('nav-apply-link'),
    navDashboardLink: document.getElementById('nav-dashboard-link'),
    btnNavLogin: document.getElementById('btn-nav-login'),
    userProfileMenu: document.getElementById('user-profile-menu'),
    dropdownUsername: document.getElementById('dropdown-username'),
    dropdownRole: document.getElementById('dropdown-role'),
    btnLogout: document.getElementById('btn-logout'),
    dropdownDash: document.getElementById('dropdown-dash'),
    navLogoLink: document.getElementById('nav-logo-link'),

    // Toast and Main Views
    toastContainer: document.getElementById('toast-container'),
    sections: document.querySelectorAll('.view-section'),

    // Landing CTAs
    heroBtnApply: document.getElementById('hero-btn-apply'),
    heroBtnTrack: document.getElementById('hero-btn-track'),

    // Authentication Forms
    tabLoginBtn: document.getElementById('tab-login-btn'),
    tabRegisterBtn: document.getElementById('tab-register-btn'),
    formLogin: document.getElementById('form-login'),
    formRegister: document.getElementById('form-register'),

    // User Dashboard
    userDisplayName: document.getElementById('user-display-name'),
    btnDashboardApply: document.getElementById('btn-dashboard-apply'),
    dashboardEmptyState: document.getElementById('dashboard-empty-state'),
    dashboardActiveState: document.getElementById('dashboard-active-state'),
    btnEmptyApply: document.getElementById('btn-empty-apply'),

    // Passport application details
    appValId: document.getElementById('app-val-id'),
    appValName: document.getElementById('app-val-name'),
    appValDob: document.getElementById('app-val-dob'),
    appValGender: document.getElementById('app-val-gender'),
    appValAadhar: document.getElementById('app-val-aadhar'),
    appValPhone: document.getElementById('app-val-phone'),
    appValType: document.getElementById('app-val-type'),
    appValBook: document.getElementById('app-val-book'),
    appValAddress: document.getElementById('app-val-address'),
    passportStatusBadge: document.getElementById('passport-status-badge'),
    remarksContainer: document.getElementById('remarks-container'),
    remarksText: document.getElementById('remarks-text'),

    // Application Stepper
    stepSubmitted: document.getElementById('step-submitted'),
    stepVerifying: document.getElementById('step-verifying'),
    stepFinal: document.getElementById('step-final'),
    stepFinalLabel: document.getElementById('step-final-label'),
    line1: document.getElementById('line-1'),
    line2: document.getElementById('line-2'),

    // Apply Form Wizard
    formPassportApply: document.getElementById('form-passport-application'),
    btnWizardBack: document.getElementById('btn-wizard-back'),
    btnWizardNext: document.getElementById('btn-wizard-next'),
    btnWizardSubmit: document.getElementById('btn-wizard-submit'),
    panels: document.querySelectorAll('.wizard-step-panel'),
    indicators: document.querySelectorAll('.w-indicator-step'),
    indicatorLines: document.querySelectorAll('.w-indicator-line'),

    // Form inputs
    applyName: document.getElementById('apply-name'),
    applyDob: document.getElementById('apply-dob'),
    applyGender: document.getElementById('apply-gender'),
    applyPhone: document.getElementById('apply-phone'),
    applyAddress: document.getElementById('apply-address'),
    applyAadhar: document.getElementById('apply-aadhar'),
    applyType: document.getElementById('apply-type'),
    applyBook: document.getElementById('apply-book'),

    // Admin Dashboard
    statTotal: document.getElementById('stat-total'),
    statPending: document.getElementById('stat-pending'),
    statApproved: document.getElementById('stat-approved'),
    statRejected: document.getElementById('stat-rejected'),
    adminSearchInput: document.getElementById('admin-search-input'),
    adminFilterStatus: document.getElementById('admin-filter-status'),
    adminTable: document.getElementById('admin-table'),
    adminTbody: document.getElementById('admin-tbody'),

    // Admin Audit Modal
    auditModal: document.getElementById('audit-modal'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    formAuditDecision: document.getElementById('form-audit-decision'),
    auditAppId: document.getElementById('audit-app-id'),
    auditModalName: document.getElementById('audit-modal-name'),
    auditModalAadhar: document.getElementById('audit-modal-aadhar'),
    auditModalType: document.getElementById('audit-modal-type'),
    auditStatus: document.getElementById('audit-status'),
    auditRemarks: document.getElementById('audit-remarks')
};

// ================= Toast Notification System =================
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span>${message}</span>
    `;
    
    DOM.toastContainer.appendChild(toast);
    
    // Auto remove after 4.5 seconds
    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('transitionend', () => toast.remove());
    }, 4500);
}

// ================= SPA Routing & View Toggle =================
function navigateTo(viewId) {
    // Session checks
    if ((viewId === 'view-dashboard' || viewId === 'view-apply') && !state.currentUser) {
        showToast('Please sign in to access this page.', 'error');
        navigateTo('view-auth');
        return;
    }
    
    if (viewId === 'view-admin') {
        if (!state.currentUser) {
            navigateTo('view-auth');
            return;
        }
        if (state.currentUser.role !== 'ADMIN') {
            showToast('Access denied. Administrator privileges required.', 'error');
            navigateTo('view-dashboard');
            return;
        }
    }

    state.activeView = viewId;

    // Toggle active classes in HTML
    DOM.sections.forEach(section => {
        if (section.id === viewId) {
            section.classList.remove('hidden');
            section.classList.add('active-view');
        } else {
            section.classList.add('hidden');
            section.classList.remove('active-view');
        }
    });

    // Update active state in Navigation Links
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-target') === viewId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Trigger actions based on loaded view
    if (viewId === 'view-dashboard') {
        loadUserApplications();
    } else if (viewId === 'view-admin') {
        loadAdminRegistry();
    } else if (viewId === 'view-apply') {
        resetWizardForm();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= Session & User Authentication UI =================
function updateAuthUI() {
    if (state.currentUser) {
        // Logged in State
        DOM.btnNavLogin.classList.add('hidden');
        DOM.userProfileMenu.classList.remove('hidden');
        DOM.dropdownUsername.innerText = state.currentUser.name;
        DOM.dropdownRole.innerText = state.currentUser.role;
        
        // Show role dependent badge styling
        if (state.currentUser.role === 'ADMIN') {
            DOM.dropdownRole.className = 'badge bg-primary';
            DOM.dropdownRole.innerText = 'Officer';
            DOM.navApplyLink.classList.add('hidden'); // Admin doesn't apply
            DOM.navDashboardLink.setAttribute('data-target', 'view-admin');
            DOM.navDashboardLink.innerText = 'Officer Portal';
        } else {
            DOM.dropdownRole.className = 'badge bg-primary';
            DOM.dropdownRole.innerText = 'Applicant';
            DOM.navApplyLink.classList.remove('hidden');
            DOM.navDashboardLink.setAttribute('data-target', 'view-dashboard');
            DOM.navDashboardLink.innerText = 'My Dashboard';
        }
    } else {
        // Logged Out State
        DOM.btnNavLogin.classList.remove('hidden');
        DOM.userProfileMenu.classList.add('hidden');
        DOM.navApplyLink.classList.remove('hidden');
        DOM.navDashboardLink.setAttribute('data-target', 'view-dashboard');
        DOM.navDashboardLink.innerText = 'Dashboard';
    }
}

function handleLogout() {
    state.currentUser = null;
    state.userApplications = [];
    state.allApplications = [];
    localStorage.removeItem('govpass_user');
    updateAuthUI();
    showToast('Signed out successfully.', 'success');
    navigateTo('view-landing');
}

// Initialize session from LocalStorage
function initSession() {
    const savedUser = localStorage.getItem('govpass_user');
    if (savedUser) {
        try {
            state.currentUser = JSON.parse(savedUser);
            updateAuthUI();
        } catch (e) {
            localStorage.removeItem('govpass_user');
        }
    }
}

// ================= Applicant Dashboard Progress Tracking =================
async function loadUserApplications() {
    if (!state.currentUser) return;
    DOM.userDisplayName.innerText = state.currentUser.name;

    try {
        const res = await fetch(ENDPOINTS.userApplications(state.currentUser.id));
        if (!res.ok) throw new Error('Failed to load applications');
        
        state.userApplications = await res.json();
        renderUserDashboard();
    } catch (err) {
        showToast('Error syncing dashboard details from server.', 'error');
        console.error(err);
    }
}

function renderUserDashboard() {
    if (state.userApplications.length === 0) {
        DOM.dashboardEmptyState.classList.remove('hidden');
        DOM.dashboardActiveState.classList.add('hidden');
        DOM.passportStatusBadge.className = 'badge';
        DOM.passportStatusBadge.innerText = 'No Application';
        return;
    }

    DOM.dashboardEmptyState.classList.add('hidden');
    DOM.dashboardActiveState.classList.remove('hidden');

    // Get primary application (most recent)
    const app = state.userApplications[state.userApplications.length - 1];

    // Populate data cards
    DOM.appValId.innerText = `#GP-${app.id}`;
    DOM.appValName.innerText = app.name;
    DOM.appValDob.innerText = formatDate(app.dob);
    DOM.appValGender.innerText = app.gender || 'Not Specified';
    DOM.appValAadhar.innerText = maskAadhar(app.aadhar);
    DOM.appValPhone.innerText = app.phone ? `+91 ${app.phone}` : 'Not Specified';
    DOM.appValType.innerText = `${app.passportType || 'Fresh'} Passport`;
    DOM.appValBook.innerText = app.bookType || '36 Pages';
    DOM.appValAddress.innerText = app.address;

    // Render Badge & Status Stepper
    let statusClass = 'badge-pending';
    let statusLabel = 'Pending Review';
    
    // Reset Stepper styles
    DOM.stepSubmitted.className = 'stepper-step';
    DOM.stepVerifying.className = 'stepper-step';
    DOM.stepFinal.className = 'stepper-step';
    DOM.line1.className = 'stepper-line';
    DOM.line2.className = 'stepper-line';
    DOM.stepFinalLabel.innerText = 'Decision';

    if (app.status === 'Pending') {
        DOM.passportStatusBadge.className = 'badge badge-pending';
        DOM.passportStatusBadge.innerText = 'Pending Review';
        DOM.stepSubmitted.classList.add('active');
    } 
    else if (app.status === 'Verification In Progress') {
        DOM.passportStatusBadge.className = 'badge badge-verifying';
        DOM.passportStatusBadge.innerText = 'Under Verification';
        DOM.stepSubmitted.classList.add('completed');
        DOM.line1.classList.add('active');
        DOM.stepVerifying.classList.add('active');
    } 
    else if (app.status === 'Approved') {
        DOM.passportStatusBadge.className = 'badge badge-approved';
        DOM.passportStatusBadge.innerText = 'Approved & Granted';
        DOM.stepSubmitted.classList.add('completed');
        DOM.line1.classList.add('approved');
        DOM.stepVerifying.classList.add('completed');
        DOM.line2.classList.add('approved');
        DOM.stepFinal.classList.add('approved');
        DOM.stepFinalLabel.innerText = 'Approved';
    } 
    else if (app.status === 'Rejected') {
        DOM.passportStatusBadge.className = 'badge badge-rejected';
        DOM.passportStatusBadge.innerText = 'Rejected';
        DOM.stepSubmitted.classList.add('completed');
        DOM.line1.classList.add('rejected');
        DOM.stepVerifying.classList.add('completed');
        DOM.line2.classList.add('rejected');
        DOM.stepFinal.classList.add('rejected');
        DOM.stepFinalLabel.innerText = 'Rejected';
    }

    // Render remarks container
    if (app.remarks) {
        DOM.remarksContainer.classList.remove('hidden');
        DOM.remarksText.innerText = app.remarks;
        
        DOM.remarksContainer.className = 'audit-remarks-box';
        if (app.status === 'Approved') {
            DOM.remarksContainer.classList.add('approved-status');
        } else if (app.status === 'Rejected') {
            DOM.remarksContainer.classList.add('rejected-status');
        }
    } else {
        DOM.remarksContainer.classList.add('hidden');
    }
}

// ================= Multi-Step Application Form Wizard =================
function resetWizardForm() {
    state.wizardStep = 1;
    DOM.formPassportApply.reset();
    
    // Auto-fill applicant name from account session
    if (state.currentUser) {
        DOM.applyName.value = state.currentUser.name;
    }

    updateWizardUI();
}

function updateWizardUI() {
    // Toggle form pages
    DOM.panels.forEach((panel, idx) => {
        if (idx + 1 === state.wizardStep) {
            panel.classList.remove('hidden');
            panel.classList.add('active-panel');
        } else {
            panel.classList.add('hidden');
            panel.classList.remove('active-panel');
        }
    });

    // Toggle bullet highlights
    DOM.indicators.forEach((indicator, idx) => {
        if (idx + 1 <= state.wizardStep) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });

    // Toggle navigation buttons
    if (state.wizardStep === 1) {
        DOM.btnWizardBack.classList.add('hidden');
        DOM.btnWizardNext.classList.remove('hidden');
        DOM.btnWizardSubmit.classList.add('hidden');
    } else if (state.wizardStep === 2) {
        DOM.btnWizardBack.classList.remove('hidden');
        DOM.btnWizardNext.classList.remove('hidden');
        DOM.btnWizardSubmit.classList.add('hidden');
    } else if (state.wizardStep === 3) {
        DOM.btnWizardBack.classList.remove('hidden');
        DOM.btnWizardNext.classList.add('hidden');
        DOM.btnWizardSubmit.classList.remove('hidden');
    }
}

function validateWizardStep(step) {
    if (step === 1) {
        if (!DOM.applyName.value.trim()) {
            showToast('Please enter your full name.', 'error');
            return false;
        }
        if (!DOM.applyDob.value) {
            showToast('Please select your date of birth.', 'error');
            return false;
        }
        if (!DOM.applyGender.value) {
            showToast('Please select your gender.', 'error');
            return false;
        }
    }
    
    if (step === 2) {
        const phone = DOM.applyPhone.value.trim();
        if (!phone || phone.length !== 10 || isNaN(phone)) {
            showToast('Please enter a valid 10-digit mobile number.', 'error');
            return false;
        }
        if (!DOM.applyAddress.value.trim()) {
            showToast('Please provide your residential address.', 'error');
            return false;
        }
    }

    if (step === 3) {
        const aadhar = DOM.applyAadhar.value.trim();
        if (!aadhar || aadhar.length !== 12 || isNaN(aadhar)) {
            showToast('Please enter a valid 12-digit Aadhar number.', 'error');
            return false;
        }
    }

    return true;
}

// Submitting Form
DOM.formPassportApply.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateWizardStep(3)) return;

    const submitBtn = DOM.btnWizardSubmit;
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');

    btnText.classList.add('hidden');
    spinner.classList.remove('hidden');
    submitBtn.disabled = true;

    // Build Payload
    const payload = {
        userId: state.currentUser.id,
        name: DOM.applyName.value.trim(),
        dob: DOM.applyDob.value,
        gender: DOM.applyGender.value,
        phone: DOM.applyPhone.value.trim(),
        address: DOM.applyAddress.value.trim(),
        aadhar: DOM.applyAadhar.value.trim(),
        passportType: DOM.applyType.value,
        bookType: DOM.applyBook.value,
        status: 'Pending',
        applicationDate: new Date().toISOString().split('T')[0]
    };

    try {
        const res = await fetch(ENDPOINTS.apply, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error('Submission failed');

        showToast('Passport application submitted successfully!', 'success');
        navigateTo('view-dashboard');
    } catch (err) {
        showToast('Submission failed. Check backend connectivity.', 'error');
        console.error(err);
    } finally {
        btnText.classList.remove('hidden');
        spinner.classList.add('hidden');
        submitBtn.disabled = false;
    }
});

// ================= Officer / Administrator Portal Registry =================
async function loadAdminRegistry() {
    try {
        const res = await fetch(ENDPOINTS.allApplications);
        if (!res.ok) throw new Error('Failed to load applications');

        state.allApplications = await res.json();
        renderAdminDashboard();
    } catch (err) {
        showToast('Failed to load official registry applications.', 'error');
        console.error(err);
    }
}

function renderAdminDashboard() {
    const apps = state.allApplications;

    // Calculate metrics
    const total = apps.length;
    const pending = apps.filter(a => a.status === 'Pending').length;
    const verifying = apps.filter(a => a.status === 'Verification In Progress').length;
    const approved = apps.filter(a => a.status === 'Approved').length;
    const rejected = apps.filter(a => a.status === 'Rejected').length;

    DOM.statTotal.innerText = total;
    // We display "Pending Reviews" as Pending + Verification In Progress
    DOM.statPending.innerText = pending + verifying;
    DOM.statApproved.innerText = approved;
    DOM.statRejected.innerText = rejected;

    filterAdminTable();
}

function filterAdminTable() {
    const query = DOM.adminSearchInput.value.toLowerCase().trim();
    const filter = DOM.adminFilterStatus.value;
    
    const filtered = state.allApplications.filter(app => {
        // Search filter
        const matchQuery = 
            app.name.toLowerCase().includes(query) || 
            String(app.id).includes(query) || 
            (app.aadhar && app.aadhar.includes(query));
        
        // Dropdown status filter
        let matchStatus = true;
        if (filter !== 'ALL') {
            matchStatus = app.status === filter;
        }

        return matchQuery && matchStatus;
    });

    renderAdminTableRows(filtered);
}

function renderAdminTableRows(apps) {
    if (apps.length === 0) {
        DOM.adminTbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4 text-muted">
                    <i class="fa-regular fa-folder-open mr-2"></i> No records match filters.
                </td>
            </tr>
        `;
        return;
    }

    DOM.adminTbody.innerHTML = apps.map(app => {
        let badgeClass = 'badge-pending';
        if (app.status === 'Verification In Progress') badgeClass = 'badge-verifying';
        else if (app.status === 'Approved') badgeClass = 'badge-approved';
        else if (app.status === 'Rejected') badgeClass = 'badge-rejected';

        return `
            <tr>
                <td><strong>#GP-${app.id}</strong></td>
                <td>${app.name}</td>
                <td>${formatDate(app.dob)}</td>
                <td>${maskAadhar(app.aadhar)}</td>
                <td>${app.phone || 'N/A'}</td>
                <td><span class="badge ${badgeClass}">${app.status}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm btn-audit" data-id="${app.id}">
                        <i class="fa-solid fa-gavel"></i> Audit
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Attach click listeners to all audit buttons
    DOM.adminTbody.querySelectorAll('.btn-audit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const appId = btn.getAttribute('data-id');
            openAuditModal(appId);
        });
    });
}

// Modal Control
function openAuditModal(id) {
    const app = state.allApplications.find(a => String(a.id) === String(id));
    if (!app) return;

    DOM.auditAppId.value = app.id;
    DOM.auditModalName.innerText = app.name;
    DOM.auditModalAadhar.innerText = app.aadhar;
    DOM.auditModalType.innerText = `${app.passportType || 'Fresh'} Passport (${app.bookType || '36 Pages'})`;
    DOM.auditStatus.value = app.status;
    DOM.auditRemarks.value = app.remarks || '';

    DOM.auditModal.classList.remove('hidden');
}

function closeAuditModal() {
    DOM.auditModal.classList.add('hidden');
    DOM.formAuditDecision.reset();
}

DOM.formAuditDecision.addEventListener('submit', async (e) => {
    e.preventDefault();
    const appId = DOM.auditAppId.value;
    const status = DOM.auditStatus.value;
    const remarks = DOM.auditRemarks.value.trim();

    try {
        const url = `${ENDPOINTS.updateStatus(appId)}?status=${encodeURIComponent(status)}&remarks=${encodeURIComponent(remarks)}`;
        const res = await fetch(url, {
            method: 'PUT'
        });

        if (!res.ok) throw new Error('Failed to update audit status');

        showToast(`Updated Application #GP-${appId} successfully.`, 'success');
        closeAuditModal();
        loadAdminRegistry(); // Reload table
    } catch (err) {
        showToast('Failed to write decision audit to server.', 'error');
        console.error(err);
    }
});

// ================= Auth Actions: Form Switching, Register & Login =================
DOM.tabLoginBtn.addEventListener('click', () => {
    DOM.tabLoginBtn.classList.add('active');
    DOM.tabRegisterBtn.classList.remove('active');
    DOM.formLogin.classList.remove('hidden');
    DOM.formLogin.classList.add('active-form');
    DOM.formRegister.classList.add('hidden');
    DOM.formRegister.classList.remove('active-form');
});

DOM.tabRegisterBtn.addEventListener('click', () => {
    DOM.tabRegisterBtn.classList.add('active');
    DOM.tabLoginBtn.classList.remove('active');
    DOM.formRegister.classList.remove('hidden');
    DOM.formRegister.classList.add('active-form');
    DOM.formLogin.classList.add('hidden');
    DOM.formLogin.classList.remove('active-form');
});

// Register submission
DOM.formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    const btn = DOM.formRegister.querySelector('button[type="submit"]');
    const text = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.spinner');

    text.classList.add('hidden');
    spinner.classList.remove('hidden');
    btn.disabled = true;

    try {
        const res = await fetch(ENDPOINTS.register, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        if (!res.ok) throw new Error('Registration HTTP error');
        
        const data = await res.json();
        if (data.status === 'success') {
            showToast('Account registered! Logging you in...', 'success');
            // Log user in automatically
            state.currentUser = data.user;
            localStorage.setItem('govpass_user', JSON.stringify(data.user));
            updateAuthUI();
            
            if (data.user.role === 'ADMIN') navigateTo('view-admin');
            else navigateTo('view-dashboard');
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Registration failed. Server unavailable.', 'error');
        console.error(err);
    } finally {
        text.classList.remove('hidden');
        spinner.classList.add('hidden');
        btn.disabled = false;
    }
});

// Login submission
DOM.formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = DOM.loginEmail.value.trim();
    const password = DOM.loginPassword.value;

    const btn = DOM.formLogin.querySelector('button[type="submit"]');
    const text = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.spinner');

    text.classList.add('hidden');
    spinner.classList.remove('hidden');
    btn.disabled = true;

    try {
        const res = await fetch(ENDPOINTS.login, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!res.ok) throw new Error('Authentication failed');
        
        const data = await res.json();
        if (data.status === 'success') {
            showToast(`Welcome back, ${data.user.name}!`, 'success');
            state.currentUser = data.user;
            localStorage.setItem('govpass_user', JSON.stringify(data.user));
            updateAuthUI();
            
            if (data.user.role === 'ADMIN') navigateTo('view-admin');
            else navigateTo('view-dashboard');
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Sign in failed. Server error or offline.', 'error');
        console.error(err);
    } finally {
        text.classList.remove('hidden');
        spinner.classList.add('hidden');
        btn.disabled = false;
    }
});

// ================= Formatting & Masking Helper Functions =================
function maskAadhar(aadhar) {
    if (!aadhar || aadhar.length < 12) return 'N/A';
    return `•••• •••• ${aadhar.slice(8)}`;
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

// ================= Event Listeners Mapping =================

// SPA link toggles
document.querySelectorAll('.nav-link, button[data-target]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const target = trigger.getAttribute('data-target');
        navigateTo(target);
    });
});

// Header Logo Click -> Home
DOM.navLogoLink.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('view-landing');
});

// Landing CTA Buttons
DOM.heroBtnApply.addEventListener('click', () => {
    if (state.currentUser) navigateTo('view-apply');
    else navigateTo('view-auth');
});

DOM.heroBtnTrack.addEventListener('click', () => {
    if (state.currentUser) {
        if (state.currentUser.role === 'ADMIN') navigateTo('view-admin');
        else navigateTo('view-dashboard');
    } else {
        navigateTo('view-auth');
    }
});

// Dashboard action buttons
DOM.btnDashboardApply.addEventListener('click', () => navigateTo('view-apply'));
DOM.btnEmptyApply.addEventListener('click', () => navigateTo('view-apply'));

// Wizard control buttons
DOM.btnWizardBack.addEventListener('click', () => {
    if (state.wizardStep > 1) {
        state.wizardStep--;
        updateWizardUI();
    }
});

DOM.btnWizardNext.addEventListener('click', () => {
    if (validateWizardStep(state.wizardStep)) {
        state.wizardStep++;
        updateWizardUI();
    }
});

// Admin Registry search & filters inputs
DOM.adminSearchInput.addEventListener('input', filterAdminTable);
DOM.adminFilterStatus.addEventListener('change', filterAdminTable);

// Modal triggers
DOM.btnCloseModal.addEventListener('click', closeAuditModal);
DOM.btnModalCancel.addEventListener('click', closeAuditModal);
DOM.auditModal.addEventListener('click', (e) => {
    if (e.target === DOM.auditModal) closeAuditModal();
});

// Profile drop down logouts
DOM.btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    handleLogout();
});

DOM.dropdownDash.addEventListener('click', (e) => {
    e.preventDefault();
    if (state.currentUser) {
        if (state.currentUser.role === 'ADMIN') navigateTo('view-admin');
        else navigateTo('view-dashboard');
    }
});

// Expose variables for login/register form selectors since we dynamic-assigned
DOM.loginEmail = document.getElementById('login-email');
DOM.loginPassword = document.getElementById('login-password');

// On Document Load Initializations
window.addEventListener('DOMContentLoaded', () => {
    initSession();
});
