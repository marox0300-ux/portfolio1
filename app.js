/**
 * Edvent - Educational Platform
 * Main JavaScript File
 */

// ========================================
// Configuration
// ========================================
const API_BASE = 'api'; // Change this to your API URL when hosting
const USE_API = true; // Set to false to use localStorage only

// ========================================
// Toast Notification System
// ========================================
function createToastContainer() {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    return container;
}

function showToast(type, title, message) {
    const container = createToastContainer();
    
    const icons = {
        warning: 'fa-exclamation-triangle',
        error: 'fa-times-circle',
        success: 'fa-check-circle',
        info: 'fa-info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${icons[type] || icons.info}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// ========================================
// Theme Toggle
// ========================================
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = themeToggleBtn?.querySelector('i');

if (themeToggleBtn) {
    // Load saved theme
    const savedTheme = localStorage.getItem('edvent_theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        themeIcon?.classList.replace('fa-sun', 'fa-moon');
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        
        if (document.body.classList.contains('light-mode')) {
            themeIcon?.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('edvent_theme', 'light');
        } else {
            themeIcon?.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('edvent_theme', 'dark');
        }
    });
}

// ========================================
// Scroll Animation
// ========================================
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.scroll-animate').forEach((element) => {
    observer.observe(element);
});

// ========================================
// Modal Functions
// ========================================
const modal = document.getElementById('authModal');
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');
const profileSection = document.getElementById('profile-section');

function openModal(type) {
    modal?.classList.add('show');
    switchForm(type);
}

function closeModal() {
    modal?.classList.remove('show');
    clearErrors();
    clearInputs();
}

function switchForm(type) {
    loginSection.style.display = 'none';
    registerSection.style.display = 'none';
    profileSection.style.display = 'none';
    clearErrors();

    if (type === 'login') {
        loginSection.style.display = 'block';
    } else if (type === 'register') {
        registerSection.style.display = 'block';
    } else if (type === 'profile') {
        profileSection.style.display = 'block';
        loadProfileData();
    }
}

function clearErrors() {
    document.querySelectorAll('.error-msg, .success-msg').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
}

function clearInputs() {
    document.querySelectorAll('#authModal input').forEach(input => {
        input.value = '';
    });
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

function showSuccess(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target === modal) closeModal();
};

