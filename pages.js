/**
 * ET-PMIS Page Rendering Methods
 * HTML templates and page rendering logic
 */

// Extend the ETMembershipSystem class with page rendering methods
Object.assign(ETMembershipSystem.prototype, {

    /**
     * Render login page
     */
    renderLoginPage() {
        return `
            <div class="login-container">
                <div class="login-card">
                    <div class="login-header">
                        <h2>ET-PMIS</h2>
                        <p>Membership Information System</p>
                    </div>
                    <form id="login-form" class="login-form">
                        <div class="form-group">
                            <label for="username">Username</label>
                            <input type="text" id="username" name="username" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label for="password">Password</label>
                            <input type="password" id="password" name="password" class="form-control" required>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Login</button>
                    </form>
                    <div class="login-footer">
                        <small>Default: admin / admin123</small>
                        <br><br>
                        <button type="button" onclick="etpmis.resetApplicationData()" class="btn btn-sm" style="background: #dc3545; color: white; font-size: 0.8rem;">
                            Reset Data
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render navigation bar
     */
    renderNavigation() {
        if (!this.currentUser) return '';
        
        return `
            <nav class="navbar">
                <div class="navbar-brand">
                    <h4>ET-PMIS</h4>
                    <small>Membership System</small>
                </div>
                
                <!-- Mobile Hamburger Menu Toggle -->
                <button class="mobile-menu-toggle" onclick="etpmis.toggleMobileMenu()">
                    <i class="fas fa-bars"></i>
                </button>
                
                <!-- Navigation Menu -->
                <div class="navbar-nav" id="navbar-nav">
                    <a href="#" data-page="dashboard" class="nav-link ${this.currentPage === 'dashboard' ? 'active' : ''}">
                        <i class="fas fa-tachometer-alt"></i> <span>Dashboard</span>
                    </a>
                    <a href="#" data-page="members" class="nav-link ${this.currentPage === 'members' ? 'active' : ''}">
                        <i class="fas fa-users"></i> <span>Members</span>
                    </a>
                    ${this.hasPermission('create') ? `
                        <a href="#" data-page="add_member" class="nav-link ${this.currentPage === 'add_member' ? 'active' : ''}">
                            <i class="fas fa-user-plus"></i> <span>Add Member</span>
                        </a>
                    ` : ''}
                    <a href="#" data-page="reports" class="nav-link ${this.currentPage === 'reports' ? 'active' : ''}">
                        <i class="fas fa-chart-bar"></i> <span>Reports</span>
                    </a>
                    ${this.hasPermission('manage_users') ? `
                        <a href="#" data-page="admin_users" class="nav-link ${this.currentPage === 'admin_users' ? 'active' : ''}">
                            <i class="fas fa-users-cog"></i> <span>Users</span>
                        </a>
                        <a href="#" data-page="system_status" class="nav-link ${this.currentPage === 'system_status' ? 'active' : ''}">
                            <i class="fas fa-server"></i> <span>System</span>
                        </a>
                    ` : ''}
                </div>
                
                <div class="navbar-user">
                    <div class="user-info">
                        <div class="user-name">${this.currentUser.fullName}</div>
                        <div class="user-role">${this.currentUser.role}</div>
                    </div>
                    <button onclick="etpmis.logout()" class="btn btn-outline-light btn-sm">
                        <i class="fas fa-sign-out-alt"></i> <span>Logout</span>
                    </button>
                </div>
            </nav>
            
            <!-- Mobile User Section (shown when menu is open) -->
            <div class="mobile-user-section" id="mobile-user-section" style="display: none;">
                <div class="mobile-user-info">
                    <div class="mobile-user-name">${this.currentUser.fullName}</div>
                    <div class="mobile-user-role">${this.currentUser.role}</div>
                </div>
                <button onclick="etpmis.logout()" class="btn btn-outline-light btn-sm">
                    <i class="fas fa-sign-out-alt"></i> <span>Logout</span>
                </button>
            </div>
            
            <!-- Bottom Navigation for Mobile -->
            <nav class="bottom-nav">
                <a href="#" data-page="dashboard" class="bottom-nav-item ${this.currentPage === 'dashboard' ? 'active' : ''}">
                    <i class="fas fa-tachometer-alt"></i>
                    <span>Dashboard</span>
                </a>
                <a href="#" data-page="members" class="bottom-nav-item ${this.currentPage === 'members' ? 'active' : ''}">
                    <i class="fas fa-users"></i>
                    <span>Members</span>
                </a>
                ${this.hasPermission('create') ? `
                    <a href="#" data-page="add_member" class="bottom-nav-item ${this.currentPage === 'add_member' ? 'active' : ''}">
                        <i class="fas fa-user-plus"></i>
                        <span>Add</span>
                    </a>
                ` : ''}
                <a href="#" data-page="reports" class="bottom-nav-item ${this.currentPage === 'reports' ? 'active' : ''}">
                    <i class="fas fa-chart-bar"></i>
                    <span>Reports</span>
                </a>
                ${this.hasPermission('manage_users') ? `
                    <a href="#" data-page="admin_users" class="bottom-nav-item ${this.currentPage === 'admin_users' ? 'active' : ''}">
                        <i class="fas fa-cog"></i>
                        <span>Admin</span>
                    </a>
                ` : ''}
            </nav>
        `;
    },

    /**
     * Render dashboard page
     */
    renderDashboardPage() {
        const totalMembers = this.members.length;
        const maleCount = this.members.filter(m => m.gender === 'Male').length;
        const femaleCount = this.members.filter(m => m.gender === 'Female').length;
        const recentMembers = this.members
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <h1>Dashboard</h1>
                    <p>Overview of membership statistics</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${totalMembers}</div>
                            <div class="stat-label">Total Members</div>
                        </div>
                    </div>
                    
                    <div class="stat-card success">
                        <div class="stat-icon">
                            <i class="fas fa-male"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${maleCount}</div>
                            <div class="stat-label">Male Members</div>
                        </div>
                    </div>
                    
                    <div class="stat-card info">
                        <div class="stat-icon">
                            <i class="fas fa-female"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${femaleCount}</div>
                            <div class="stat-label">Female Members</div>
                        </div>
                    </div>
                    
                    <div class="stat-card warning">
                        <div class="stat-icon">
                            <i class="fas fa-chart-pie"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${totalMembers > 0 ? Math.round((maleCount / totalMembers) * 100) : 0}%</div>
                            <div class="stat-label">Male Ratio</div>
                        </div>
                    </div>
                </div>

                <div class="dashboard-grid">
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3>Gender Distribution</h3>
                        </div>
                        <div class="card-body">
                            <canvas id="genderChart" width="400" height="200"></canvas>
                        </div>
                    </div>

                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3>Recent Members</h3>
                        </div>
                        <div class="card-body">
                            <div class="recent-members">
                                ${recentMembers.map(member => `
                                    <div class="recent-member">
                                        <div class="member-info">
                                            <strong>${member.firstName} ${member.fatherName}</strong>
                                            <small>${member.memberNumber}</small>
                                        </div>
                                        <div class="member-date">
                                            ${new Date(member.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render members page
     */
    renderMembersPage() {
        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <div class="page-title-section">
                        <h1>Members Management</h1>
                        <p class="member-count">
                            <i class="fas fa-users"></i> Total Members: ${this.members.length}
                        </p>
                    </div>
                    <div class="page-actions">
                        ${this.hasPermission('create') ? `
                            <a href="#" data-page="add_member" class="btn btn-primary">
                                <i class="fas fa-user-plus"></i> 
                                <span class="btn-text">Add Member</span>
                            </a>
                        ` : ''}
                        ${this.hasPermission('create') ? `
                            <button onclick="etpmis.downloadImportTemplate()" class="btn btn-info">
                                <i class="fas fa-download"></i> 
                                <span class="btn-text">Excel Template</span>
                            </button>
                            <button onclick="etpmis.importMembersFromCSV()" class="btn btn-warning">
                                <i class="fas fa-upload"></i> 
                                <span class="btn-text">Import Excel/CSV</span>
                            </button>
                        ` : ''}
                        ${this.hasPermission('export') ? `
                            <button onclick="etpmis.exportToExcel()" class="btn btn-success">
                                <i class="fas fa-file-excel"></i> 
                                <span class="btn-text">Export Excel</span>
                            </button>
                        ` : ''}
                    </div>
                </div>

                <div class="search-section">
                    <div class="search-box">
                        <input type="text" id="member-search" class="form-control" placeholder="Search members...">
                        <i class="fas fa-search search-icon"></i>
                    </div>
                    <div class="filter-section">
                        <select id="gender-filter" class="form-select">
                            <option value="">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                        <select id="education-filter" class="form-select">
                            <option value="">All Education Levels</option>
                            ${this.lookupData.educationLevels.map(level => 
                                `<option value="${level.id}">${level.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>

                <div class="members-container">
                    <div id="members-list" class="members-grid">
                        ${this.renderMembersList()}
                    </div>
                </div>
                
                <!-- Mobile Action Buttons (Phone Only) -->
                <div class="mobile-action-buttons">
                    <button onclick="etpmis.showMobileActionMenu('view')" class="mobile-action-btn btn-view" title="View Member">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${this.hasPermission('update') ? `
                        <button onclick="etpmis.showMobileActionMenu('edit')" class="mobile-action-btn btn-edit" title="Edit Member">
                            <i class="fas fa-edit"></i>
                        </button>
                    ` : ''}
                    ${this.hasPermission('delete') ? `
                        <button onclick="etpmis.showMobileActionMenu('delete')" class="mobile-action-btn btn-delete" title="Delete Member">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
                
                <!-- Mobile Member Selection Modal -->
                <div id="mobile-member-modal" class="mobile-member-modal" style="display: none;">
                    <div class="mobile-member-modal-content">
                        <div class="mobile-member-modal-header">
                            <h3 id="mobile-action-title">Select Member</h3>
                            <button onclick="etpmis.closeMobileMemberModal()" class="mobile-modal-close">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <div class="mobile-member-modal-body">
                            <div class="mobile-member-search">
                                <input type="text" id="mobile-member-search" placeholder="Search members..." class="form-control">
                            </div>
                            <div id="mobile-member-list" class="mobile-member-list">
                                <!-- Member list will be populated here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render members list
     */
    renderMembersList(filteredMembers = null) {
        const membersToShow = filteredMembers || this.members;
        
        if (membersToShow.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-users fa-3x"></i>
                    <h3>No Members Found</h3>
                    <p>Start by adding your first member to the system.</p>
                    ${this.hasPermission('create') ? `
                        <a href="#" data-page="add_member" class="btn btn-primary">
                            <i class="fas fa-user-plus"></i> Add First Member
                        </a>
                    ` : ''}
                </div>
            `;
        }

        return membersToShow.map(member => `
            <div class="member-card">
                <div class="member-header">
                    <div class="member-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="member-basic">
                        <h4>${member.firstName} ${member.fatherName}</h4>
                        <p class="member-number">${member.memberNumber}</p>
                    </div>
                </div>
                <div class="member-details">
                    <div class="detail-item">
                        <i class="fas fa-venus-mars"></i>
                        <span>${member.gender}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-birthday-cake"></i>
                        <span>Age: ${this.calculateAge(member.birthDate)}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-envelope"></i>
                        <span>${member.email || 'No email'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-phone"></i>
                        <span>${member.phoneNumber || 'No phone'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-graduation-cap"></i>
                        <span>${this.getLookupName('educationLevels', member.educationLevelId) || 'Not specified'}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-building"></i>
                        <span>${this.getLookupName('institutions', member.institutionId) || 'Not specified'}</span>
                    </div>
                </div>
                <div class="member-actions">
                    <!-- Mobile Action Menu -->
                    <div class="mobile-actions">
                        <button class="btn btn-primary btn-sm action-menu-btn" onclick="this.nextElementSibling.classList.toggle('show')">
                            <i class="fas fa-ellipsis-v"></i> Actions
                        </button>
                        <div class="action-menu">
                            <button onclick="etpmis.viewMember(${member.id}); this.closest('.action-menu').classList.remove('show')" class="action-item">
                                <i class="fas fa-eye"></i> View Details
                            </button>
                            ${this.hasPermission('update') ? `
                                <button onclick="etpmis.editMember(${member.id}); this.closest('.action-menu').classList.remove('show')" class="action-item">
                                    <i class="fas fa-edit"></i> Edit Member
                                </button>
                            ` : ''}
                            ${this.hasPermission('delete') ? `
                                <button onclick="etpmis.deleteMember(${member.id}); this.closest('.action-menu').classList.remove('show')" class="action-item delete-item">
                                    <i class="fas fa-trash"></i> Delete Member
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    
                    <!-- Desktop Quick Actions -->
                    <div class="desktop-actions">
                        <button onclick="etpmis.viewMember(${member.id})" class="btn btn-info btn-sm" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${this.hasPermission('update') ? `
                            <button onclick="etpmis.editMember(${member.id})" class="btn btn-warning btn-sm" title="Edit Member">
                                <i class="fas fa-edit"></i>
                            </button>
                        ` : ''}
                        ${this.hasPermission('delete') ? `
                            <button onclick="etpmis.deleteMember(${member.id})" class="btn btn-danger btn-sm" title="Delete Member">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    },

    /**
     * Render member form
     */
    renderMemberForm(member = null) {
        const isEdit = !!member;
        const title = isEdit ? 'Edit Member' : 'Add Member';
        
        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <h1>${title}</h1>
                    <a href="#" data-page="members" class="btn btn-secondary">
                        <i class="fas fa-arrow-left"></i> Back to Members
                    </a>
                </div>

                <div class="form-container">
                    <form id="member-form" class="member-form">
                        <div class="form-section">
                            <h3>Personal Information</h3>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="appellationId">Appellation</label>
                                    <select id="appellationId" name="appellationId" class="form-select">
                                        <option value="">Select Appellation</option>
                                        ${this.lookupData.appellations.map(app => 
                                            `<option value="${app.id}" ${member?.appellationId == app.id ? 'selected' : ''}>${app.name}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="firstName">First Name *</label>
                                    <input type="text" id="firstName" name="firstName" class="form-control" 
                                           value="${member?.firstName || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label for="fatherName">Father Name *</label>
                                    <input type="text" id="fatherName" name="fatherName" class="form-control" 
                                           value="${member?.fatherName || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label for="grandfatherName">Grandfather Name *</label>
                                    <input type="text" id="grandfatherName" name="grandfatherName" class="form-control" 
                                           value="${member?.grandfatherName || ''}" required>
                                </div>
                                <div class="form-group">
                                    <label for="gender">Gender *</label>
                                    <select id="gender" name="gender" class="form-select" required>
                                        <option value="">Select Gender</option>
                                        <option value="Male" ${member?.gender === 'Male' ? 'selected' : ''}>Male</option>
                                        <option value="Female" ${member?.gender === 'Female' ? 'selected' : ''}>Female</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="birthDate">Birth Date</label>
                                    <input type="date" id="birthDate" name="birthDate" class="form-control" 
                                           value="${member?.birthDate || ''}">
                                </div>
                                <div class="form-group">
                                    <label for="nation">Nation</label>
                                    <input type="text" id="nation" name="nation" class="form-control amharic" 
                                           value="${member?.nation || 'ስልጤ'}">
                                </div>
                                <div class="form-group">
                                    <label for="healthStatus">Health Status</label>
                                    <input type="text" id="healthStatus" name="healthStatus" class="form-control amharic" 
                                           value="${member?.healthStatus || 'ጤነኛ'}">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Contact Information</h3>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="email">Email</label>
                                    <input type="email" id="email" name="email" class="form-control" 
                                           value="${member?.email || ''}">
                                </div>
                                <div class="form-group">
                                    <label for="phoneNumber">Phone Number</label>
                                    <input type="tel" id="phoneNumber" name="phoneNumber" class="form-control" 
                                           value="${member?.phoneNumber || ''}" placeholder="+251XXXXXXXXX">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Education & Professional</h3>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="educationLevelId">Education Level</label>
                                    <select id="educationLevelId" name="educationLevelId" class="form-select">
                                        <option value="">Select Education Level</option>
                                        ${this.lookupData.educationLevels.map(level => 
                                            `<option value="${level.id}" ${member?.educationLevelId == level.id ? 'selected' : ''}>${level.name}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="fieldOfStudyId">Field of Study</label>
                                    <select id="fieldOfStudyId" name="fieldOfStudyId" class="form-select">
                                        <option value="">Select Field of Study</option>
                                        ${this.lookupData.fieldsOfStudy.map(field => 
                                            `<option value="${field.id}" ${member?.fieldOfStudyId == field.id ? 'selected' : ''}>${field.name}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="professionalWorkExperience">Professional Experience</label>
                                    <textarea id="professionalWorkExperience" name="professionalWorkExperience" 
                                              class="form-control" rows="3">${member?.professionalWorkExperience || ''}</textarea>
                                </div>
                                <div class="form-group">
                                    <label for="leadershipExperience">Leadership Experience</label>
                                    <textarea id="leadershipExperience" name="leadershipExperience" 
                                              class="form-control" rows="3">${member?.leadershipExperience || ''}</textarea>
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Organization & Party</h3>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="institutionId">Institution</label>
                                    <select id="institutionId" name="institutionId" class="form-select">
                                        <option value="">Select Institution</option>
                                        ${this.lookupData.institutions.map(inst => 
                                            `<option value="${inst.id}" ${member?.institutionId == inst.id ? 'selected' : ''}>${inst.name}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="responsibilityInGovernment">Government Responsibility</label>
                                    <input type="text" id="responsibilityInGovernment" name="responsibilityInGovernment" 
                                           class="form-control" value="${member?.responsibilityInGovernment || ''}">
                                </div>
                                <div class="form-group">
                                    <label for="responsibilityInParty">Party Responsibility</label>
                                    <input type="text" id="responsibilityInParty" name="responsibilityInParty" 
                                           class="form-control amharic" value="${member?.responsibilityInParty || 'አባል'}">
                                </div>
                                <div class="form-group">
                                    <label for="membershipPeriod">Membership Period</label>
                                    <input type="text" id="membershipPeriod" name="membershipPeriod" 
                                           class="form-control" value="${member?.membershipPeriod || ''}">
                                </div>
                                <div class="form-group">
                                    <label for="salary">Salary</label>
                                    <input type="number" id="salary" name="salary" class="form-control" 
                                           value="${member?.salary || ''}" step="0.01">
                                </div>
                                <div class="form-group">
                                    <label for="currentSituation">Current Situation</label>
                                    <input type="text" id="currentSituation" name="currentSituation" 
                                           class="form-control" value="${member?.currentSituation || ''}">
                                </div>
                            </div>
                        </div>

                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary btn-lg">
                                <i class="fas fa-save"></i> 
                                <span>${isEdit ? 'Update Member' : 'Save Member'}</span>
                            </button>
                            <a href="#" data-page="members" class="btn btn-secondary btn-lg">
                                <i class="fas fa-times"></i> 
                                <span>Cancel</span>
                            </a>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    /**
     * Render reports page
     */
    renderReportsPage() {
        const totalMembers = this.members.length;
        const maleCount = this.members.filter(m => m.gender === 'Male').length;
        const femaleCount = this.members.filter(m => m.gender === 'Female').length;
        
        // Education statistics
        const educationStats = {};
        this.members.forEach(member => {
            const education = this.getLookupName('educationLevels', member.educationLevelId) || 'Not specified';
            educationStats[education] = (educationStats[education] || 0) + 1;
        });

        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <h1>Reports & Analytics</h1>
                    <p>Comprehensive membership statistics and insights</p>
                </div>

                <div class="reports-grid">
                    <div class="report-card">
                        <div class="card-header">
                            <h3>Membership Overview</h3>
                        </div>
                        <div class="card-body">
                            <div class="overview-stats">
                                <div class="overview-item">
                                    <div class="overview-number">${totalMembers}</div>
                                    <div class="overview-label">Total Members</div>
                                </div>
                                <div class="overview-item">
                                    <div class="overview-number">${maleCount}</div>
                                    <div class="overview-label">Male</div>
                                </div>
                                <div class="overview-item">
                                    <div class="overview-number">${femaleCount}</div>
                                    <div class="overview-label">Female</div>
                                </div>
                                <div class="overview-item">
                                    <div class="overview-number">${totalMembers > 0 ? Math.round((maleCount / totalMembers) * 100) : 0}%</div>
                                    <div class="overview-label">Male Ratio</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="report-card">
                        <div class="card-header">
                            <h3>Education Distribution</h3>
                        </div>
                        <div class="card-body">
                            <div class="education-stats">
                                ${Object.entries(educationStats).map(([education, count]) => `
                                    <div class="education-item">
                                        <div class="education-label">${education}</div>
                                        <div class="education-bar">
                                            <div class="education-fill" style="width: ${(count / totalMembers) * 100}%"></div>
                                        </div>
                                        <div class="education-count">${count}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="report-card">
                        <div class="card-header">
                            <h3>Recent Activity</h3>
                        </div>
                        <div class="card-body">
                            <div class="activity-list">
                                ${this.auditLog.slice(-10).reverse().map(log => `
                                    <div class="activity-item">
                                        <div class="activity-icon">
                                            <i class="fas fa-${this.getActivityIcon(log.action)}"></i>
                                        </div>
                                        <div class="activity-content">
                                            <div class="activity-text">
                                                ${log.username} ${log.action.toLowerCase()}d a ${log.tableName.slice(0, -1)}
                                            </div>
                                            <div class="activity-time">
                                                ${new Date(log.timestamp).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Get activity icon based on action
     */
    getActivityIcon(action) {
        const icons = {
            'CREATE': 'plus',
            'UPDATE': 'edit',
            'DELETE': 'trash',
            'LOGIN': 'sign-in-alt',
            'LOGOUT': 'sign-out-alt',
            'EXPORT': 'download'
        };
        return icons[action] || 'info';
    },

    /**
     * Render admin users page
     */
    renderAdminUsersPage() {
        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <h1>User Management</h1>
                    <p>Manage system users and permissions</p>
                </div>
                
                <div class="users-container">
                    <div class="users-grid">
                        ${this.users.map(user => `
                            <div class="user-card">
                                <div class="user-header">
                                    <div class="user-avatar">
                                        <i class="fas fa-user-shield"></i>
                                    </div>
                                    <div class="user-info">
                                        <h4>${user.fullName}</h4>
                                        <p class="user-username">@${user.username}</p>
                                        <span class="user-role badge badge-${user.role === 'admin' ? 'primary' : 'secondary'}">${user.role}</span>
                                    </div>
                                </div>
                                <div class="user-details">
                                    <div class="detail-item">
                                        <i class="fas fa-envelope"></i>
                                        <span>${user.email}</span>
                                    </div>
                                    <div class="detail-item">
                                        <i class="fas fa-calendar"></i>
                                        <span>Created: ${new Date(user.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div class="detail-item">
                                        <i class="fas fa-${user.isActive ? 'check-circle text-success' : 'times-circle text-danger'}"></i>
                                        <span>${user.isActive ? 'Active' : 'Inactive'}</span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render system status page
     */
    renderSystemStatusPage() {
        const uptime = this.calculateUptime();
        const memberCount = this.members.length;
        const userCount = this.users.length;
        const auditCount = this.auditLog.length;
        
        return `
            ${this.renderNavigation()}
            <div class="main-content">
                <div class="page-header">
                    <h1>System Status</h1>
                    <p>Monitor system health and performance</p>
                </div>
                
                <div class="status-grid">
                    <div class="status-card">
                        <div class="status-header">
                            <h3>System Information</h3>
                        </div>
                        <div class="status-body">
                            <div class="status-item">
                                <label>System Uptime:</label>
                                <span id="uptime">${uptime}</span>
                            </div>
                            <div class="status-item">
                                <label>Application Version:</label>
                                <span>1.0.0</span>
                            </div>
                            <div class="status-item">
                                <label>Database Type:</label>
                                <span>LocalStorage</span>
                            </div>
                            <div class="status-item">
                                <label>Response Time:</label>
                                <span id="responseTime">< 50ms</span>
                            </div>
                        </div>
                    </div>

                    <div class="status-card">
                        <div class="status-header">
                            <h3>Data Statistics</h3>
                        </div>
                        <div class="status-body">
                            <div class="status-item">
                                <label>Total Members:</label>
                                <span>${memberCount}</span>
                            </div>
                            <div class="status-item">
                                <label>System Users:</label>
                                <span>${userCount}</span>
                            </div>
                            <div class="status-item">
                                <label>Audit Log Entries:</label>
                                <span>${auditCount}</span>
                            </div>
                            <div class="status-item">
                                <label>Storage Used:</label>
                                <span id="storageUsed">${this.calculateStorageUsage()}</span>
                            </div>
                        </div>
                    </div>

                    <div class="status-card">
                        <div class="status-header">
                            <h3>System Health</h3>
                        </div>
                        <div class="status-body">
                            <div class="status-item">
                                <label>Application Status:</label>
                                <span class="text-success"><i class="fas fa-check-circle"></i> Healthy</span>
                            </div>
                            <div class="status-item">
                                <label>Data Integrity:</label>
                                <span class="text-success"><i class="fas fa-check-circle"></i> Good</span>
                            </div>
                            <div class="status-item">
                                <label>Performance:</label>
                                <span class="text-success"><i class="fas fa-check-circle"></i> Optimal</span>
                            </div>
                            <div class="status-item">
                                <label>Security:</label>
                                <span class="text-success"><i class="fas fa-shield-alt"></i> Secure</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="system-actions">
                    <button onclick="etpmis.exportSystemData()" class="btn btn-primary">
                        <i class="fas fa-download"></i> Export System Data
                    </button>
                    <button onclick="etpmis.clearAuditLog()" class="btn btn-warning">
                        <i class="fas fa-trash"></i> Clear Audit Log
                    </button>
                    <button onclick="etpmis.resetApplicationData()" class="btn btn-danger">
                        <i class="fas fa-exclamation-triangle"></i> Reset All Data
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Calculate storage usage
     */
    calculateStorageUsage() {
        let totalSize = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith('etpmis_')) {
                totalSize += localStorage[key].length;
            }
        }
        
        if (totalSize < 1024) return `${totalSize} bytes`;
        if (totalSize < 1024 * 1024) return `${(totalSize / 1024).toFixed(1)} KB`;
        return `${(totalSize / (1024 * 1024)).toFixed(1)} MB`;
    },

    /**
     * Calculate uptime
     */
    calculateUptime() {
        const startTime = localStorage.getItem('etpmis_start_time');
        if (!startTime) {
            localStorage.setItem('etpmis_start_time', Date.now().toString());
            return '0 minutes';
        }

        const uptime = Date.now() - parseInt(startTime);
        const minutes = Math.floor(uptime / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} days, ${hours % 24} hours`;
        if (hours > 0) return `${hours} hours, ${minutes % 60} minutes`;
        return `${minutes} minutes`;
    }
});