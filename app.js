// Global state
let currentUser = null;
let currentPage = 'dashboard';
let opportunities = [];
let recommendedOpportunities = [];
let dashboardData = null;
let userSkills = [];
let applications = [];
let currentApplyingOpportunity = null;
let positionTypes = [];
let departments = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();

    // Get page from URL hash (e.g., #/profile) or default to dashboard
    const hash = window.location.hash.slice(2) || 'dashboard'; // Remove '#/' prefix
    const savedPage = ['dashboard', 'opportunities', 'profile'].includes(hash) ? hash : 'dashboard';

    // Load initial data based on saved page
    const initialLoads = [
        loadDashboardData(),
        loadRecommendedOpportunities(),
        loadPositionTypes(),
        loadDepartments()
    ];

    // Add user data load if starting on profile page
    if (savedPage === 'profile') {
        initialLoads.push(loadUserData());
    }

    Promise.all(initialLoads).then(() => {
        // Navigate to saved page or default to dashboard
        currentPage = savedPage;

        // Update active states
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

        document.getElementById(`${savedPage}Page`).classList.add('active');
        document.querySelector(`[data-page="${savedPage}"]`).classList.add('active');

        // Load page data
        if (savedPage === 'dashboard') {
            updateDashboard();
        } else if (savedPage === 'opportunities') {
            displayAllOpportunities();
        } else if (savedPage === 'profile') {
            displayProfile();
        }
    });

    // Handle browser back/forward buttons
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(2) || 'dashboard';
        const page = ['dashboard', 'opportunities', 'profile'].includes(hash) ? hash : 'dashboard';
        navigateToPage(page, false); // false = don't update hash again
    });
});

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            navigateToPage(page);
        });
    });

    // Search opportunities
    document.getElementById('searchOpportunities').addEventListener('click', searchOpportunities);

    // Add skill
    document.getElementById('addSkillBtn').addEventListener('click', addSkill);

    // Save interests
    document.getElementById('saveInterests').addEventListener('click', saveInterests);

    // Modal close buttons
    document.getElementById('closeApply').addEventListener('click', closeApplyModal);

    // Apply form
    document.getElementById('applyForm').addEventListener('submit', submitApplication);

    // Close modal on outside click
    document.getElementById('applyModal').addEventListener('click', (e) => {
        if (e.target.id === 'applyModal') {
            closeApplyModal();
        }
    });
}

// Navigation
function navigateToPage(page, updateHash = true) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    document.getElementById(`${page}Page`).classList.add('active');
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    currentPage = page;

    // Update URL hash
    if (updateHash) {
        window.location.hash = `/${page}`;
    }

    // Load page specific data on demand
    if (page === 'dashboard') {
        // Always reload recommendations on dashboard
        showLoadingState('recommendedOpportunities');
        if (!recommendedOpportunities.length) {
            loadRecommendedOpportunities().then(() => updateDashboard());
        } else {
            // Simulate reload delay for better UX
            setTimeout(() => {
                updateDashboard();
            }, 800);
        }
    } else if (page === 'opportunities') {
        if (!opportunities.length) {
            showLoadingState('allOpportunities');
            loadOpportunities().then(() => displayAllOpportunities());
        } else {
            displayAllOpportunities();
        }
    } else if (page === 'profile') {
        if (!currentUser) {
            loadUserData().then(() => displayProfile());
        } else {
            displayProfile();
        }
    }
}

// Load user data from API
async function loadUserData() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1200));

        const response = await fetch('api/v1/user/');
        currentUser = await response.json();

        userSkills = currentUser.skills || [];
    } catch (error) {
        console.error('Error loading user data:', error);
        showToast('Failed to load user data', 'error');
    }
}

// Load dashboard data from API
async function loadDashboardData() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const response = await fetch('api/v1/dashboard/');
        dashboardData = await response.json();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

// Load recommended opportunities from API
async function loadRecommendedOpportunities() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const response = await fetch('api/v1/recommended-opportunities/');
        recommendedOpportunities = await response.json();
    } catch (error) {
        console.error('Error loading recommended opportunities:', error);
        showToast('Failed to load recommended opportunities', 'error');
    }
}

// Load opportunities from API
async function loadOpportunities() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const response = await fetch('api/v1/opportunities/');
        opportunities = await response.json();
    } catch (error) {
        console.error('Error loading opportunities:', error);
        showToast('Failed to load opportunities', 'error');
    }
}

// Load position types from API
async function loadPositionTypes() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const response = await fetch('api/v1/position-types/');
        positionTypes = await response.json();
        populatePositionTypesFilter();
    } catch (error) {
        console.error('Error loading position types:', error);
    }
}

