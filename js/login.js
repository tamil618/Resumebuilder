// Utility for hashing passwords (simulating backend security)
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Database simulation
function getRegisteredUsers() {
    return JSON.parse(localStorage.getItem('registeredUsers')) || [];
}
function saveRegisteredUsers(users) {
    localStorage.setItem('registeredUsers', JSON.stringify(users));
}

// --- Validation Rules ---

function validateUsername(username) {
    if (!username) return "Username is required.";
    const re = /^[a-zA-Z0-9_.]{3,30}$/;
    if (!re.test(username)) return "Username must contain only letters, numbers, underscores or dots.";
    return null;
}

function validateEmail(email) {
    if (!email) return "Email is required.";
    if (email.length > 254) return "Please enter a valid email address.";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email)) return "Please enter a valid email address.";
    return null;
}

function validatePassword(password) {
    if (!password) return "Password is required.";
    if (password.length < 8 || password.length > 64) {
        return "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.";
    }
    if (/^\s|\s$/.test(password)) {
        return "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.";
    }
    
    // Allowed special chars: @ # $ % ^ & * ! ? _ -
    const specialCharRe = /[@#$%^&*!?_-]/;
    
    if (!/[a-z]/.test(password) || 
        !/[A-Z]/.test(password) || 
        !/\d/.test(password) || 
        !specialCharRe.test(password)) {
        return "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.";
    }
    return null;
}

// --- UI Feedback & Real-time Validation ---

function setInputState(id, errorMsg) {
    const input = document.getElementById(id);
    const errorSpan = document.getElementById(id + '-error');
    if (!input || !errorSpan) return false;

    if (errorMsg) {
        input.classList.remove('valid');
        input.classList.add('invalid');
        errorSpan.innerText = errorMsg;
        return false;
    } else {
        input.classList.remove('invalid');
        input.classList.add('valid');
        errorSpan.innerText = '';
        return true;
    }
}

function checkFormValidity(formId) {
    let isValid = true;
    const form = document.getElementById(formId);
    if(!form) return false;
    
    // Custom validation logic per form
    if (formId === 'login-form') {
        const iden = document.getElementById('login-identifier').value.trim();
        const pass = document.getElementById('login-password').value;
        isValid = iden.length > 0 && pass.length > 0;
    } 
    else if (formId === 'signup-form') {
        const user = document.getElementById('signup-username').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const pass = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm-password').value;
        
        const isUserValid = validateUsername(user) === null;
        const isEmailValid = validateEmail(email) === null;
        const isPassValid = validatePassword(pass) === null;
        const isConfirmValid = pass === confirm && pass.length > 0;
        
        isValid = isUserValid && isEmailValid && isPassValid && isConfirmValid;
    }
    else if (formId === 'forgot-password-form') {
        const email = document.getElementById('forgot-email').value.trim();
        isValid = validateEmail(email) === null;
    }
    else if (formId === 'reset-password-form') {
        const pass = document.getElementById('reset-password').value;
        const confirm = document.getElementById('reset-password-confirm').value;
        isValid = validatePassword(pass) === null && pass === confirm && pass.length > 0;
    }

    const btn = form.querySelector('button[type="submit"]');
    if(btn) btn.disabled = !isValid;
    return isValid;
}

// Attach real-time listeners
function attachRealtimeValidation() {
    const inputs = document.querySelectorAll('.modern-input');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const formId = input.closest('form').id;
            
            // Validate specific field
            if (input.id === 'signup-username') setInputState(input.id, validateUsername(input.value.trim()));
            if (input.id === 'signup-email' || input.id === 'forgot-email') setInputState(input.id, validateEmail(input.value.trim()));
            if (input.id === 'signup-password' || input.id === 'reset-password') {
                setInputState(input.id, validatePassword(input.value));
                // Re-trigger confirm if it exists
                const confirmId = input.id === 'signup-password' ? 'signup-confirm-password' : 'reset-password-confirm';
                const confirmInput = document.getElementById(confirmId);
                if (confirmInput.value) {
                    setInputState(confirmId, input.value === confirmInput.value ? null : "Passwords do not match.");
                }
            }
            if (input.id === 'signup-confirm-password') {
                const pass = document.getElementById('signup-password').value;
                setInputState(input.id, input.value === pass ? null : "Passwords do not match.");
            }
            if (input.id === 'reset-password-confirm') {
                const pass = document.getElementById('reset-password').value;
                setInputState(input.id, input.value === pass ? null : "Passwords do not match.");
            }
            if (input.id === 'login-identifier') setInputState(input.id, input.value.trim() ? null : "Email is required.");
            if (input.id === 'login-password') setInputState(input.id, input.value ? null : "Password is required.");

            checkFormValidity(formId);
        });
    });
}

// --- Loading State ---
async function withLoading(btnId, action) {
    const btn = document.getElementById(btnId);
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    
    btn.disabled = true;
    text.style.display = 'none';
    loader.style.display = 'block';
    
    // Artificial delay for UX
    await new Promise(r => setTimeout(r, 1000));
    
    await action();
    
    text.style.display = 'block';
    loader.style.display = 'none';
    // Re-check validity to possibly keep disabled
    checkFormValidity(btn.closest('form').id);
}

// --- Form Submissions ---

let failedAttempts = 0;
let lockoutTime = 0;

