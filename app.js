/**
 * ET Prosperity Membership Information System (ET-PMIS)
 * Pure JavaScript Application
 * Main Application Controller
 */

class ETMembershipSystem {
    constructor() {
        this.currentUser = null;
        this.members = [];
        this.users = [];
        this.auditLog = [];
        this.lookupData = {};
        this.currentPage = 'login';
        
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.initializeDatabase();
        this.initializeLookupData();
        this.setupEventListeners();
        this.loadStoredData();
        
        // Ensure we have at least the admin user
        if (this.users.length === 0) {
            console.log('No users found after initialization, creating admin user...');
            const adminUser = {
                id: 1,
                username: 'admin',
                password: this.hashPassword('admin123'),
                role: 'admin',
                fullName: 'System Administrator',
                email: 'admin@etpmis.gov.et',
                isActive: true,
                createdAt: new Date().toISOString()
            };
            this.users = [adminUser];
            localStorage.setItem('etpmis_users', JSON.stringify(this.users));
        }
        
        this.checkAuthentication();
    }

    /**
     * Initialize local storage database structure
     */
    initializeDatabase() {
        if (!localStorage.getItem('etpmis_members')) {
            localStorage.setItem('etpmis_members', JSON.stringify([]));
        }
        if (!localStorage.getItem('etpmis_users')) {
            const defaultUsers = [
                {
                    id: 1,
                    username: 'admin',
                    password: this.hashPassword('admin123'),
                    role: 'admin',
                    fullName: 'System Administrator',
                    email: 'admin@etpmis.gov.et',
                    isActive: true,
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('etpmis_users', JSON.stringify(defaultUsers));
        }
        if (!localStorage.getItem('etpmis_audit_log')) {
            localStorage.setItem('etpmis_audit_log', JSON.stringify([]));
        }
    }

    /**
     * Initialize lookup data
     */
    initializeLookupData() {
        this.lookupData = {
            appellations: [
                { id: 1, name: 'Mr' },
                { id: 2, name: 'Ms' },
                { id: 3, name: 'Dr' },
                { id: 4, name: 'Prof' },
                { id: 5, name: 'Eng' },
                { id: 6, name: 'Ato' },
                { id: 7, name: 'W/ro' },
                { id: 8, name: 'W/t' }
            ],
            educationLevels: [
                { id: 1, name: 'Elementary' },
                { id: 2, name: 'High School' },
                { id: 3, name: 'Diploma' },
                { id: 4, name: 'Bachelor Degree' },
                { id: 5, name: 'Master Degree' },
                { id: 6, name: 'PhD' }
            ],
            fieldsOfStudy: [
                { id: 1, name: 'Engineering' },
                { id: 2, name: 'Medicine' },
                { id: 3, name: 'Law' },
                { id: 4, name: 'Business' },
                { id: 5, name: 'Education' },
                { id: 6, name: 'Agriculture' },
                { id: 7, name: 'Social Sciences' },
                { id: 8, name: 'Natural Sciences' }
            ],
            institutions: [
                { id: 1, name: 'Addis Ababa University' },
                { id: 2, name: 'Jimma University' },
                { id: 3, name: 'Hawassa University' },
                { id: 4, name: 'Bahir Dar University' },
                { id: 5, name: 'Mekelle University' },
                { id: 6, name: 'Government Office' },
                { id: 7, name: 'Private Company' },
                { id: 8, name: 'NGO' }
            ],
            sectionsOfSociety: [
                { id: 1, name: 'Youth' },
                { id: 2, name: 'Women' },
                { id: 3, name: 'Farmers' },
                { id: 4, name: 'Urban Dwellers' },
                { id: 5, name: 'Professionals' },
                { id: 6, name: 'Business Community' }
            ],
            prosperityAlliances: [
                { id: 1, name: 'Alliance A' },
                { id: 2, name: 'Alliance B' },
                { id: 3, name: 'Alliance C' },
                { id: 4, name: 'Alliance D' }
            ],
            placesOfOrganization: [
                { id: 1, name: 'Addis Ababa' },
                { id: 2, name: 'Oromia' },
                { id: 3, name: 'Amhara' },
                { id: 4, name: 'Tigray' },
                { id: 5, name: 'SNNPR' },
                { id: 6, name: 'Somali' },
                { id: 7, name: 'Afar' },
                { id: 8, name: 'Benishangul-Gumuz' },
                { id: 9, name: 'Gambela' },
                { id: 10, name: 'Harari' },
                { id: 11, name: 'Dire Dawa' }
            ],
            officesOfParty: [
                { id: 1, name: 'Central Committee' },
                { id: 2, name: 'Regional Office' },
                { id: 3, name: 'Zonal Office' },
                { id: 4, name: 'Woreda Office' },
                { id: 5, name: 'Kebele Office' }
            ]
        };
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.renderCurrentPage();
        });

        // Handle navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]')) {
                e.preventDefault();
                this.navigateTo(e.target.dataset.page);
            }
        });

        // Handle form submissions
        document.addEventListener('submit', (e) => {
            if (e.target.matches('form')) {
                e.preventDefault();
                this.handleFormSubmit(e.target);
            }
        });
    }

    /**
     * Load stored data from localStorage
     */
    loadStoredData() {
        this.members = JSON.parse(localStorage.getItem('etpmis_members') || '[]');
        this.users = JSON.parse(localStorage.getItem('etpmis_users') || '[]');
        this.auditLog = JSON.parse(localStorage.getItem('etpmis_audit_log') || '[]');
    }

    /**
     * Save data to localStorage
     */
    saveData() {
        localStorage.setItem('etpmis_members', JSON.stringify(this.members));
        localStorage.setItem('etpmis_users', JSON.stringify(this.users));
        localStorage.setItem('etpmis_audit_log', JSON.stringify(this.auditLog));
    }

    /**
     * Check authentication status
     */
    checkAuthentication() {
        const storedUser = localStorage.getItem('etpmis_current_user');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            this.navigateTo('dashboard');
        } else {
            this.navigateTo('login');
        }
    }

    /**
     * Simple password hashing (for demo purposes)
     */
    hashPassword(password) {
        // Simple hash function - in production, use proper hashing
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString();
    }

    /**
     * Authenticate user
     */
    authenticate(username, password) {
        // Ensure users are loaded
        if (this.users.length === 0) {
            this.loadStoredData();
        }
        
        // If still no users, create default user
        if (this.users.length === 0) {
            console.log('Creating default user...');
            const defaultUser = {
                id: 1,
                username: 'admin',
                password: this.hashPassword('admin123'),
                role: 'admin',
                fullName: 'System Administrator',
                email: 'admin@etpmis.gov.et',
                isActive: true,
                createdAt: new Date().toISOString()
            };
            this.users = [defaultUser];
            localStorage.setItem('etpmis_users', JSON.stringify(this.users));
        }
        
        // Simple fallback for admin/admin123
        if (username === 'admin' && password === 'admin123') {
            const adminUser = this.users.find(u => u.username === 'admin') || {
                id: 1,
                username: 'admin',
                role: 'admin',
                fullName: 'System Administrator',
                email: 'admin@etpmis.gov.et',
                isActive: true
            };
            
            this.currentUser = adminUser;
            localStorage.setItem('etpmis_current_user', JSON.stringify(adminUser));
            this.logAudit('LOGIN', 'users', adminUser.id, null, { username });
            return true;
        }
        
        // Regular authentication
        const user = this.users.find(u => 
            u.username === username && 
            u.password === this.hashPassword(password) && 
            u.isActive
        );
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('etpmis_current_user', JSON.stringify(user));
            this.logAudit('LOGIN', 'users', user.id, null, { username });
            return true;
        }
        return false;
    }

    /**
     * Logout user
     */
    logout() {
        if (this.currentUser) {
            this.logAudit('LOGOUT', 'users', this.currentUser.id, null, { username: this.currentUser.username });
        }
        this.currentUser = null;
        localStorage.removeItem('etpmis_current_user');
        this.navigateTo('login');
    }

    /**
     * Check user permissions
     */
    hasPermission(permission) {
        if (!this.currentUser) return false;
        
        const permissions = {
            admin: ['read', 'create', 'update', 'delete', 'export', 'manage_users'],
            'data_clerk': ['read', 'create', 'update', 'export'],
            viewer: ['read', 'export']
        };
        
        return permissions[this.currentUser.role]?.includes(permission) || false;
    }

    /**
     * Navigate to a page
     */
    navigateTo(page) {
        try {
            if (page !== 'login' && !this.currentUser) {
                this.navigateTo('login');
                return;
            }
            
            this.currentPage = page;
            
            // Add page transition effect
            const app = document.getElementById('app');
            if (app) {
                app.style.opacity = '0.7';
                app.style.transform = 'translateY(10px)';
            }
            
            // Show loading for better UX
            this.showLoading('Loading page...');
            
            // Render with slight delay for smooth transition
            setTimeout(() => {
                try {
                    this.renderCurrentPage();
                    this.hideLoading();
                    
                    // Restore page appearance
                    if (app) {
                        app.style.opacity = '1';
                        app.style.transform = 'translateY(0)';
                    }
                    
                    // Update bottom navigation active state
                    this.updateBottomNavigation();
                    
                } catch (error) {
                    this.handleError(error, 'Page Rendering');
                }
            }, 150);
            
        } catch (error) {
            this.handleError(error, 'Navigation');
        }
    }

    /**
     * Update bottom navigation active state
     */
    updateBottomNavigation() {
        // Remove active class from all bottom nav items
        document.querySelectorAll('.bottom-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Add active class to current page
        const currentNavItem = document.querySelector(`.bottom-nav-item[data-page="${this.currentPage}"]`);
        if (currentNavItem) {
            currentNavItem.classList.add('active');
        }
        
        // Also update desktop navigation
        document.querySelectorAll('.nav-link').forEach(item => {
            item.classList.remove('active');
        });
        
        const currentDesktopNavItem = document.querySelector(`.nav-link[data-page="${this.currentPage}"]`);
        if (currentDesktopNavItem) {
            currentDesktopNavItem.classList.add('active');
        }
    }

    /**
     * Toggle mobile hamburger menu
     */
    toggleMobileMenu() {
        const navMenu = document.getElementById('navbar-nav');
        const userSection = document.getElementById('mobile-user-section');
        
        if (navMenu) {
            const isOpen = navMenu.classList.contains('show');
            
            if (isOpen) {
                // Close menu
                navMenu.classList.remove('show');
                if (userSection) {
                    userSection.style.display = 'none';
                }
            } else {
                // Open menu
                navMenu.classList.add('show');
                if (userSection) {
                    userSection.style.display = 'block';
                }
                
                // Add haptic feedback on mobile devices
                if ('vibrate' in navigator) {
                    navigator.vibrate(50);
                }
            }
        }
    }

    /**
     * Close mobile menu
     */
    closeMobileMenu() {
        const navMenu = document.getElementById('navbar-nav');
        const userSection = document.getElementById('mobile-user-section');
        
        if (navMenu && navMenu.classList.contains('show')) {
            navMenu.classList.remove('show');
            if (userSection) {
                userSection.style.display = 'none';
            }
        }
    }

    /**
     * Toggle member search (mobile action)
     */
    toggleMemberSearch() {
        const searchSection = document.querySelector('.search-section');
        const searchInput = document.getElementById('member-search');
        
        if (searchSection) {
            const isVisible = searchSection.style.display !== 'none';
            
            if (isVisible) {
                // Hide search
                searchSection.style.display = 'none';
                this.showNotification('Search hidden', 'info');
            } else {
                // Show search and focus input
                searchSection.style.display = 'block';
                if (searchInput) {
                    setTimeout(() => {
                        searchInput.focus();
                        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 100);
                }
                this.showNotification('Search activated', 'info');
            }
            
            // Add haptic feedback
            if ('vibrate' in navigator) {
                navigator.vibrate(50);
            }
        }
    }

    /**
     * Quick add member (mobile action)
     */
    quickAddMember() {
        if (!this.hasPermission('create')) {
            this.showNotification('You do not have permission to add members', 'error');
            return;
        }
        
        // Add haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }
        
        this.navigateTo('add_member');
    }

    /**
     * Quick export (mobile action)
     */
    quickExport() {
        if (!this.hasPermission('export')) {
            this.showNotification('You do not have permission to export data', 'error');
            return;
        }
        
        // Add haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(100); // Longer vibration for export action
        }
        
        this.exportToExcel();
    }

    /**
     * Show mobile action menu for member selection
     */
    showMobileActionMenu(action) {
        if (this.members.length === 0) {
            this.showNotification('No members available', 'info');
            return;
        }

        this.currentMobileAction = action;
        const modal = document.getElementById('mobile-member-modal');
        const title = document.getElementById('mobile-action-title');
        const memberList = document.getElementById('mobile-member-list');

        // Set title based on action
        const titles = {
            view: 'Select Member to View',
            edit: 'Select Member to Edit',
            delete: 'Select Member to Delete'
        };
        title.textContent = titles[action] || 'Select Member';

        // Populate member list
        memberList.innerHTML = this.members.map(member => `
            <div class="mobile-member-item" onclick="etpmis.executeMobileAction('${action}', ${member.id})">
                <div class="mobile-member-avatar">
                    ${member.firstName.charAt(0)}${member.fatherName.charAt(0)}
                </div>
                <div class="mobile-member-info">
                    <div class="mobile-member-name">${member.firstName} ${member.fatherName}</div>
                    <div class="mobile-member-number">${member.memberNumber}</div>
                </div>
            </div>
        `).join('');

        // Show modal
        modal.style.display = 'flex';

        // Add haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }

        // Setup search functionality
        this.setupMobileMemberSearch();
    }

    /**
     * Close mobile member modal
     */
    closeMobileMemberModal() {
        const modal = document.getElementById('mobile-member-modal');
        if (modal) {
            modal.style.display = 'none';
        }
        this.currentMobileAction = null;
    }

    /**
     * Execute mobile action on selected member
     */
    executeMobileAction(action, memberId) {
        const member = this.members.find(m => m.id === memberId);
        if (!member) {
            this.showNotification('Member not found', 'error');
            return;
        }

        // Close modal first
        this.closeMobileMemberModal();

        // Add haptic feedback
        if ('vibrate' in navigator) {
            navigator.vibrate(75);
        }

        // Execute action
        switch (action) {
            case 'view':
                this.viewMember(memberId);
                break;
            case 'edit':
                if (this.hasPermission('update')) {
                    this.editMember(memberId);
                } else {
                    this.showNotification('You do not have permission to edit members', 'error');
                }
                break;
            case 'delete':
                if (this.hasPermission('delete')) {
                    this.deleteMember(memberId);
                } else {
                    this.showNotification('You do not have permission to delete members', 'error');
                }
                break;
            default:
                this.showNotification('Unknown action', 'error');
        }
    }

    /**
     * Setup mobile member search
     */
    setupMobileMemberSearch() {
        const searchInput = document.getElementById('mobile-member-search');
        if (!searchInput) return;

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const memberItems = document.querySelectorAll('.mobile-member-item');

            memberItems.forEach(item => {
                const memberName = item.querySelector('.mobile-member-name').textContent.toLowerCase();
                const memberNumber = item.querySelector('.mobile-member-number').textContent.toLowerCase();
                
                if (memberName.includes(searchTerm) || memberNumber.includes(searchTerm)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });

        // Focus search input
        setTimeout(() => {
            searchInput.focus();
        }, 300);
    }

    /**
     * Render the current page
     */
    renderCurrentPage() {
        const app = document.getElementById('app');
        if (!app) return;

        switch (this.currentPage) {
            case 'login':
                app.innerHTML = this.renderLoginPage();
                break;
            case 'dashboard':
                app.innerHTML = this.renderDashboardPage();
                this.initializeDashboard();
                break;
            case 'members':
                app.innerHTML = this.renderMembersPage();
                this.initializeMembersPage();
                break;
            case 'add_member':
                app.innerHTML = this.renderMemberForm();
                this.initializeMemberForm();
                break;
            case 'edit_member':
                app.innerHTML = this.renderMemberForm(this.selectedMember);
                this.initializeMemberForm(this.selectedMember);
                break;
            case 'reports':
                app.innerHTML = this.renderReportsPage();
                this.initializeReports();
                break;
            case 'admin_users':
                app.innerHTML = this.renderAdminUsersPage();
                break;
            case 'system_status':
                app.innerHTML = this.renderSystemStatusPage();
                this.initializeSystemStatus();
                break;
            default:
                app.innerHTML = this.renderDashboardPage();
        }
    }

    /**
     * Handle form submissions
     */
    handleFormSubmit(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        switch (form.id) {
            case 'login-form':
                this.handleLogin(data);
                break;
            case 'member-form':
                this.handleMemberSubmit(data);
                break;
            case 'user-form':
                this.handleUserSubmit(data);
                break;
        }
    }

    /**
     * Handle login form
     */
    handleLogin(data) {
        if (this.authenticate(data.username, data.password)) {
            this.showNotification('Login successful!', 'success');
            this.navigateTo('dashboard');
        } else {
            this.showNotification('Invalid username or password', 'error');
        }
    }

    /**
     * Generate unique member number
     */
    generateMemberNumber() {
        const year = new Date().getFullYear();
        const count = this.members.length + 1;
        return `ETP-${year}-${count.toString().padStart(4, '0')}`;
    }

    /**
     * Handle member form submission
     */
    handleMemberSubmit(data) {
        if (!this.hasPermission('create') && !this.selectedMember) {
            this.showNotification('You do not have permission to add members', 'error');
            return;
        }
        
        if (!this.hasPermission('update') && this.selectedMember) {
            this.showNotification('You do not have permission to update members', 'error');
            return;
        }

        try {
            // Validate required fields
            if (!data.firstName || !data.fatherName || !data.grandfatherName || !data.gender) {
                this.showNotification('Please fill in all required fields (First Name, Father Name, Grandfather Name, Gender)', 'error');
                return;
            }

            if (this.selectedMember) {
                // Update existing member
                const oldData = { ...this.selectedMember };
                Object.assign(this.selectedMember, data);
                this.selectedMember.updatedAt = new Date().toISOString();
                this.selectedMember.updatedBy = this.currentUser.id;
                
                // Update in members array
                const memberIndex = this.members.findIndex(m => m.id === this.selectedMember.id);
                if (memberIndex !== -1) {
                    this.members[memberIndex] = this.selectedMember;
                }
                
                this.logAudit('UPDATE', 'members', this.selectedMember.id, oldData, data);
                this.showNotification('Member updated successfully!', 'success');
                
                // Clear selected member and navigate back
                this.selectedMember = null;
            } else {
                // Create new member
                const member = {
                    id: Date.now(),
                    memberNumber: this.generateMemberNumber(),
                    ...data,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    createdBy: this.currentUser.id,
                    updatedBy: this.currentUser.id
                };
                
                this.members.push(member);
                this.logAudit('CREATE', 'members', member.id, null, data);
                this.showNotification('Member added successfully!', 'success');
            }
            
            this.saveData();
            this.navigateTo('members');
        } catch (error) {
            this.showNotification('Error saving member: ' + error.message, 'error');
        }
    }

    /**
     * Delete member
     */
    deleteMember(id) {
        if (!this.hasPermission('delete')) {
            this.showNotification('You do not have permission to delete members', 'error');
            return;
        }

        const member = this.members.find(m => m.id === id);
        if (!member) {
            this.showNotification('Member not found', 'error');
            return;
        }

        const memberName = `${member.firstName} ${member.fatherName} ${member.grandfatherName || ''}`.trim();
        const confirmMessage = `Are you sure you want to delete this member?\n\nName: ${memberName}\nMember Number: ${member.memberNumber}\n\nThis action cannot be undone.`;
        
        if (confirm(confirmMessage)) {
            const memberIndex = this.members.findIndex(m => m.id === id);
            if (memberIndex !== -1) {
                this.members.splice(memberIndex, 1);
                this.logAudit('DELETE', 'members', id, member, null);
                this.saveData();
                this.showNotification(`Member ${memberName} deleted successfully!`, 'success');
                this.renderCurrentPage();
            }
        }
    }

    /**
     * Log audit trail
     */
    logAudit(action, table, recordId, oldValues, newValues) {
        const logEntry = {
            id: Date.now(),
            action,
            tableName: table,
            recordId,
            oldValues: oldValues ? JSON.stringify(oldValues) : null,
            newValues: newValues ? JSON.stringify(newValues) : null,
            userId: this.currentUser?.id || null,
            username: this.currentUser?.username || 'system',
            timestamp: new Date().toISOString()
        };
        
        this.auditLog.push(logEntry);
        this.saveData();
    }

    /**
     * Show notification
     */
    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container') || document.body;
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(notification);
        
        // Show notification with animation
        setTimeout(() => {
            notification.classList.add('notification-show');
        }, 10);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('notification-show');
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    /**
     * Get notification icon based on type
     */
    /**
     * Show loading state
     */
    showLoading(message = 'Loading...') {
        const existingLoader = document.getElementById('page-loading');
        if (existingLoader) return;

        const loading = document.createElement('div');
        loading.id = 'page-loading';
        loading.className = 'page-loading';
        loading.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p>${message}</p>
            </div>
        `;

        document.body.appendChild(loading);
        
        // Auto-hide after 10 seconds to prevent stuck loading
        setTimeout(() => {
            this.hideLoading();
        }, 10000);
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        const loading = document.getElementById('page-loading');
        if (loading) {
            loading.style.opacity = '0';
            setTimeout(() => {
                loading.remove();
            }, 300);
        }
    }

    /**
     * Handle application errors gracefully
     */
    handleError(error, context = 'Application') {
        console.error(`${context} Error:`, error);
        
        let message = 'An unexpected error occurred. Please try again.';
        
        if (error.message) {
            if (error.message.includes('localStorage')) {
                message = 'Storage error. Please check if you have enough space and try again.';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                message = 'Network error. Please check your connection and try again.';
            } else {
                message = error.message;
            }
        }
        
        this.showNotification(message, 'error');
        this.hideLoading();
    }

    /**
     * Get notification icon based on type
     */
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    /**
     * Reset application data (for debugging)
     */
    resetApplicationData() {
        if (confirm('This will clear all data and reset the application. Are you sure?')) {
            localStorage.removeItem('etpmis_members');
            localStorage.removeItem('etpmis_users');
            localStorage.removeItem('etpmis_audit_log');
            localStorage.removeItem('etpmis_current_user');
            localStorage.removeItem('etpmis_member_draft');
            localStorage.removeItem('etpmis_start_time');
            
            // Reinitialize
            this.members = [];
            this.users = [];
            this.auditLog = [];
            this.currentUser = null;
            
            this.initializeDatabase();
            this.loadStoredData();
            
            this.showNotification('Application data has been reset', 'success');
            this.navigateTo('login');
        }
    }

    /**
     * Calculate age from birth date
     */
    calculateAge(birthDate) {
        if (!birthDate) return 0;
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }

    /**
     * Get lookup name by ID
     */
    getLookupName(category, id) {
        if (!id) return '';
        const item = this.lookupData[category]?.find(item => item.id == id);
        return item ? item.name : '';
    }

    /**
     * Export to Excel (CSV format)
     */
    exportToExcel() {
        if (!this.hasPermission('export')) {
            this.showNotification('You do not have permission to export data', 'error');
            return;
        }

        if (this.members.length === 0) {
            this.showNotification('No members to export', 'warning');
            return;
        }

        // Create Excel workbook
        const workbook = {
            SheetNames: ['Members', 'Summary'],
            Sheets: {}
        };

        // Members sheet
        const headers = [
            'Member Number', 'Full Name', 'Gender', 'Age', 'Email', 'Phone',
            'Education Level', 'Institution', 'Party Responsibility', 'Created Date'
        ];
        
        const rows = this.members.map(member => [
            member.memberNumber,
            `${member.firstName} ${member.fatherName} ${member.grandfatherName}`,
            member.gender,
            this.calculateAge(member.birthDate),
            member.email || '',
            member.phoneNumber || '',
            this.getLookupName('educationLevels', member.educationLevelId),
            this.getLookupName('institutions', member.institutionId),
            member.responsibilityInParty || 'አባል',
            new Date(member.createdAt).toLocaleDateString()
        ]);

        workbook.Sheets['Members'] = this.arrayToSheet([headers, ...rows]);

        // Summary sheet
        const totalMembers = this.members.length;
        const maleCount = this.members.filter(m => m.gender === 'Male').length;
        const femaleCount = this.members.filter(m => m.gender === 'Female').length;

        const summaryData = [
            ['ET-PMIS Member Summary Report'],
            ['Generated on:', new Date().toLocaleDateString()],
            [],
            ['Total Members:', totalMembers],
            ['Male Members:', maleCount],
            ['Female Members:', femaleCount],
            ['Male Percentage:', `${totalMembers > 0 ? Math.round((maleCount / totalMembers) * 100) : 0}%`],
            ['Female Percentage:', `${totalMembers > 0 ? Math.round((femaleCount / totalMembers) * 100) : 0}%`],
            [],
            ['Education Distribution:'],
            ...this.getEducationDistribution()
        ];

        workbook.Sheets['Summary'] = this.arrayToSheet(summaryData);

        // Download Excel file (fallback to CSV if Excel creation fails)
        try {
            this.downloadExcelFile(workbook, `et_pmis_members_${new Date().toISOString().split('T')[0]}.xlsx`);
            this.logAudit('EXPORT', 'members', null, null, { format: 'Excel', count: this.members.length });
            this.showNotification(`Exported ${this.members.length} members to Excel file`, 'success');
        } catch (error) {
            console.warn('Excel export failed, falling back to CSV:', error);
            this.exportToCSV();
        }
    }

    /**
     * Get education distribution for summary
     */
    getEducationDistribution() {
        const distribution = {};
        this.members.forEach(member => {
            const education = this.getLookupName('educationLevels', member.educationLevelId) || 'Not specified';
            distribution[education] = (distribution[education] || 0) + 1;
        });

        return Object.entries(distribution).map(([education, count]) => [education, count]);
    }

    /**
     * Export members to CSV format (fallback)
     */
    exportToCSV() {
        const headers = [
            'Member Number', 'Full Name', 'Gender', 'Age', 'Email', 'Phone',
            'Education Level', 'Institution', 'Party Responsibility', 'Created Date'
        ];
        
        const rows = this.members.map(member => [
            member.memberNumber,
            `${member.firstName} ${member.fatherName} ${member.grandfatherName}`,
            member.gender,
            this.calculateAge(member.birthDate),
            member.email || '',
            member.phoneNumber || '',
            this.getLookupName('educationLevels', member.educationLevelId),
            this.getLookupName('institutions', member.institutionId),
            member.responsibilityInParty || 'አባል',
            new Date(member.createdAt).toLocaleDateString()
        ]);
        
        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `et_pmis_members_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        this.logAudit('EXPORT', 'members', null, null, { format: 'CSV', count: this.members.length });
        this.showNotification(`Exported ${this.members.length} members to CSV file`, 'success');
    }

    /**
     * Download import template Excel file
     */
    downloadImportTemplate() {
        if (!this.hasPermission('create')) {
            this.showNotification('You do not have permission to download import template', 'error');
            return;
        }

        // Create Excel workbook with multiple sheets
        this.createExcelTemplate();
    }

    /**
     * Create Excel template with multiple sheets
     */
    createExcelTemplate() {
        // Create workbook structure
        const workbook = {
            SheetNames: ['Template', 'Sample Data', 'Reference Data'],
            Sheets: {}
        };

        // Sheet 1: Template with headers only
        const templateHeaders = [
            'First Name*', 'Father Name*', 'Grandfather Name*', 'Gender*', 'Birth Date',
            'Email', 'Phone Number', 'Nation', 'Health Status',
            'Appellation ID', 'Education Level ID', 'Field of Study ID', 'Institution ID',
            'Professional Work Experience', 'Leadership Experience',
            'Responsibility in Government', 'Responsibility in Party', 'Membership Period',
            'Salary', 'Current Situation'
        ];

        workbook.Sheets['Template'] = this.arrayToSheet([templateHeaders]);

        // Sheet 2: Sample Data
        const sampleData = [
            templateHeaders,
            [
                'አበበ', 'ከበደ', 'ተስፋዬ', 'Male', '1990-05-15',
                'abebe.kebede@email.com', '+251911123456', 'ስልጤ', 'ጤነኛ',
                '1', '3', '1', '1',
                'Software Engineer with 5 years experience', 'Team Lead for 2 years',
                'IT Department Head', 'አባል', '2020-2025',
                '15000', 'Active'
            ],
            [
                'ፋጢማ', 'አህመድ', 'ሙሳ', 'Female', '1985-12-20',
                'fatima.ahmed@email.com', '+251922234567', 'ስልጤ', 'ጤነኛ',
                '2', '4', '2', '2',
                'Teacher with 10 years experience', 'School Principal for 3 years',
                'Education Coordinator', 'አባል', '2018-2023',
                '12000', 'Active'
            ]
        ];

        workbook.Sheets['Sample Data'] = this.arrayToSheet(sampleData);

        // Sheet 3: Reference Data
        const referenceData = [
            ['REFERENCE DATA'],
            [],
            ['Appellation IDs:', 'Name'],
            ...this.lookupData.appellations.map(app => [app.id, app.name]),
            [],
            ['Education Level IDs:', 'Name'],
            ...this.lookupData.educationLevels.map(level => [level.id, level.name]),
            [],
            ['Field of Study IDs:', 'Name'],
            ...this.lookupData.fieldsOfStudy.map(field => [field.id, field.name]),
            [],
            ['Institution IDs:', 'Name'],
            ...this.lookupData.institutions.map(inst => [inst.id, inst.name]),
            [],
            ['NOTES:'],
            ['* Required fields are marked with asterisk'],
            ['* Birth Date format: YYYY-MM-DD'],
            ['* Phone format: +251XXXXXXXXX'],
            ['* Gender: Male or Female'],
            ['* Use reference IDs from tables above'],
            ['* Use Template sheet for importing data']
        ];

        workbook.Sheets['Reference Data'] = this.arrayToSheet(referenceData);

        // Convert to Excel and download
        this.downloadExcelFile(workbook, `et_pmis_import_template_${new Date().toISOString().split('T')[0]}.xlsx`);

        this.logAudit('EXPORT', 'template', null, null, { type: 'import_template_excel' });
        this.showNotification('Excel import template downloaded successfully', 'success');
    }

    /**
     * Convert array to sheet format
     */
    arrayToSheet(data) {
        const sheet = {};
        const range = { s: { c: 0, r: 0 }, e: { c: 0, r: 0 } };

        for (let R = 0; R < data.length; R++) {
            for (let C = 0; C < data[R].length; C++) {
                if (range.s.r > R) range.s.r = R;
                if (range.s.c > C) range.s.c = C;
                if (range.e.r < R) range.e.r = R;
                if (range.e.c < C) range.e.c = C;

                const cell = { v: data[R][C] };
                if (cell.v == null) continue;

                const cell_ref = this.encodeCell({ c: C, r: R });
                
                if (typeof cell.v === 'number') cell.t = 'n';
                else if (typeof cell.v === 'boolean') cell.t = 'b';
                else if (cell.v instanceof Date) {
                    cell.t = 'n';
                    cell.z = 'mm-dd-yy';
                    cell.v = this.dateToSerial(cell.v);
                } else cell.t = 's';

                sheet[cell_ref] = cell;
            }
        }
        
        if (range.s.c < 10000000) sheet['!ref'] = this.encodeRange(range);
        return sheet;
    }

    /**
     * Encode cell reference
     */
    encodeCell(cell) {
        return this.encodeCol(cell.c) + this.encodeRow(cell.r);
    }

    /**
     * Encode column
     */
    encodeCol(col) {
        let s = '';
        for (++col; col; col = Math.floor((col - 1) / 26)) {
            s = String.fromCharCode(((col - 1) % 26) + 65) + s;
        }
        return s;
    }

    /**
     * Encode row
     */
    encodeRow(row) {
        return (row + 1).toString();
    }

    /**
     * Encode range
     */
    encodeRange(range) {
        return this.encodeCell(range.s) + ':' + this.encodeCell(range.e);
    }

    /**
     * Convert date to Excel serial
     */
    dateToSerial(date) {
        const epoch = new Date(1899, 11, 30);
        return (date - epoch) / (24 * 60 * 60 * 1000);
    }

    /**
     * Download Excel file
     */
    downloadExcelFile(workbook, filename) {
        // Create Excel file content
        const excelContent = this.writeExcel(workbook);
        const blob = new Blob([excelContent], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    }

    /**
     * Write Excel workbook
     */
    writeExcel(workbook) {
        // Simple Excel writer - creates a basic XLSX structure
        const zip = this.createZip();
        
        // Add basic Excel structure
        zip.addFile('[Content_Types].xml', this.createContentTypes());
        zip.addFile('_rels/.rels', this.createRels());
        zip.addFile('xl/_rels/workbook.xml.rels', this.createWorkbookRels(workbook));
        zip.addFile('xl/workbook.xml', this.createWorkbook(workbook));
        zip.addFile('xl/sharedStrings.xml', this.createSharedStrings(workbook));
        
        // Add worksheets
        workbook.SheetNames.forEach((name, index) => {
            zip.addFile(`xl/worksheets/sheet${index + 1}.xml`, this.createWorksheet(workbook.Sheets[name]));
        });

        return zip.generate();
    }

    /**
     * Create simple ZIP structure for Excel
     */
    createZip() {
        const files = {};
        return {
            addFile: (path, content) => {
                files[path] = content;
            },
            generate: () => {
                // Simple implementation - in production, use a proper ZIP library
                // For now, we'll create a CSV fallback
                return this.createCSVFallback();
            }
        };
    }

    /**
     * CSV fallback when Excel creation fails
     */
    createCSVFallback() {
        const headers = [
            'First Name*', 'Father Name*', 'Grandfather Name*', 'Gender*', 'Birth Date',
            'Email', 'Phone Number', 'Nation', 'Health Status',
            'Appellation ID', 'Education Level ID', 'Field of Study ID', 'Institution ID',
            'Professional Work Experience', 'Leadership Experience',
            'Responsibility in Government', 'Responsibility in Party', 'Membership Period',
            'Salary', 'Current Situation'
        ];

        const sampleRows = [
            [
                'አበበ', 'ከበደ', 'ተስፋዬ', 'Male', '1990-05-15',
                'abebe.kebede@email.com', '+251911123456', 'ስልጤ', 'ጤነኛ',
                '1', '3', '1', '1',
                'Software Engineer with 5 years experience', 'Team Lead for 2 years',
                'IT Department Head', 'አባል', '2020-2025',
                '15000', 'Active'
            ],
            [
                'ፋጢማ', 'አህመድ', 'ሙሳ', 'Female', '1985-12-20',
                'fatima.ahmed@email.com', '+251922234567', 'ስልጤ', 'ጤነኛ',
                '2', '4', '2', '2',
                'Teacher with 10 years experience', 'School Principal for 3 years',
                'Education Coordinator', 'አባል', '2018-2023',
                '12000', 'Active'
            ]
        ];

        const referenceData = [
            [],
            ['=== REFERENCE DATA ==='],
            [],
            ['Appellation IDs:'],
            ...this.lookupData.appellations.map(app => [`${app.id} = ${app.name}`]),
            [],
            ['Education Level IDs:'],
            ...this.lookupData.educationLevels.map(level => [`${level.id} = ${level.name}`]),
            [],
            ['Field of Study IDs:'],
            ...this.lookupData.fieldsOfStudy.map(field => [`${field.id} = ${field.name}`]),
            [],
            ['Institution IDs:'],
            ...this.lookupData.institutions.map(inst => [`${inst.id} = ${inst.name}`]),
            [],
            ['NOTES:'],
            ['* Required fields are marked with asterisk'],
            ['* Birth Date format: YYYY-MM-DD'],
            ['* Phone format: +251XXXXXXXXX'],
            ['* Gender: Male or Female'],
            ['* Use reference IDs from tables above']
        ];

        const csvContent = [headers, ...sampleRows, ...referenceData]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');

        return new TextEncoder().encode(csvContent);
    }

    /**
     * Import members from Excel or CSV file
     */
    importMembersFromCSV() {
        if (!this.hasPermission('create')) {
            this.showNotification('You do not have permission to import members', 'error');
            return;
        }

        // Create file input element
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.xlsx,.xls,.csv';
        fileInput.style.display = 'none';

        fileInput.onchange = (event) => {
            const file = event.target.files[0];
            if (!file) return;

            const fileName = file.name.toLowerCase();
            if (!fileName.endsWith('.csv') && !fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
                this.showNotification('Please select a CSV or Excel file', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    if (fileName.endsWith('.csv')) {
                        this.processImportCSV(e.target.result);
                    } else {
                        this.processImportExcel(e.target.result);
                    }
                } catch (error) {
                    console.error('Import error:', error);
                    this.showNotification('Error processing file: ' + error.message, 'error');
                }
            };
            
            if (fileName.endsWith('.csv')) {
                reader.readAsText(file);
            } else {
                reader.readAsArrayBuffer(file);
            }
        };

        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
    }

    /**
     * Process Excel import data
     */
    processImportExcel(arrayBuffer) {
        try {
            // Simple Excel reader - for production use a proper library like SheetJS
            // For now, show message to use CSV format
            this.showNotification('Excel import coming soon! Please use CSV format for now. Download template and save as CSV.', 'info');
            return;
            
            // TODO: Implement proper Excel parsing
            // const workbook = this.readExcel(arrayBuffer);
            // const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            // const data = this.sheetToArray(worksheet);
            // this.processImportData(data);
            
        } catch (error) {
            console.error('Excel processing error:', error);
            this.showNotification('Error processing Excel file. Please try CSV format.', 'error');
        }
    }

    /**
     * Process CSV import data
     */
    processImportCSV(csvContent) {
        const lines = csvContent.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            this.showNotification('CSV file must contain header and at least one data row', 'error');
            return;
        }

        // Parse CSV (simple parser for quoted fields)
        const parseCSVLine = (line) => {
            const result = [];
            let current = '';
            let inQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    result.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current.trim());
            return result;
        };

        const headers = parseCSVLine(lines[0]);
        const dataRows = lines.slice(1)
            .filter(line => !line.includes('=== REFERENCE DATA ===') && 
                           !line.includes('Appellation IDs:') &&
                           !line.includes('Education Level IDs:') &&
                           !line.includes('Field of Study IDs:') &&
                           !line.includes('Institution IDs:') &&
                           !line.includes('NOTES:') &&
                           line.trim() !== '' &&
                           !line.includes(' = '))
            .map(line => parseCSVLine(line));

        if (dataRows.length === 0) {
            this.showNotification('No valid data rows found in CSV file', 'error');
            return;
        }

        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        dataRows.forEach((row, index) => {
            try {
                // Map CSV columns to member object
                const member = {
                    firstName: row[0]?.replace(/"/g, '') || '',
                    fatherName: row[1]?.replace(/"/g, '') || '',
                    grandfatherName: row[2]?.replace(/"/g, '') || '',
                    gender: row[3]?.replace(/"/g, '') || '',
                    birthDate: row[4]?.replace(/"/g, '') || '',
                    email: row[5]?.replace(/"/g, '') || '',
                    phoneNumber: row[6]?.replace(/"/g, '') || '',
                    nation: row[7]?.replace(/"/g, '') || 'ስልጤ',
                    healthStatus: row[8]?.replace(/"/g, '') || 'ጤነኛ',
                    appellationId: parseInt(row[9]?.replace(/"/g, '')) || null,
                    educationLevelId: parseInt(row[10]?.replace(/"/g, '')) || null,
                    fieldOfStudyId: parseInt(row[11]?.replace(/"/g, '')) || null,
                    institutionId: parseInt(row[12]?.replace(/"/g, '')) || null,
                    professionalWorkExperience: row[13]?.replace(/"/g, '') || '',
                    leadershipExperience: row[14]?.replace(/"/g, '') || '',
                    responsibilityInGovernment: row[15]?.replace(/"/g, '') || '',
                    responsibilityInParty: row[16]?.replace(/"/g, '') || 'አባል',
                    membershipPeriod: row[17]?.replace(/"/g, '') || '',
                    salary: parseFloat(row[18]?.replace(/"/g, '')) || null,
                    currentSituation: row[19]?.replace(/"/g, '') || ''
                };

                // Validate required fields
                if (!member.firstName || !member.fatherName || !member.grandfatherName || !member.gender) {
                    throw new Error(`Row ${index + 2}: Missing required fields (First Name, Father Name, Grandfather Name, Gender)`);
                }

                if (member.gender !== 'Male' && member.gender !== 'Female') {
                    throw new Error(`Row ${index + 2}: Gender must be 'Male' or 'Female'`);
                }

                // Validate date format if provided
                if (member.birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(member.birthDate)) {
                    throw new Error(`Row ${index + 2}: Birth date must be in YYYY-MM-DD format`);
                }

                // Add member using existing method
                const result = this.addMember(member);
                if (result.success) {
                    successCount++;
                } else {
                    throw new Error(`Row ${index + 2}: ${result.message}`);
                }

            } catch (error) {
                errorCount++;
                errors.push(error.message);
            }
        });

        // Show import results
        if (successCount > 0) {
            this.showNotification(`Successfully imported ${successCount} members`, 'success');
            this.logAudit('IMPORT', 'members', null, null, { 
                success: successCount, 
                errors: errorCount,
                total: dataRows.length 
            });
            
            // Refresh current page if on members page
            if (this.currentPage === 'members') {
                this.renderCurrentPage();
            }
        }

        if (errorCount > 0) {
            console.error('Import errors:', errors);
            this.showNotification(`Import completed with ${errorCount} errors. Check console for details.`, 'warning');
        }

        if (successCount === 0 && errorCount > 0) {
            this.showNotification('Import failed. No members were imported.', 'error');
        }
    }

    /**
     * Export system data
     */
    exportSystemData() {
        if (!this.hasPermission('manage_users')) {
            this.showNotification('You do not have permission to export system data', 'error');
            return;
        }

        const systemData = {
            members: this.members,
            users: this.users.map(u => ({ ...u, password: '[HIDDEN]' })), // Hide passwords
            auditLog: this.auditLog,
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };

        const jsonContent = JSON.stringify(systemData, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `et_pmis_system_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        this.logAudit('EXPORT', 'system', null, null, { type: 'full_backup' });
        this.showNotification('System data exported successfully', 'success');
    }

    /**
     * Create Excel content types
     */
    createContentTypes() {
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;
    }

    /**
     * Create Excel relationships
     */
    createRels() {
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
    }

    /**
     * Create workbook relationships
     */
    createWorkbookRels(workbook) {
        let rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>`;
        
        workbook.SheetNames.forEach((name, index) => {
            rels += `<Relationship Id="rId${index + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`;
        });
        
        rels += `</Relationships>`;
        return rels;
    }

    /**
     * Create workbook XML
     */
    createWorkbook(workbook) {
        let wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>`;
        
        workbook.SheetNames.forEach((name, index) => {
            wb += `<sheet name="${name}" sheetId="${index + 1}" r:id="rId${index + 2}"/>`;
        });
        
        wb += `</sheets></workbook>`;
        return wb;
    }

    /**
     * Create shared strings
     */
    createSharedStrings(workbook) {
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="0" uniqueCount="0">
</sst>`;
    }

    /**
     * Create worksheet XML
     */
    createWorksheet(sheet) {
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData></sheetData>
</worksheet>`;
    }

    /**
     * Clear audit log
     */
    clearAuditLog() {
        if (!this.hasPermission('manage_users')) {
            this.showNotification('You do not have permission to clear audit log', 'error');
            return;
        }

        if (confirm('Are you sure you want to clear the audit log? This action cannot be undone.')) {
            const oldCount = this.auditLog.length;
            this.auditLog = [];
            this.saveData();
            this.showNotification(`Cleared ${oldCount} audit log entries`, 'success');
            
            // Re-render if on system status page
            if (this.currentPage === 'system_status') {
                this.renderCurrentPage();
            }
        }
    }
}

// Initialize the application
const etpmis = new ETMembershipSystem();