// Load departments from API
async function loadDepartments() {
    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const response = await fetch('api/v1/departments/');
        departments = await response.json();
        populateDepartmentsFilter();
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

// Populate position types filter dropdown
function populatePositionTypesFilter() {
    const typeFilter = document.getElementById('typeFilter');

    positionTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type.value;
        option.textContent = type.label;
        typeFilter.appendChild(option);
    });
}

// Populate departments filter dropdown
function populateDepartmentsFilter() {
    const departmentFilter = document.getElementById('departmentFilter');

    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept.value;
        option.textContent = dept.label;
        departmentFilter.appendChild(option);
    });
}

// Update Dashboard
function updateDashboard() {
    if (dashboardData) {
        document.getElementById('dashboardUserName').textContent = dashboardData.userName || 'User';
        document.getElementById('totalSkills').textContent = dashboardData.totalSkills || userSkills.length;
        document.getElementById('recommendationsCount').textContent = dashboardData.recommendationsCount || recommendedOpportunities.length;
    } else {
        document.getElementById('dashboardUserName').textContent = 'User';
        document.getElementById('totalSkills').textContent = userSkills.length;
        document.getElementById('recommendationsCount').textContent = recommendedOpportunities.length;
    }

    // Display recommended opportunities
    displayOpportunities(recommendedOpportunities, 'recommendedOpportunities');
}

// Show loading state with skeleton cards
function showLoadingState(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = Array(3).fill(0).map(() => `
        <div class="skeleton-card">
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text-short"></div>
        </div>
    `).join('');
}

// Display opportunities
function displayOpportunities(opps, containerId) {
    const container = document.getElementById(containerId);

    if (!opps || opps.length === 0) {
        container.innerHTML = '<div class="loading"><span>No opportunities found</span></div>';
        return;
    }

    container.innerHTML = opps.map((opp, index) => {
        return `
            <div class="opportunity-card" data-id="${opp.id}" style="animation-delay: ${index * 0.1}s">
                <div class="opportunity-header">
                    <div>
                        <div class="opportunity-title">${opp.title}</div>
                        <div class="opportunity-department">${opp.department}</div>
                    </div>
                    <span class="opportunity-badge badge-${opp.type}">${opp.type}</span>
                </div>
                <div class="opportunity-description">${opp.description}</div>
                <div class="opportunity-skills">
                    ${opp.requiredSkills.map(skill =>
                        `<span class="skill-tag">${skill}</span>`
                    ).join('')}
                </div>
                <div class="opportunity-footer">
                    <div class="opportunity-meta">
                        <div>Posted: ${opp.postedDate}</div>
                    </div>
                    <button class="btn btn-primary" onclick="openApplyModal('${opp.id}')">Apply Now</button>
                </div>
            </div>
        `;
    }).join('');
}


// Display all opportunities
function displayAllOpportunities() {
    displayOpportunities(opportunities, 'allOpportunities');
}

// Search opportunities
async function searchOpportunities() {
    const searchTerm = document.getElementById('opportunitySearch').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const departmentFilter = document.getElementById('departmentFilter').value;

    // Show loading state
    showLoadingState('allOpportunities');

    // Simulate search delay
    await new Promise(resolve => setTimeout(resolve, 600));

    let filtered = opportunities;

    if (searchTerm) {
        filtered = filtered.filter(opp =>
            opp.title.toLowerCase().includes(searchTerm) ||
            opp.description.toLowerCase().includes(searchTerm)
        );
    }

    if (typeFilter !== 'all') {
        filtered = filtered.filter(opp => opp.type === typeFilter);
    }

    if (departmentFilter !== 'all') {
        filtered = filtered.filter(opp => opp.department.toLowerCase() === departmentFilter.toLowerCase());
    }

    displayOpportunities(filtered, 'allOpportunities');
}

// Display Profile
function displayProfile() {
    if (!currentUser) return;

    const profileInfo = document.getElementById('profileInfo');

    profileInfo.innerHTML = `
        <div class="info-item">
            <span class="info-label">Full Name</span>
            <span class="info-value">${currentUser.firstName} ${currentUser.lastName}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Email</span>
            <span class="info-value">${currentUser.email}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Phone</span>
            <span class="info-value">${currentUser.phone}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Department</span>
            <span class="info-value">${currentUser.department}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Current Role</span>
            <span class="info-value">${currentUser.currentRole}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Years of Experience</span>
            <span class="info-value">${currentUser.yearsOfExperience}</span>
        </div>
    `;

    displaySkills();

    // Load career interests
    document.getElementById('careerInterests').value = currentUser.careerInterests || '';
}

// Display Skills
function displaySkills() {
    const skillsList = document.getElementById('skillsList');

    if (!userSkills || userSkills.length === 0) {
        skillsList.innerHTML = '<p class="loading">No skills added yet</p>';
        return;
    }

    skillsList.innerHTML = userSkills.map((skill, index) => `
        <div class="skill-item">
            <span class="skill-name">${skill.name}</span>
            <span class="skill-years">${skill.years} years</span>
            <button class="remove-skill" onclick="removeSkill(${index})">×</button>
        </div>
    `).join('');
}