async function handleLogin(e) {
    e.preventDefault();
    document.getElementById('login-main-error').innerText = '';
    
    if (Date.now() < lockoutTime) {
        document.getElementById('login-main-error').innerText = "Too many failed attempts. Please try again after 15 minutes.";
        return;
    }

    await withLoading('login-btn', async () => {
        const email = document.getElementById('login-identifier').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;

        const users = getRegisteredUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            document.getElementById('login-main-error').innerText = "No account found with this email.";
            return;
        }

        const hashedAttempt = await hashPassword(password);
        if (user.password !== hashedAttempt) {
            failedAttempts++;
            if (failedAttempts >= 5) {
                lockoutTime = Date.now() + 15 * 60 * 1000;
                document.getElementById('login-main-error').innerText = "Too many failed attempts. Please try again after 15 minutes.";
            } else {
                document.getElementById('login-main-error').innerText = "Incorrect password.";
            }
            return;
        }

        // Success
        failedAttempts = 0;
        const remember = document.getElementById('remember-me').checked;
        if (remember) {
            localStorage.setItem('session', 'active_session_token');
        } else {
            sessionStorage.setItem('session', 'active_session_token');
        }
        window.location.href = "dashboard.html";
    });
}

async function handleSignup(e) {
    e.preventDefault();
    document.getElementById('signup-main-error').innerText = '';

    await withLoading('signup-btn', async () => {
        const username = document.getElementById('signup-username').value.trim();
        let email = document.getElementById('signup-email').value.trim().toLowerCase();
        const password = document.getElementById('signup-password').value;

        const users = getRegisteredUsers();
        if (users.some(u => u.email === email)) {
            document.getElementById('signup-main-error').innerText = "An account with this email already exists.";
            return;
        }
        if (users.some(u => u.username === username)) {
            document.getElementById('signup-main-error').innerText = "Username already exists.";
            return;
        }

        const hashedPassword = await hashPassword(password);
        
        users.push({
            username,
            email,
            password: hashedPassword
        });
        saveRegisteredUsers(users);

        alert("Account created successfully.");
        // Clear form
        document.getElementById('signup-form').reset();
        document.querySelectorAll('#signup-form .modern-input').forEach(i => {
            i.classList.remove('valid', 'invalid');
        });
        switchForm('login-form');
    });
}

async function handleForgotPassword(e) {
    e.preventDefault();
    document.getElementById('forgot-main-error').innerText = '';

    await withLoading('forgot-btn', async () => {
        const email = document.getElementById('forgot-email').value.trim().toLowerCase();
        const users = getRegisteredUsers();

        if (!users.some(u => u.email === email)) {
            document.getElementById('forgot-main-error').innerText = "No account found with this email.";
            return;
        }

        const token = await hashPassword(Math.random().toString());
        const expiry = Date.now() + 15 * 60 * 1000;
        
        const tokens = JSON.parse(localStorage.getItem('resetTokens')) || {};
        tokens[token] = { email, expiry };
        localStorage.setItem('resetTokens', JSON.stringify(tokens));

        alert("Password reset link sent successfully.\n\n[SIMULATED EMAIL]\nClick link:\n" + window.location.origin + window.location.pathname + "?token=" + token);
        switchForm('login-form');
    });
}

let activeResetToken = null;
let activeResetEmail = null;

async function handleResetPassword(e) {
    e.preventDefault();
    document.getElementById('reset-main-error').innerText = '';

    await withLoading('reset-btn', async () => {
        const newPassword = document.getElementById('reset-password').value;
        const hashedPassword = await hashPassword(newPassword);

        const users = getRegisteredUsers();
        const userIndex = users.findIndex(u => u.email === activeResetEmail);
        
        if (userIndex !== -1) {
            users[userIndex].password = hashedPassword;
            saveRegisteredUsers(users);
        }

        const tokens = JSON.parse(localStorage.getItem('resetTokens')) || {};
        delete tokens[activeResetToken];
        localStorage.setItem('resetTokens', JSON.stringify(tokens));

        activeResetToken = null;
        activeResetEmail = null;
        window.history.replaceState({}, document.title, window.location.pathname);

        alert("Password changed successfully.");
        switchForm('login-form');
    });
}

// --- Navigation & Setup ---

function switchForm(formId) {
    document.querySelectorAll('.login-box').forEach(f => {
        f.style.display = 'none';
        f.classList.remove('form-active');
    });
    const form = document.getElementById(formId);
    form.style.display = 'block';
    // Trigger animation
    setTimeout(() => form.classList.add('form-active'), 10);
}

function togglePasswordVisibility(id, iconElement) {
    const input = document.getElementById(id);
    if (input.type === "password") {
        input.type = "text";
        if (iconElement) iconElement.innerText = "🙈";
    } else {
        input.type = "password";
        if (iconElement) iconElement.innerText = "👁️";
    }
}

window.onload = function() {
    attachRealtimeValidation();
    
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
        const tokens = JSON.parse(localStorage.getItem('resetTokens')) || {};
        const tData = tokens[token];
        if (tData && Date.now() < tData.expiry) {
            activeResetToken = token;
            activeResetEmail = tData.email;
            switchForm('reset-password-form');
        } else {
            alert("Invalid or expired reset token.");
            if (tData) {
                delete tokens[token];
                localStorage.setItem('resetTokens', JSON.stringify(tokens));
            }
            window.history.replaceState({}, document.title, window.location.pathname);
            switchForm('login-form');
        }
    } else {
        switchForm('login-form');
    }
};