// ========================================
// API Helper Function (GET requests with URL parameters)
// ========================================
async function apiCall(endpoint) {
    try {
        const response = await fetch(`${API_BASE}/${endpoint}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: 'خطأ في الاتصال بالخادم' };
    }
}

// ========================================
// Registration
// ========================================
async function register() {
    const name = document.getElementById('regName').value.trim();
    const username = document.getElementById('regUsername').value.trim().toLowerCase();
    const contact = document.getElementById('regContact').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    const btn = document.getElementById('registerBtn');

    clearErrors();

    // Validation
    if (!name || !username || !contact || !password || !passwordConfirm) {
        showError('regError', 'يرجى ملء جميع الحقول!');
        return;
    }

    // Username validation (English only)
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showError('regError', 'اسم المستخدم يجب أن يكون بالإنجليزية فقط (أحرف، أرقام، _)');
        return;
    }

    if (username.length < 3) {
        showError('regError', 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
        return;
    }

    if (password.length < 6) {
        showError('regError', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }

    if (password !== passwordConfirm) {
        showError('regError', 'كلمتا المرور غير متطابقتين!');
        return;
    }

    // Show loading
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> جاري التسجيل...';

    if (USE_API) {
        try {
            // Build GET URL with parameters
            const params = `register.php?a=${encodeURIComponent(name)}&user=${encodeURIComponent(username)}&log=${encodeURIComponent(contact)}&pass=${encodeURIComponent(password)}`;
            const result = await apiCall(params);
            
            if (result.success) {
                // Save to localStorage for local state
                const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
                users[username] = { name, username, contact, password, verified: false, banned: false, createdAt: new Date().toISOString() };
                localStorage.setItem('edvent_users', JSON.stringify(users));
                
                showSuccess('regSuccess', 'تم إنشاء الحساب بنجاح!');
                showToast('success', 'مرحبا بك!', 'تم إنشاء حسابك بنجاح. جاري تسجيل الدخول...');
                
                setTimeout(() => {
                    loginUser(users[username]);
                }, 1500);
            } else {
                showError('regError', result.message || 'حدث خطأ أثناء التسجيل');
            }
        } catch (error) {
            // Fallback to localStorage
            registerLocal(name, username, contact, password);
        }
    } else {
        registerLocal(name, username, contact, password);
    }

    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">إنشاء الحساب</span>';
}

function registerLocal(name, username, contact, password) {
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    
    // Check if username exists
    if (users[username]) {
        showError('regError', 'اسم المستخدم موجود بالفعل!');
        return;
    }

    // Check if contact exists
    for (const u in users) {
        if (users[u].contact === contact) {
            showError('regError', 'البريد أو رقم الهاتف مستخدم بالفعل!');
            return;
        }
    }

    // Create user
    const user = {
        name,
        username,
        contact,
        password,
        verified: false,
        banned: false,
        createdAt: new Date().toISOString()
    };

    users[username] = user;
    localStorage.setItem('edvent_users', JSON.stringify(users));

    showSuccess('regSuccess', 'تم إنشاء الحساب بنجاح!');
    showToast('success', 'مرحباً بك!', 'تم إنشاء حسابك بنجاح. جاري تسجيل الدخول...');
    setTimeout(() => {
        loginUser(user);
    }, 1500);
}

// ========================================
// Login
// ========================================
async function login() {
    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');

    clearErrors();

    if (!identifier || !password) {
        showError('loginError', 'يرجى ملء جميع الحقول!');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> جاري الدخول...';

    if (USE_API) {
        try {
            // Build GET URL with parameters
            const params = `login.php?log=${encodeURIComponent(identifier)}&pass=${encodeURIComponent(password)}`;
            const result = await apiCall(params);
            
            if (result.success) {
                // Update localStorage
                const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
                if (result.user) {
                    users[result.user.username] = { ...result.user, password };
                    localStorage.setItem('edvent_users', JSON.stringify(users));
                    loginUser(result.user);
                }
            } else {
                // Try localStorage as fallback
                loginLocal(identifier, password);
            }
        } catch (error) {
            // Fallback to localStorage
            loginLocal(identifier, password);
        }
    } else {
        loginLocal(identifier, password);
    }

    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">دخول</span>';
}

function loginLocal(identifier, password) {
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    let foundUser = null;

    // Search by username or contact
    for (const username in users) {
        const user = users[username];
        if ((username === identifier.toLowerCase() || user.contact === identifier) && user.password === password) {
            foundUser = user;
            break;
        }
    }

    if (foundUser) {
        if (foundUser.banned) {
            showError('loginError', 'تم حظر حسابك من المنصة!');
            return;
        }
        loginUser(foundUser);
    } else {
        showError('loginError', 'البيانات غير صحيحة أو الحساب غير موجود');
    }
}

function loginUser(user) {
    localStorage.setItem('edvent_currentUser', JSON.stringify(user));
    closeModal();
    updateUI();
    checkBannedStatus();
    showToast('success', `مرحباً ${user.name}!`, 'تم تسجيل الدخول بنجاح.');
}

// ========================================
// Logout
// ========================================
function logout() {
    localStorage.removeItem('edvent_currentUser');
    updateUI();
    showToast('info', 'تم تسجيل الخروج', 'نراك قريباً!');
}

// ========================================
// Update UI
// ========================================
function updateUI() {
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
    const guestMenu = document.getElementById('guest-menu');
    const userMenu = document.getElementById('user-menu');
    const nameDisplay = document.getElementById('userNameDisplay');
    const verifiedBadge = document.getElementById('verifiedBadge');

    if (currentUser) {
        // Get latest user data from localStorage
        const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
        const latestUser = users[currentUser.username] || currentUser;
        
        guestMenu.style.display = 'none';
        userMenu.style.display = 'flex';
        nameDisplay.textContent = latestUser.name;
        
        // Show verified badge if verified
        if (latestUser.verified) {
            verifiedBadge.style.display = 'inline';
        } else {
            verifiedBadge.style.display = 'none';
        }
        
        // Update current user if data changed
        if (JSON.stringify(currentUser) !== JSON.stringify(latestUser)) {
            localStorage.setItem('edvent_currentUser', JSON.stringify(latestUser));
        }
    } else {
        guestMenu.style.display = 'flex';
        userMenu.style.display = 'none';
    }

    loadStats();
    
    // Reload courses to update buttons based on login state
    if (typeof loadCourses === 'function') {
        loadCourses();
    }
}

// ========================================
// Check Banned Status
// ========================================
function checkBannedStatus() {
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
    const bannedOverlay = document.getElementById('bannedOverlay');

    if (currentUser) {
        // Check from localStorage users (for real-time updates)
        const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
        const user = users[currentUser.username];

        if (user && user.banned) {
            bannedOverlay?.classList.add('show');
            localStorage.removeItem('edvent_currentUser');
        }
    }
}

// ========================================
// Profile Functions
// ========================================
function loadProfileData() {
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
    
    if (!currentUser) return;

    // Get latest user data from localStorage
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    const user = users[currentUser.username] || currentUser;

    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileContact').textContent = user.contact;
    document.getElementById('profileDate').textContent = new Date(user.createdAt).toLocaleDateString('ar-EG');
    document.getElementById('editName').value = user.name;

    // Update status badge
    const statusBadge = document.getElementById('profileStatus');
    const verifiedBadge = document.getElementById('profileVerifiedBadge');

    if (user.verified) {
        statusBadge.className = 'status-badge verified';
        statusBadge.innerHTML = '<i class="fas fa-check-circle"></i><span>موثق</span>';
        verifiedBadge.style.display = 'inline';
    } else {
        statusBadge.className = 'status-badge unverified';
        statusBadge.innerHTML = '<i class="fas fa-clock"></i><span>غير موثق</span>';
        verifiedBadge.style.display = 'none';
    }
}

async function updateProfile() {
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
    if (!currentUser) {
        showToast('error', 'خطأ', 'يجب تسجيل الدخول أولاً');
        return;
    }

    const newName = document.getElementById('editName').value.trim();
    const newPassword = document.getElementById('editPassword').value;
    const confirmPassword = document.getElementById('editPasswordConfirm').value;

    clearErrors();

    if (!newName) {
        showError('profileError', 'الاسم مطلوب!');
        return;
    }

    if (newPassword && newPassword !== confirmPassword) {
        showError('profileError', 'كلمتا المرور غير متطابقتين!');
        return;
    }

    if (newPassword && newPassword.length < 6) {
        showError('profileError', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }

    if (USE_API) {
        try {
            // Build GET URL with parameters
            let params = `profile.php?user=${encodeURIComponent(currentUser.username)}&a=${encodeURIComponent(newName)}`;
            if (newPassword) {
                params += `&pass=${encodeURIComponent(newPassword)}`;
            }
            const result = await apiCall(params);

            // Update localStorage regardless of API result
            updateProfileLocal(currentUser.username, newName, newPassword);
        } catch (error) {
            updateProfileLocal(currentUser.username, newName, newPassword);
        }
    } else {
        updateProfileLocal(currentUser.username, newName, newPassword);
    }
}

function updateProfileLocal(username, newName, newPassword) {
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    
    if (!users[username]) {
        showError('profileError', 'المستخدم غير موجود!');
        return;
    }

    users[username].name = newName;
    if (newPassword) {
        users[username].password = newPassword;
    }

    localStorage.setItem('edvent_users', JSON.stringify(users));
    localStorage.setItem('edvent_currentUser', JSON.stringify(users[username]));

    showSuccess('profileSuccess', 'تم تحديث البيانات بنجاح!');
    showToast('success', 'تم التحديث', 'تم تحديث بياناتك الشخصية بنجاح!');
    updateUI();
    loadProfileData();
    
    // Clear password fields
    document.getElementById('editPassword').value = '';
    document.getElementById('editPasswordConfirm').value = '';
}

// ========================================
// Course Display & Filtering
// ========================================
const categoryIcons = {
    ai: { icon: 'fa-brain', class: 'c-ai', iconClass: 'i-ai' },
    web: { icon: 'fa-code', class: 'c-web', iconClass: 'i-web' },
    cyber: { icon: 'fa-shield-alt', class: 'c-cyber', iconClass: 'i-cyber' },
    data: { icon: 'fa-database', class: 'c-data', iconClass: 'i-data' },
    mobile: { icon: 'fa-mobile-alt', class: 'c-mobile', iconClass: 'i-mobile' },
    design: { icon: 'fa-palette', class: 'c-design', iconClass: 'i-design' }
};

const categoryNames = {
    ai: 'الذكاء الاصطناعي',
    web: 'برمجة الويب',
    cyber: 'الأمن السيبراني',
    data: 'قواعد البيانات',
    mobile: 'تطوير التطبيقات',
    design: 'جرافيك ديزاين'
};

let currentFilter = 'all';
let allCourses = [];
let currentCategory = null;

// Default courses to show if no courses are added
const defaultCourses = {
    'default_ai': {
        id: 'default_ai',
        title: 'الذكاء الاصطناعي',
        description: 'ادخل عالم الـ AI و Machine Learning وتعلم بناء نماذج ذكية وتطبيقات مبتكرة.',
        category: 'ai',
        lessons: '55',
        hours: '75',
        level: 'متوسط - متقدم',
        image: '',
        telegramLink: ''
    },
    'default_web': {
        id: 'default_web',
        title: 'برمجة الويب',
        description: 'من HTML لـ React. ابنِ مواقع وتطبيقات ويب كاملة من الصفر.',
        category: 'web',
        lessons: '80',
        hours: '100',
        level: 'مبتدئ - متقدم',
        image: '',
        telegramLink: ''
    },
    'default_cyber': {
        id: 'default_cyber',
        title: 'الأمن السيبراني',
        description: 'تعلم حماية الأنظمة والشبكات من الاختراقات والهجمات الإلكترونية.',
        category: 'cyber',
        lessons: '45',
        hours: '60',
        level: 'مبتدئ - متقدم',
        image: '',
        telegramLink: ''
    },
    'default_data': {
        id: 'default_data',
        title: 'قواعد البيانات',
        description: 'تعلم SQL و NoSQL وإدارة البيانات الضخمة مع مشاريع تطبيقية حقيقية.',
        category: 'data',
        lessons: '35',
        hours: '40',
        level: 'مبتدئ - متوسط',
        image: '',
        telegramLink: ''
    },
    'default_mobile': {
        id: 'default_mobile',
        title: 'تطوير التطبيقات',
        description: 'ابنِ تطبيقات موبايل لـ Android و iOS باستخدام Flutter و React Native.',
        category: 'mobile',
        lessons: '50',
        hours: '65',
        level: 'مبتدئ - متقدم',
        image: '',
        telegramLink: ''
    },
    'default_design': {
        id: 'default_design',
        title: 'جرافيك ديزاين',
        description: 'تعلم التصميم باستخدام Photoshop و Illustrator و Figma وابنِ بورتفوليو احترافي.',
        category: 'design',
        lessons: '40',
        hours: '50',
        level: 'مبتدئ - متقدم',
        image: '',
        telegramLink: ''
    }
};

function loadCourses() {
    let courses = JSON.parse(localStorage.getItem('edvent_courses')) || {};
    
    // If no courses exist, use default courses
    if (Object.keys(courses).length === 0) {
        courses = defaultCourses;
        localStorage.setItem('edvent_courses', JSON.stringify(courses));
    }
    
    allCourses = Object.values(courses);
    updateCategoryCounts();
    
    // If a category is open, show its courses
    if (currentCategory) {
        renderCourses(allCourses.filter(c => c.category === currentCategory));
    }
}

function updateCategoryCounts() {
    const counts = {};
    allCourses.forEach(course => {
        const cat = course.category || 'other';
        counts[cat] = (counts[cat] || 0) + 1;
    });
    
    // Update count displays
    Object.keys(categoryNames).forEach(cat => {
        const countEl = document.getElementById(`count-${cat}`);
        if (countEl) {
            const count = counts[cat] || 0;
            countEl.textContent = count + ' كورس';
        }
    });
}

function openCategory(category) {
    currentCategory = category;
    const categoriesGrid = document.getElementById('categoriesGrid');
    const categoryView = document.getElementById('categoryView');
    const categoryTitle = document.getElementById('categoryTitle');
    
    if (categoriesGrid) categoriesGrid.style.display = 'none';
    if (categoryView) categoryView.style.display = 'block';
    if (categoryTitle) categoryTitle.textContent = categoryNames[category] || category;
    
    const filteredCourses = allCourses.filter(c => c.category === category);
    renderCourses(filteredCourses);
}

function goBackToCategories() {
    currentCategory = null;
    const categoriesGrid = document.getElementById('categoriesGrid');
    const categoryView = document.getElementById('categoryView');
    const emptyState = document.getElementById('emptyCourses');
    const noResults = document.getElementById('noResults');
    
    if (categoriesGrid) categoriesGrid.style.display = 'grid';
    if (categoryView) categoryView.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (noResults) noResults.style.display = 'none';
}

function renderCourses(courses) {
    const grid = document.getElementById('coursesGrid');
    const emptyState = document.getElementById('emptyCourses');
    const noResults = document.getElementById('noResults');
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
    
    if (!grid) return;
    grid.innerHTML = '';
    
    if (courses.length === 0) {
        if (document.getElementById('searchCourses')?.value.trim()) {
            if (noResults) noResults.style.display = 'block';
            if (emptyState) emptyState.style.display = 'none';
        } else {
            if (emptyState) emptyState.style.display = 'block';
            if (noResults) noResults.style.display = 'none';
        }
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    if (noResults) noResults.style.display = 'none';
    
    // Render courses
    courses.forEach(course => {
        const catInfo = categoryIcons[course.category] || { icon: 'fa-book', class: '', iconClass: '' };
        const courseImage = course.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&size=300&background=a855f7&color=fff&font-size=0.35`;
        
        // Check user verification status
        let isVerified = false;
        let isLoggedIn = false;
        
        if (currentUser) {
            isLoggedIn = true;
            const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
            const user = users[currentUser.username] || currentUser;
            isVerified = user.verified;
        }
        
        // Determine button based on user status
        let actionButton = '';
        if (!isLoggedIn) {
            actionButton = `
                <button class="course-link preview-btn" onclick="openModal('login')">
                    <i class="fas fa-sign-in-alt"></i> سجل دخول
                </button>
            `;
        } else if (!isVerified) {
            actionButton = `
                <button class="course-link locked" onclick="showVerificationRequired()">
                    <i class="fas fa-lock"></i> يتطلب توثيق
                </button>
            `;
        } else {
            actionButton = `
                <button class="course-link" onclick="accessCourse('${course.id}')">
                    <i class="fas fa-external-link-alt"></i> دخول الكورس
                </button>
            `;
        }
        
        const card = document.createElement('div');
        card.className = `course-card ${catInfo.class} scroll-animate show`;
        card.innerHTML = `
            <div class="course-image">
                <img src="${courseImage}" alt="${course.title}" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&size=300&background=a855f7&color=fff&font-size=0.35'">
            </div>
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="meta-info">
                <span class="m-badge"><i class="fas fa-play-circle"></i> ${course.lessons}</span>
                <span class="m-badge"><i class="fas fa-clock"></i> ${course.hours}س</span>
            </div>
            ${actionButton}
        `;
        
        grid.appendChild(card);
    });
}