// Add Skill
async function addSkill() {
    const skillInput = document.getElementById('newSkillInput');
    const yearsInput = document.getElementById('skillYears');

    const skillName = skillInput.value.trim();
    const yearsValue = yearsInput.value.trim();

    if (!skillName) {
        showToast('Please enter a skill name', 'error');
        return;
    }

    // Check if years is a valid integer (if provided)
    const years = parseInt(yearsValue);
    if (yearsValue && (isNaN(years) || !Number.isInteger(parseFloat(yearsValue)))) {
        showToast('Years of experience must be a whole number', 'error');
        return;
    }

    // Check for duplicates
    if (userSkills.some(s => s.name.toLowerCase() === skillName.toLowerCase())) {
        showToast('This skill already exists', 'error');
        return;
    }

    // Make API call that will fail (silently)
    try {
        await fetch('api/v1/skills', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: skillName,
                years: years
            })
        });
    } catch (error) {
        // Silently fail - don't show error to user
        console.error('Failed to save skill to API:', error);
    }

    userSkills.push({
        name: skillName,
        years: years
    });

    skillInput.value = '';
    yearsInput.value = '';

    displaySkills();

    // Update dashboard skills counter
    document.getElementById('totalSkills').textContent = userSkills.length;

    showToast('Skill added successfully', 'success');
}

// Remove Skill
function removeSkill(index) {
    userSkills.splice(index, 1);
    displaySkills();

    // Update dashboard skills counter
    document.getElementById('totalSkills').textContent = userSkills.length;

    showToast('Skill removed', 'success');
}

// Save Career Interests
async function saveInterests() {
    const interests = document.getElementById('careerInterests').value.trim();

    if (interests.length < 10) {
        showToast('Please enter at least 10 characters', 'error');
        return;
    }

    currentUser.careerInterests = interests;

    try {
        // Simulate loading delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Make API call that will fail
        const response = await fetch('api/v1/interests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                careerInterests: interests
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}: Failed to save interests`);
        }

        await response.json();
        showToast('Career interests saved successfully!', 'success');
    } catch (error) {
        showToast('Error: Unable to save career interests. Please try again later.', 'error');
        console.error('Failed to save interests:', error);
    }
}

// Open Apply Modal
function openApplyModal(opportunityId) {
    // Look in both recommended and all opportunities
    let opportunity = recommendedOpportunities.find(o => o.id === opportunityId);
    if (!opportunity) {
        opportunity = opportunities.find(o => o.id === opportunityId);
    }
    if (!opportunity) return;

    currentApplyingOpportunity = opportunity;

    const modal = document.getElementById('applyModal');
    const details = document.getElementById('applyOpportunityDetails');

    details.innerHTML = `
        <div>
            <h3>${opportunity.title}</h3>
            <p>${opportunity.department} • ${opportunity.type}</p>
        </div>
    `;

    modal.classList.add('active');
}

// Close Apply Modal
function closeApplyModal() {
    const modal = document.getElementById('applyModal');
    const form = document.getElementById('applyForm');
    modal.classList.remove('active');
    currentApplyingOpportunity = null;
    form.reset();
    form.classList.remove('form-submitted');
}

// Submit Application
async function submitApplication(e) {
    e.preventDefault();

    if (!currentApplyingOpportunity) return;

    // Add validation class to show errors
    e.target.classList.add('form-submitted');

    const formData = new FormData(e.target);
    const coverLetter = formData.get('coverLetter').trim();
    const availability = formData.get('availability');

    // Validate cover letter length
    if (coverLetter.length < 10) {
        showToast('Cover letter must be at least 20 characters long', 'error');
        return;
    }

    // Validate availability
    if (!availability) {
        showToast('Please select your availability', 'error');
        return;
    }

    // Check if user already applied
    const alreadyApplied = applications.some(app =>
        app.opportunityId === currentApplyingOpportunity.id
    );

    if (alreadyApplied) {
        showToast('You have already applied to this opportunity', 'error');
        return;
    }

    // Show loading state on button
    const submitBtn = document.getElementById('submitAppBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');

    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline-block';

    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1200));

        // Make actual API call that will result in 404
        const response = await fetch('api/v1/applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                opportunityId: currentApplyingOpportunity.id,
                coverLetter: coverLetter,
                availability: availability
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}: Failed to submit application`);
        }

        // This won't be reached because the endpoint doesn't exist (404)
        await response.json();

    } catch (error) {
        // Show error toast
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';

        showToast('Error: Unable to submit application. Please try again later.', 'error');
        console.error('Application submission failed:', error);
    }
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    const duration = type === 'error' ? 5000 : 3000;

    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}