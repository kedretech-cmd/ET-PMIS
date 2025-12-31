/**
 * ET-PMIS Interactive Functionality
 * Member management, search, filtering, and UI interactions
 */

// Extend the ETMembershipSystem class with interactive methods
Object.assign(ETMembershipSystem.prototype, {

    /**
     * Initialize dashboard functionality
     */
    initializeDashboard() {
        this.renderGenderChart();
        this.startDashboardUpdates();
        this.setupResponsiveDashboard();
        this.setupNavigationHandlers();
    },

    /**
     * Setup responsive dashboard
     */
    setupResponsiveDashboard() {
        // Handle window resize for responsive charts
        window.addEventListener('resize', () => {
            clearTimeout(this.resizeTimeout);
            this.resizeTimeout = setTimeout(() => {
                this.renderGenderChart();
            }, 250);
        });
        
        // Add touch-friendly interactions for mobile
        if ('ontouchstart' in window) {
            document.querySelectorAll('.stat-card').forEach(card => {
                card.addEventListener('touchstart', function() {
                    this.style.transform = 'translateY(-2px) scale(0.98)';
                });
                
                card.addEventListener('touchend', function() {
                    this.style.transform = '';
                });
            });
        }
    },

    /**
     * Render gender distribution chart (simple bar chart)
     */
    renderGenderChart() {
        const canvas = document.getElementById('genderChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const maleCount = this.members.filter(m => m.gender === 'Male').length;
        const femaleCount = this.members.filter(m => m.gender === 'Female').length;
        const total = maleCount + femaleCount;

        if (total === 0) {
            ctx.fillStyle = '#ccc';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
            return;
        }

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Chart dimensions
        const chartWidth = canvas.width - 100;
        const chartHeight = canvas.height - 80;
        const barHeight = 40;
        const startX = 50;
        const startY = 40;

        // Male bar
        const maleWidth = (maleCount / total) * chartWidth;
        ctx.fillStyle = '#667eea';
        ctx.fillRect(startX, startY, maleWidth, barHeight);
        
        // Male label
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Male: ${maleCount} (${Math.round((maleCount / total) * 100)}%)`, startX, startY - 5);

        // Female bar
        const femaleWidth = (femaleCount / total) * chartWidth;
        ctx.fillStyle = '#f093fb';
        ctx.fillRect(startX, startY + 60, femaleWidth, barHeight);
        
        // Female label
        ctx.fillText(`Female: ${femaleCount} (${Math.round((femaleCount / total) * 100)}%)`, startX, startY + 55);
    },

    /**
     * Start dashboard auto-updates
     */
    startDashboardUpdates() {
        // Update dashboard every 30 seconds
        setInterval(() => {
            if (this.currentPage === 'dashboard') {
                this.renderGenderChart();
            }
        }, 30000);
    },

    /**
     * Initialize members page functionality
     */
    initializeMembersPage() {
        this.setupMemberSearch();
        this.setupMemberFilters();
        this.setupMemberActions();
        this.setupNavigationHandlers();
    },

    /**
     * Setup navigation event handlers
     */
    setupNavigationHandlers() {
        // Handle navigation link clicks with better event handling
        document.addEventListener('click', (e) => {
            // Handle hamburger menu navigation links
            if (e.target.matches('.nav-link') || e.target.closest('.nav-link')) {
                e.preventDefault();
                e.stopPropagation();
                
                const navLink = e.target.matches('.nav-link') ? e.target : e.target.closest('.nav-link');
                const page = navLink.getAttribute('data-page');
                
                console.log('Navigation clicked:', page); // Debug log
                
                if (page && page !== this.currentPage) {
                    // Add visual feedback
                    navLink.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                    
                    // Add haptic feedback
                    if ('vibrate' in navigator) {
                        navigator.vibrate(50);
                    }
                    
                    // Close mobile menu and navigate
                    setTimeout(() => {
                        this.closeMobileMenu();
                        this.navigateTo(page);
                        navLink.style.backgroundColor = '';
                    }, 150);
                }
                return false;
            }

            // Handle mobile action buttons with enhanced functionality
            if (e.target.matches('.mobile-action-btn') || e.target.closest('.mobile-action-btn')) {
                e.preventDefault();
                e.stopPropagation();
                
                const actionBtn = e.target.matches('.mobile-action-btn') ? e.target : e.target.closest('.mobile-action-btn');
                
                // Add visual feedback with enhanced animation
                actionBtn.style.transform = 'scale(0.9) translateY(-2px)';
                actionBtn.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.4)';
                
                // Add haptic feedback
                if ('vibrate' in navigator) {
                    navigator.vibrate(50);
                }
                
                // Reset visual feedback and execute action
                setTimeout(() => {
                    actionBtn.style.transform = '';
                    actionBtn.style.boxShadow = '';
                    
                    // Execute the button's onclick function if it exists
                    if (actionBtn.onclick) {
                        actionBtn.onclick();
                    }
                }, 150);
                
                return false;
            }

            // Close mobile member modal when clicking outside
            if (e.target.matches('.mobile-member-modal')) {
                this.closeMobileMemberModal();
            }
        }, true); // Use capture phase for better event handling

        // Handle touch events specifically for navigation and action buttons
        document.addEventListener('touchstart', (e) => {
            if (e.target.matches('.nav-link') || e.target.closest('.nav-link')) {
                const navLink = e.target.matches('.nav-link') ? e.target : e.target.closest('.nav-link');
                navLink.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                navLink.style.transform = 'translateX(8px) scale(0.98)';
            }
            
            if (e.target.matches('.mobile-action-btn') || e.target.closest('.mobile-action-btn')) {
                const actionBtn = e.target.matches('.mobile-action-btn') ? e.target : e.target.closest('.mobile-action-btn');
                actionBtn.style.transform = 'scale(0.9)';
                actionBtn.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.3)';
            }
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            if (e.target.matches('.nav-link') || e.target.closest('.nav-link')) {
                const navLink = e.target.matches('.nav-link') ? e.target : e.target.closest('.nav-link');
                setTimeout(() => {
                    navLink.style.backgroundColor = '';
                    navLink.style.transform = '';
                }, 200);
            }
            
            if (e.target.matches('.mobile-action-btn') || e.target.closest('.mobile-action-btn')) {
                const actionBtn = e.target.matches('.mobile-action-btn') ? e.target : e.target.closest('.mobile-action-btn');
                setTimeout(() => {
                    actionBtn.style.transform = '';
                    actionBtn.style.boxShadow = '';
                }, 200);
            }
        }, { passive: true });
    },

    /**
     * Setup member search functionality
     */
    setupMemberSearch() {
        const searchInput = document.getElementById('member-search');
        if (!searchInput) return;

        let searchTimeout;
        
        // Enhanced search with mobile optimizations
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.filterMembers();
            }, 300);
        });
        
        // Add search suggestions for mobile
        searchInput.addEventListener('focus', () => {
            if (window.innerWidth <= 768) {
                searchInput.placeholder = 'Search by name, number, email...';
            }
        });
        
        searchInput.addEventListener('blur', () => {
            searchInput.placeholder = 'Search members...';
        });
        
        // Add clear search button for mobile
        const searchBox = searchInput.parentElement;
        if (!searchBox.querySelector('.search-clear')) {
            const clearBtn = document.createElement('button');
            clearBtn.className = 'search-clear';
            clearBtn.innerHTML = '<i class="fas fa-times"></i>';
            clearBtn.style.cssText = `
                position: absolute;
                right: 16px;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: var(--dark-color);
                opacity: 0.5;
                cursor: pointer;
                padding: 5px;
                display: none;
            `;
            
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearBtn.style.display = 'none';
                this.filterMembers();
                searchInput.focus();
            });
            
            searchInput.addEventListener('input', () => {
                clearBtn.style.display = searchInput.value ? 'block' : 'none';
            });
            
            searchBox.appendChild(clearBtn);
        }
    },

    /**
     * Setup member filters
     */
    setupMemberFilters() {
        const genderFilter = document.getElementById('gender-filter');
        const educationFilter = document.getElementById('education-filter');

        if (genderFilter) {
            genderFilter.addEventListener('change', () => this.filterMembers());
        }

        if (educationFilter) {
            educationFilter.addEventListener('change', () => this.filterMembers());
        }
    },

    /**
     * Setup member action handlers
     */
    setupMemberActions() {
        // Add event delegation for dynamically created buttons
        document.addEventListener('click', (e) => {
            // Handle navigation clicks from hamburger menu
            if (e.target.matches('.nav-link') || e.target.closest('.nav-link')) {
                e.preventDefault();
                const navLink = e.target.matches('.nav-link') ? e.target : e.target.closest('.nav-link');
                const page = navLink.getAttribute('data-page');
                
                if (page && page !== this.currentPage) {
                    // Add haptic feedback
                    if ('vibrate' in navigator) {
                        navigator.vibrate(50);
                    }
                    
                    // Close mobile menu first
                    this.closeMobileMenu();
                    
                    // Navigate to page
                    this.navigateTo(page);
                }
                return;
            }
            
            // Handle member actions
            if (e.target.matches('[onclick*="viewMember"]') || e.target.closest('[onclick*="viewMember"]')) {
                e.preventDefault();
                const button = e.target.matches('[onclick*="viewMember"]') ? e.target : e.target.closest('[onclick*="viewMember"]');
                const memberId = parseInt(button.getAttribute('onclick').match(/\d+/)[0]);
                this.viewMember(memberId);
            } else if (e.target.matches('[onclick*="editMember"]') || e.target.closest('[onclick*="editMember"]')) {
                e.preventDefault();
                const button = e.target.matches('[onclick*="editMember"]') ? e.target : e.target.closest('[onclick*="editMember"]');
                const memberId = parseInt(button.getAttribute('onclick').match(/\d+/)[0]);
                this.editMember(memberId);
            } else if (e.target.matches('[onclick*="deleteMember"]') || e.target.closest('[onclick*="deleteMember"]')) {
                e.preventDefault();
                const button = e.target.matches('[onclick*="deleteMember"]') ? e.target : e.target.closest('[onclick*="deleteMember"]');
                const memberId = parseInt(button.getAttribute('onclick').match(/\d+/)[0]);
                this.deleteMember(memberId);
            }
            
            // Close action menus when clicking outside
            if (!e.target.matches('.action-menu-btn') && !e.target.closest('.action-menu')) {
                document.querySelectorAll('.action-menu.show').forEach(menu => {
                    menu.classList.remove('show');
                });
            }
            
            // Close mobile navigation when clicking outside
            if (!e.target.matches('.mobile-menu-toggle') && 
                !e.target.closest('.navbar-nav') && 
                !e.target.closest('.mobile-user-section')) {
                this.closeMobileMenu();
            }
        });

        // Enhanced touch events for better mobile experience
        document.addEventListener('touchstart', (e) => {
            // Add touch feedback for buttons and navigation items
            if (e.target.matches('.btn') || e.target.closest('.btn') || 
                e.target.matches('.bottom-nav-item') || e.target.closest('.bottom-nav-item') ||
                e.target.matches('.mobile-menu-toggle') || e.target.closest('.mobile-menu-toggle') ||
                e.target.matches('.nav-link') || e.target.closest('.nav-link') ||
                e.target.matches('.action-menu-btn') || e.target.closest('.action-menu-btn') ||
                e.target.matches('.action-item') || e.target.closest('.action-item')) {
                
                const element = e.target.matches('.btn, .bottom-nav-item, .mobile-menu-toggle, .nav-link, .action-menu-btn, .action-item') ? 
                    e.target : e.target.closest('.btn, .bottom-nav-item, .mobile-menu-toggle, .nav-link, .action-menu-btn, .action-item');
                
                // Enhanced touch feedback
                element.style.transform = 'scale(0.95)';
                element.style.opacity = '0.8';
                element.style.transition = 'all 0.1s ease';
                
                // Special handling for mobile action buttons
                if (element.matches('.mobile-action-btn')) {
                    element.style.transform = 'scale(0.9) translateY(-2px)';
                    element.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.4)';
                }
            }
        });

        document.addEventListener('touchend', (e) => {
            // Remove touch feedback
            if (e.target.matches('.btn') || e.target.closest('.btn') || 
                e.target.matches('.bottom-nav-item') || e.target.closest('.bottom-nav-item') ||
                e.target.matches('.mobile-menu-toggle') || e.target.closest('.mobile-menu-toggle') ||
                e.target.matches('.nav-link') || e.target.closest('.nav-link') ||
                e.target.matches('.action-menu-btn') || e.target.closest('.action-menu-btn') ||
                e.target.matches('.action-item') || e.target.closest('.action-item')) {
                
                const element = e.target.matches('.btn, .bottom-nav-item, .mobile-menu-toggle, .nav-link, .action-menu-btn, .action-item') ? 
                    e.target : e.target.closest('.btn, .bottom-nav-item, .mobile-menu-toggle, .nav-link, .action-menu-btn, .action-item');
                
                setTimeout(() => {
                    element.style.transform = '';
                    element.style.opacity = '';
                    element.style.boxShadow = '';
                    element.style.transition = '';
                }, 150);
            }
        });

        // Handle bottom navigation clicks
        document.addEventListener('click', (e) => {
            if (e.target.matches('.bottom-nav-item') || e.target.closest('.bottom-nav-item')) {
                e.preventDefault();
                const navItem = e.target.matches('.bottom-nav-item') ? e.target : e.target.closest('.bottom-nav-item');
                const page = navItem.getAttribute('data-page');
                
                // Add haptic feedback on mobile devices
                if ('vibrate' in navigator) {
                    navigator.vibrate(50); // Short vibration
                }
                
                if (page && page !== this.currentPage) {
                    this.navigateTo(page);
                }
            }
        });
    },

    /**
     * Filter members based on search and filters
     */
    filterMembers() {
        const searchTerm = document.getElementById('member-search')?.value.toLowerCase() || '';
        const genderFilter = document.getElementById('gender-filter')?.value || '';
        const educationFilter = document.getElementById('education-filter')?.value || '';

        let filteredMembers = this.members.filter(member => {
            // Enhanced search - search in more fields
            const searchMatch = !searchTerm || 
                member.firstName.toLowerCase().includes(searchTerm) ||
                member.fatherName.toLowerCase().includes(searchTerm) ||
                member.grandfatherName.toLowerCase().includes(searchTerm) ||
                member.memberNumber.toLowerCase().includes(searchTerm) ||
                (member.email && member.email.toLowerCase().includes(searchTerm)) ||
                (member.phoneNumber && member.phoneNumber.includes(searchTerm)) ||
                (member.responsibilityInParty && member.responsibilityInParty.toLowerCase().includes(searchTerm));

            // Gender filter
            const genderMatch = !genderFilter || member.gender === genderFilter;

            // Education filter
            const educationMatch = !educationFilter || member.educationLevelId == educationFilter;

            return searchMatch && genderMatch && educationMatch;
        });

        // Update the members list with loading state
        const membersList = document.getElementById('members-list');
        if (membersList) {
            // Show loading state for better UX
            membersList.style.opacity = '0.6';
            
            setTimeout(() => {
                membersList.innerHTML = this.renderMembersList(filteredMembers);
                membersList.style.opacity = '1';
                
                // Show filter results count
                this.showFilterResults(filteredMembers.length, this.members.length);
            }, 100);
        }
    },

    /**
     * Show filter results count
     */
    showFilterResults(filteredCount, totalCount) {
        let resultInfo = document.getElementById('filter-results');
        
        if (!resultInfo) {
            resultInfo = document.createElement('div');
            resultInfo.id = 'filter-results';
            resultInfo.style.cssText = `
                padding: 10px 0;
                color: var(--primary-color);
                font-weight: 500;
                font-size: 0.9rem;
                text-align: center;
            `;
            
            const membersContainer = document.querySelector('.members-container');
            if (membersContainer) {
                membersContainer.insertBefore(resultInfo, membersContainer.firstChild);
            }
        }
        
        if (filteredCount === totalCount) {
            resultInfo.textContent = `Showing all ${totalCount} members`;
        } else {
            resultInfo.textContent = `Showing ${filteredCount} of ${totalCount} members`;
        }
        
        // Hide if no filters applied
        const hasFilters = document.getElementById('member-search')?.value ||
                          document.getElementById('gender-filter')?.value ||
                          document.getElementById('education-filter')?.value;
        
        resultInfo.style.display = hasFilters ? 'block' : 'none';
    },

    /**
     * View member details
     */
    viewMember(id) {
        const member = this.members.find(m => m.id === id);
        if (!member) return;

        const modal = this.createModal('Member Details', this.renderMemberDetails(member));
        document.body.appendChild(modal);
        modal.style.display = 'flex';
    },

    /**
     * Render member details for modal
     */
    renderMemberDetails(member) {
        return `
            <div class="member-details-modal">
                <div class="member-header-modal">
                    <div class="member-avatar-large">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="member-info-large">
                        <h2>${member.firstName} ${member.fatherName} ${member.grandfatherName}</h2>
                        <p class="member-number-large">${member.memberNumber}</p>
                    </div>
                </div>
                
                <div class="member-sections">
                    <div class="member-section">
                        <h3>Personal Information</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Appellation:</label>
                                <span>${this.getLookupName('appellations', member.appellationId) || 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Gender:</label>
                                <span>${member.gender}</span>
                            </div>
                            <div class="info-item">
                                <label>Age:</label>
                                <span>${this.calculateAge(member.birthDate)} years</span>
                            </div>
                            <div class="info-item">
                                <label>Birth Date:</label>
                                <span>${member.birthDate ? new Date(member.birthDate).toLocaleDateString() : 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Nation:</label>
                                <span class="amharic">${member.nation || 'ስልጤ'}</span>
                            </div>
                            <div class="info-item">
                                <label>Health Status:</label>
                                <span class="amharic">${member.healthStatus || 'ጤነኛ'}</span>
                            </div>
                        </div>
                    </div>

                    <div class="member-section">
                        <h3>Contact Information</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Email:</label>
                                <span>${member.email || 'Not provided'}</span>
                            </div>
                            <div class="info-item">
                                <label>Phone:</label>
                                <span>${member.phoneNumber || 'Not provided'}</span>
                            </div>
                        </div>
                    </div>

                    <div class="member-section">
                        <h3>Education & Professional</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Education Level:</label>
                                <span>${this.getLookupName('educationLevels', member.educationLevelId) || 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Field of Study:</label>
                                <span>${this.getLookupName('fieldsOfStudy', member.fieldOfStudyId) || 'Not specified'}</span>
                            </div>
                            <div class="info-item full-width">
                                <label>Professional Experience:</label>
                                <span>${member.professionalWorkExperience || 'Not provided'}</span>
                            </div>
                            <div class="info-item full-width">
                                <label>Leadership Experience:</label>
                                <span>${member.leadershipExperience || 'Not provided'}</span>
                            </div>
                        </div>
                    </div>

                    <div class="member-section">
                        <h3>Organization & Party</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Institution:</label>
                                <span>${this.getLookupName('institutions', member.institutionId) || 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Government Responsibility:</label>
                                <span>${member.responsibilityInGovernment || 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Party Responsibility:</label>
                                <span class="amharic">${member.responsibilityInParty || 'አባል'}</span>
                            </div>
                            <div class="info-item">
                                <label>Membership Period:</label>
                                <span>${member.membershipPeriod || 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Salary:</label>
                                <span>${member.salary ? `${parseFloat(member.salary).toLocaleString()} ETB` : 'Not specified'}</span>
                            </div>
                            <div class="info-item">
                                <label>Current Situation:</label>
                                <span>${member.currentSituation || 'Not specified'}</span>
                            </div>
                        </div>
                    </div>

                    <div class="member-section">
                        <h3>System Information</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Created:</label>
                                <span>${new Date(member.createdAt).toLocaleString()}</span>
                            </div>
                            <div class="info-item">
                                <label>Last Updated:</label>
                                <span>${new Date(member.updatedAt).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Edit member
     */
    editMember(id) {
        this.selectedMember = this.members.find(m => m.id === id);
        if (this.selectedMember) {
            this.navigateTo('edit_member');
        }
    },

    /**
     * Initialize member form
     */
    initializeMemberForm(member = null) {
        this.setupFormValidation();
        this.setupAutoSave();
        this.setupNavigationHandlers();
        
        // Pre-fill form if editing
        if (member) {
            this.selectedMember = member;
        }
        
        // Add mobile-friendly form enhancements
        this.enhanceMobileForm();
    },

    /**
     * Enhance mobile form experience
     */
    enhanceMobileForm() {
        // Auto-focus first field on desktop, but not on mobile to prevent keyboard popup
        const firstInput = document.querySelector('#member-form input[required]');
        if (firstInput && window.innerWidth > 768) {
            setTimeout(() => firstInput.focus(), 100);
        }
        
        // Add input type optimizations for mobile
        const phoneInput = document.getElementById('phoneNumber');
        if (phoneInput) {
            phoneInput.setAttribute('inputmode', 'tel');
            phoneInput.setAttribute('pattern', '[+][0-9]{12}');
        }
        
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.setAttribute('inputmode', 'email');
        }
        
        // Add date picker optimization
        const birthDateInput = document.getElementById('birthDate');
        if (birthDateInput) {
            birthDateInput.setAttribute('max', new Date().toISOString().split('T')[0]);
        }
        
        // Add salary input optimization
        const salaryInput = document.getElementById('salary');
        if (salaryInput) {
            salaryInput.setAttribute('inputmode', 'decimal');
        }
    },

    /**
     * Setup form validation
     */
    setupFormValidation() {
        const form = document.getElementById('member-form');
        if (!form) return;

        // Real-time validation
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateField(field);
            });
        });

        // Email validation
        const emailField = document.getElementById('email');
        if (emailField) {
            emailField.addEventListener('blur', () => {
                this.validateEmail(emailField);
            });
        }

        // Phone validation
        const phoneField = document.getElementById('phoneNumber');
        if (phoneField) {
            phoneField.addEventListener('blur', () => {
                this.validatePhone(phoneField);
            });
        }
    },

    /**
     * Validate individual field
     */
    validateField(field) {
        const value = field.value.trim();
        const isValid = value.length > 0;
        
        this.setFieldValidation(field, isValid, isValid ? '' : 'This field is required');
        return isValid;
    },

    /**
     * Validate email field
     */
    validateEmail(field) {
        const email = field.value.trim();
        if (!email) return true; // Email is optional
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValid = emailRegex.test(email);
        
        this.setFieldValidation(field, isValid, isValid ? '' : 'Please enter a valid email address');
        return isValid;
    },

    /**
     * Validate phone field
     */
    validatePhone(field) {
        const phone = field.value.trim();
        if (!phone) return true; // Phone is optional
        
        const phoneRegex = /^\+251[0-9]{9}$/;
        const isValid = phoneRegex.test(phone);
        
        this.setFieldValidation(field, isValid, isValid ? '' : 'Please enter a valid Ethiopian phone number (+251XXXXXXXXX)');
        return isValid;
    },

    /**
     * Set field validation state
     */
    setFieldValidation(field, isValid, message) {
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;

        // Remove existing validation classes and messages
        field.classList.remove('is-valid', 'is-invalid');
        const existingFeedback = formGroup.querySelector('.invalid-feedback, .valid-feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }

        // Add validation state
        if (isValid) {
            field.classList.add('is-valid');
        } else {
            field.classList.add('is-invalid');
            const feedback = document.createElement('div');
            feedback.className = 'invalid-feedback';
            feedback.textContent = message;
            formGroup.appendChild(feedback);
        }
    },

    /**
     * Setup auto-save functionality
     */
    setupAutoSave() {
        const form = document.getElementById('member-form');
        if (!form) return;

        let autoSaveTimeout;
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('change', () => {
                clearTimeout(autoSaveTimeout);
                autoSaveTimeout = setTimeout(() => {
                    this.autoSaveForm();
                }, 2000);
            });
        });
    },

    /**
     * Auto-save form data
     */
    autoSaveForm() {
        const form = document.getElementById('member-form');
        if (!form) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Save to localStorage as draft
        localStorage.setItem('etpmis_member_draft', JSON.stringify(data));
        
        // Show auto-save indicator
        this.showNotification('Draft saved automatically', 'info');
    },

    /**
     * Initialize reports page
     */
    initializeReports() {
        this.renderReportsCharts();
    },

    /**
     * Render reports charts
     */
    renderReportsCharts() {
        // This would render more detailed charts for reports
        // For now, we'll use the same simple approach as dashboard
        setTimeout(() => {
            this.renderEducationChart();
        }, 100);
    },

    /**
     * Render education distribution chart
     */
    renderEducationChart() {
        // Simple text-based chart for education distribution
        const educationStats = {};
        this.members.forEach(member => {
            const education = this.getLookupName('educationLevels', member.educationLevelId) || 'Not specified';
            educationStats[education] = (educationStats[education] || 0) + 1;
        });

        // Update the education bars with animation
        Object.entries(educationStats).forEach(([education, count]) => {
            const bar = document.querySelector(`[data-education="${education}"] .education-fill`);
            if (bar) {
                const percentage = (count / this.members.length) * 100;
                setTimeout(() => {
                    bar.style.width = `${percentage}%`;
                }, 100);
            }
        });
    },

    /**
     * Initialize system status page
     */
    initializeSystemStatus() {
        this.updateSystemMetrics();
        this.startSystemMonitoring();
    },

    /**
     * Update system metrics
     */
    updateSystemMetrics() {
        // Simulate system metrics
        const metrics = {
            uptime: this.calculateUptime(),
            responseTime: Math.floor(Math.random() * 100) + 50,
            memoryUsage: Math.floor(Math.random() * 30) + 40,
            cpuUsage: Math.floor(Math.random() * 20) + 10,
            diskUsage: Math.floor(Math.random() * 40) + 30
        };

        // Update UI elements if they exist
        Object.entries(metrics).forEach(([key, value]) => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = typeof value === 'string' ? value : `${value}${key.includes('Usage') ? '%' : 'ms'}`;
            }
        });
    },

    /**
     * Calculate system uptime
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
    },

    /**
     * Start system monitoring
     */
    startSystemMonitoring() {
        // Update system metrics every 30 seconds
        setInterval(() => {
            if (this.currentPage === 'system_status') {
                this.updateSystemMetrics();
            }
        }, 30000);
    },

    /**
     * Create modal dialog
     */
    createModal(title, content, actions = null) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${actions ? `<div class="modal-footer">${actions}</div>` : ''}
            </div>
        `;

        // Close modal when clicking overlay
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        return modal;
    },

    /**
     * Create sample data for demonstration
     */
    createSampleData() {
        if (this.members.length > 0) return; // Don't create if data already exists

        const sampleMembers = [
            {
                id: 1,
                memberNumber: 'ETP-2024-0001',
                appellationId: 1,
                firstName: 'Abebe',
                fatherName: 'Kebede',
                grandfatherName: 'Tadesse',
                gender: 'Male',
                birthDate: '1985-03-15',
                nation: 'ስልጤ',
                healthStatus: 'ጤነኛ',
                email: 'abebe.kebede@email.com',
                phoneNumber: '+251911123456',
                educationLevelId: 4,
                fieldOfStudyId: 1,
                institutionId: 1,
                responsibilityInParty: 'አባል',
                professionalWorkExperience: 'Software Engineer with 5 years experience',
                leadershipExperience: 'Team lead for development projects',
                responsibilityInGovernment: 'IT Specialist',
                membershipPeriod: '2020-Present',
                salary: 15000,
                currentSituation: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 1,
                updatedBy: 1
            },
            {
                id: 2,
                memberNumber: 'ETP-2024-0002',
                appellationId: 7,
                firstName: 'Almaz',
                fatherName: 'Haile',
                grandfatherName: 'Gebre',
                gender: 'Female',
                birthDate: '1990-07-22',
                nation: 'ስልጤ',
                healthStatus: 'ጤነኛ',
                email: 'almaz.haile@email.com',
                phoneNumber: '+251922234567',
                educationLevelId: 5,
                fieldOfStudyId: 2,
                institutionId: 2,
                responsibilityInParty: 'አባል',
                professionalWorkExperience: 'Medical Doctor specializing in pediatrics',
                leadershipExperience: 'Head of pediatric department',
                responsibilityInGovernment: 'Health Officer',
                membershipPeriod: '2019-Present',
                salary: 18000,
                currentSituation: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 1,
                updatedBy: 1
            },
            {
                id: 3,
                memberNumber: 'ETP-2024-0003',
                appellationId: 3,
                firstName: 'Dawit',
                fatherName: 'Tesfaye',
                grandfatherName: 'Wolde',
                gender: 'Male',
                birthDate: '1978-11-08',
                nation: 'ስልጤ',
                healthStatus: 'ጤነኛ',
                email: 'dawit.tesfaye@email.com',
                phoneNumber: '+251933345678',
                educationLevelId: 6,
                fieldOfStudyId: 3,
                institutionId: 3,
                responsibilityInParty: 'አባል',
                professionalWorkExperience: 'Legal advisor with 15 years experience',
                leadershipExperience: 'Senior partner at law firm',
                responsibilityInGovernment: 'Legal Counsel',
                membershipPeriod: '2015-Present',
                salary: 25000,
                currentSituation: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 1,
                updatedBy: 1
            },
            {
                id: 4,
                memberNumber: 'ETP-2024-0004',
                appellationId: 2,
                firstName: 'Hanan',
                fatherName: 'Mohammed',
                grandfatherName: 'Ali',
                gender: 'Female',
                birthDate: '1992-05-18',
                nation: 'ስልጤ',
                healthStatus: 'ጤነኛ',
                email: 'hanan.mohammed@email.com',
                phoneNumber: '+251944456789',
                educationLevelId: 4,
                fieldOfStudyId: 4,
                institutionId: 4,
                responsibilityInParty: 'አባል',
                professionalWorkExperience: 'Business analyst and consultant',
                leadershipExperience: 'Project manager for multiple initiatives',
                responsibilityInGovernment: 'Economic Advisor',
                membershipPeriod: '2021-Present',
                salary: 12000,
                currentSituation: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 1,
                updatedBy: 1
            },
            {
                id: 5,
                memberNumber: 'ETP-2024-0005',
                appellationId: 5,
                firstName: 'Tekle',
                fatherName: 'Girma',
                grandfatherName: 'Bekele',
                gender: 'Male',
                birthDate: '1980-12-03',
                nation: 'ስልጤ',
                healthStatus: 'ጤነኛ',
                email: 'tekle.girma@email.com',
                phoneNumber: '+251955567890',
                educationLevelId: 5,
                fieldOfStudyId: 1,
                institutionId: 5,
                responsibilityInParty: 'አባል',
                professionalWorkExperience: 'Civil Engineer with infrastructure projects',
                leadershipExperience: 'Construction project supervisor',
                responsibilityInGovernment: 'Infrastructure Development Officer',
                membershipPeriod: '2018-Present',
                salary: 20000,
                currentSituation: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 1,
                updatedBy: 1
            }
        ];

        this.members = sampleMembers;
        this.saveData();
        this.showNotification('Sample data created successfully! 5 members added.', 'success');
    }
});