function filterCourses() {
    const searchInput = document.getElementById('searchCourses');
    const clearBtn = document.getElementById('clearSearch');
    const searchTerm = searchInput?.value.trim().toLowerCase() || '';
    const categoriesGrid = document.getElementById('categoriesGrid');
    const categoryView = document.getElementById('categoryView');
    
    if (clearBtn) {
        clearBtn.style.display = searchTerm ? 'block' : 'none';
    }
    
    // If searching, show all matching courses across categories
    if (searchTerm) {
        if (categoriesGrid) categoriesGrid.style.display = 'none';
        if (categoryView) categoryView.style.display = 'block';
        document.getElementById('categoryTitle').textContent = 'نتائج البحث';
        
        const filtered = allCourses.filter(course => 
            course.title.toLowerCase().includes(searchTerm) ||
            course.description.toLowerCase().includes(searchTerm) ||
            (categoryNames[course.category] || '').includes(searchTerm)
        );
        
        renderCourses(filtered);
    } else {
        // No search, go back to categories view
        goBackToCategories();
    }
}

function clearSearch() {
    const searchInput = document.getElementById('searchCourses');
    const clearBtn = document.getElementById('clearSearch');
    
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.style.display = 'none';
    
    goBackToCategories();
}

function showVerificationRequired() {
    showToast('warning', 'حساب غير موثق', 'يجب توثيق حسابك أولاً للوصول للكورسات. انتظر حتى يتم التوثيق من قبل الإدارة.');
}

