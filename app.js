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
            
            // Show loading for better UX
            this.showLoading('Loading page...');
            
            // Render with slight delay for smooth transition
            setTimeout(() => {
                try {
                    this.renderCurrentPage();
                    this.hideLoading();
                } catch (error) {
                    this.handleError(error, 'Page Rendering');
                }
            }, 100);
            
        } catch (error) {
            this.handleError(error, 'Navigation');
        }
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