// ========================================
// Course Access
// ========================================
function accessCourse(courseId) {
    const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));

    if (!currentUser) {
        openModal('login');
        showError('loginError', 'يجب تسجيل الدخول أولاً للوصول للكورسات');
        return;
    }

    // Get latest user data
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    const user = users[currentUser.username] || currentUser;

    if (!user.verified) {
        showToast('warning', 'حساب غير موثق', 'يجب توثيق حسابك أولاً للوصول للكورسات. انتظر حتى يتم التوثيق من قبل الإدارة.');
        return;
    }

    // Get course link
    const courses = JSON.parse(localStorage.getItem('edvent_courses')) || {};
    const course = courses[courseId];

    if (course && course.telegramLink) {
        window.open(course.telegramLink, '_blank');
    } else {
        showToast('error', 'غير متاح', 'رابط الكورس غير متاح حالياً. سيتم إضافته قريباً.');
    }
}

// ========================================
// Stats
// ========================================
function loadStats() {
    const users = JSON.parse(localStorage.getItem('edvent_users')) || {};
    const courses = JSON.parse(localStorage.getItem('edvent_courses')) || {};

    const userCount = Object.keys(users).length;
    const courseCount = Object.keys(courses).length || 6; // Default 6 courses

    animateCounter('statUsers', userCount > 0 ? userCount : 5000);
    animateCounter('statCourses', courseCount > 0 ? courseCount : 120);
}

function animateCounter(elementId, target) {
    const el = document.getElementById(elementId);
    if (!el) return;

    let current = 0;
    const increment = Math.ceil(target / 50);
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = current.toLocaleString('ar-EG') + '+';
    }, 30);
}

// ========================================
// Sync Data with API
// ========================================
async function syncUsersWithAPI() {
    if (!USE_API) return;
    
    try {
        // Sync users
        const usersResult = await apiCall('users.php?action=list');
        if (usersResult.success && usersResult.users) {
            const localUsers = JSON.parse(localStorage.getItem('edvent_users')) || {};
            const mergedUsers = { ...localUsers };
            
            // Update verification/ban status from API
            for (const username in usersResult.users) {
                if (mergedUsers[username]) {
                    mergedUsers[username].verified = usersResult.users[username].verified;
                    mergedUsers[username].banned = usersResult.users[username].banned;
                }
            }
            
            localStorage.setItem('edvent_users', JSON.stringify(mergedUsers));
            
            // Update current user if logged in
            const currentUser = JSON.parse(localStorage.getItem('edvent_currentUser'));
            if (currentUser && mergedUsers[currentUser.username]) {
                localStorage.setItem('edvent_currentUser', JSON.stringify(mergedUsers[currentUser.username]));
            }
        }
        
        // Sync courses
        const coursesResult = await apiCall('courses.php?action=list');
        if (coursesResult.success && coursesResult.courses) {
            localStorage.setItem('edvent_courses', JSON.stringify(coursesResult.courses));
        }
    } catch (error) {
        console.log('Could not sync with API, using localStorage');
    }
}

// ========================================
// Initialize
// ========================================
window.onload = async function() {
    await syncUsersWithAPI();
    updateUI();
    checkBannedStatus();
    loadCourses();
};
