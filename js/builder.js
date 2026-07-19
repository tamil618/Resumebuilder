let experienceList = [];
let educationList = [];
let projectsQuill;

// Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
    // Basic Input Listeners
    const ids = ["name", "role", "email", "phone", "linkedin", "github", "skills", "certificates"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("input", updateResume);
        }
    });

    // Initialize Quill
    projectsQuill = new Quill('#projects-editor', { 
        theme: 'snow',
        placeholder: 'Describe your projects (Use bullet points)...'
    });
    projectsQuill.on('text-change', updateResume);

    // Initialize Sortable
    if(document.getElementById('experienceList')) {
        new Sortable(document.getElementById('experienceList'), {
            animation: 150,
            handle: '.drag-handle',
            onEnd: function (evt) {
                const item = experienceList.splice(evt.oldIndex, 1)[0];
                experienceList.splice(evt.newIndex, 0, item);
                renderExperienceForm();
                renderExperiencePreview();
            }
        });
    }

    if(document.getElementById('educationList')) {
        new Sortable(document.getElementById('educationList'), {
            animation: 150,
            handle: '.drag-handle',
            onEnd: function (evt) {
                const item = educationList.splice(evt.oldIndex, 1)[0];
                educationList.splice(evt.newIndex, 0, item);
                renderEducationForm();
                renderEducationPreview();
            }
        });
    }

    // Photo listener
    const photo = document.getElementById("photo");
    const profilePreview = document.getElementById("profilePreview");
    if (photo && profilePreview) {
        photo.addEventListener("change", function (event) {
            const file = event.target.files[0];
            if (!file) return;
            profilePreview.src = URL.createObjectURL(file);
        });
    }

    // Default template
    setTemplate('c1-ats-friendly');

    // Save/Load
    const saveBtn = document.getElementById("saveBtn");
    if(saveBtn) saveBtn.addEventListener("click", saveResume);
    loadResume();
    
    // Check if user just selected a template from the templates page
    const chosenTemplate = localStorage.getItem('selectedTemplate');
    if (chosenTemplate) {
        setTemplate(chosenTemplate);
        localStorage.removeItem('selectedTemplate'); // Consume it
    }
});

function updateResume() {
    const textMap = {
        "pname": "name",
        "prole": "role",
        "pemail": "email",
        "pphone": "phone",
        "plinkedin": "linkedin",
        "pgithub": "github",
        "pskills": "skills",
        "pcertificates": "certificates"
    };

    for(let previewId in textMap) {
        const inputId = textMap[previewId];
        const previewEl = document.getElementById(previewId);
        const inputEl = document.getElementById(inputId);
        if(previewEl && inputEl) {
            previewEl.innerText = inputEl.value;
            // Default Name
            if(inputId === "name" && !inputEl.value) previewEl.innerText = "Your Name";
        }
    }

    const pprojects = document.getElementById("pprojects");
    if(pprojects && projectsQuill) {
        pprojects.innerHTML = projectsQuill.root.innerHTML;
    }

    updateProgress();
}

function addExperience() {
    experienceList.push({ company: '', role: '', duration: '', description: '' });
    renderExperienceForm();
    renderExperiencePreview();
}

// Make globally accessible since HTML calls them
window.updateExp = function(index, field, value) {
    experienceList[index][field] = value;
    renderExperiencePreview();
    updateProgress();
}

window.removeExperience = function(index) {
    experienceList.splice(index, 1);
    renderExperienceForm();
    renderExperiencePreview();
}

function renderExperienceForm() {
    const container = document.getElementById("experienceList");
    if(!container) return;
    container.innerHTML = '';
    experienceList.forEach((exp, index) => {
        const div = document.createElement("div");
        div.className = "experience-item";
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom: 10px;">
                <b class="drag-handle" style="color:white; cursor:grab;"><i class="fa-solid fa-bars"></i> Experience ${index + 1}</b>
                <button onclick="removeExperience(${index})" style="background:rgba(220, 38, 38, 0.2);color:#ef4444;border:1px solid #dc2626;border-radius:5px;padding:3px 8px;cursor:pointer;transition:0.3s;"><i class="fa-solid fa-trash"></i></button>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${exp.company}" oninput="updateExp(${index}, 'company', this.value)">
                <label>Company Name</label>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${exp.role}" oninput="updateExp(${index}, 'role', this.value)">
                <label>Job Role</label>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${exp.duration}" oninput="updateExp(${index}, 'duration', this.value)">
                <label>Duration</label>
            </div>
            <div class="floating-group">
                <textarea placeholder=" " oninput="updateExp(${index}, 'description', this.value)">${exp.description}</textarea>
                <label>Description (Supports multiline)</label>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderExperiencePreview() {
    const pexp = document.getElementById("pexp");
    if(!pexp) return;
    pexp.innerHTML = '';
    experienceList.forEach(exp => {
        if(!exp.company && !exp.role && !exp.duration && !exp.description) return;
        const div = document.createElement("div");
        div.style.marginBottom = "15px";
        const descHtml = exp.description.replace(/\n/g, '<br>');
        div.innerHTML = `
            <p><b>Company:</b> <span>${exp.company}</span></p>
            <p><b>Role:</b> <span>${exp.role}</span></p>
            <p><b>Duration:</b> <span>${exp.duration}</span></p>
            <p><b>Description:</b></p>
            <p style="margin-top:5px;">${descHtml}</p>
        `;
        pexp.appendChild(div);
    });
}

// Education Functions
window.addEducation = function() {
    educationList.push({ institution: '', degree: '', duration: '' });
    renderEducationForm();
    renderEducationPreview();
}

window.updateEdu = function(index, field, value) {
    educationList[index][field] = value;
    renderEducationPreview();
    updateProgress();
}

window.removeEducation = function(index) {
    educationList.splice(index, 1);
    renderEducationForm();
    renderEducationPreview();
}

function renderEducationForm() {
    const container = document.getElementById("educationList");
    if(!container) return;
    container.innerHTML = '';
    educationList.forEach((edu, index) => {
        const div = document.createElement("div");
        div.className = "experience-item";
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom: 10px;">
                <b class="drag-handle" style="color:white; cursor:grab;"><i class="fa-solid fa-bars"></i> Education ${index + 1}</b>
                <button onclick="removeEducation(${index})" style="background:rgba(220, 38, 38, 0.2);color:#ef4444;border:1px solid #dc2626;border-radius:5px;padding:3px 8px;cursor:pointer;transition:0.3s;"><i class="fa-solid fa-trash"></i></button>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${edu.institution}" oninput="updateEdu(${index}, 'institution', this.value)">
                <label>Institution</label>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${edu.degree}" oninput="updateEdu(${index}, 'degree', this.value)">
                <label>Degree</label>
            </div>
            <div class="floating-group">
                <input type="text" placeholder=" " value="${edu.duration}" oninput="updateEdu(${index}, 'duration', this.value)">
                <label>Duration</label>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderEducationPreview() {
    const pedu = document.getElementById("pedu");
    if(!pedu) return;
    pedu.innerHTML = '';
    educationList.forEach(edu => {
        if(!edu.institution && !edu.degree && !edu.duration) return;
        const div = document.createElement("div");
        div.style.marginBottom = "15px";
        div.innerHTML = `
            <p><b>Institution:</b> <span>${edu.institution}</span></p>
            <p><b>Degree:</b> <span>${edu.degree}</span></p>
            <p><b>Duration:</b> <span>${edu.duration}</span></p>
        `;
        pedu.appendChild(div);
    });
}

function updateProgress() {
    let total = 8;
    let completed = 0;
    const ids = ["name", "email", "phone", "skills", "certificates", "role"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if(el && el.value.trim()) completed++;
    });
    if(experienceList.some(e => e.company || e.role)) completed++;
    if(educationList.some(e => e.institution || e.degree)) completed++;
    
    let percent = Math.round((completed/total)*100);
    if(percent > 100) percent = 100;
    
    const bar = document.getElementById("progressBar");
    const txt = document.getElementById("progressText");
    if(bar) bar.style.width = percent+"%";
    if(txt) txt.innerText = percent+"% Completed";
}

window.changeTheme = function(color) {
    document.documentElement.style.setProperty('--theme-color', color);
    const pname = document.getElementById("pname");
    if(pname) pname.style.color = color;
    const headings = document.querySelectorAll(".preview h2");
    headings.forEach(h => h.style.color = color);
}

let currentResumeId = new URLSearchParams(window.location.search).get('id');

function saveResume() {
    let savedResumes = JSON.parse(localStorage.getItem("savedResumes") || "[]");
    
    const resumeEl = document.getElementById("resume");
    const templateMatch = resumeEl.className.match(/\b(c\d+-[\w-]+|[se]\d+-[\w-]+|t\d+-[\w-]+|modern|professional|creative|minimalist|tech|elegant|bold|classic|startup|executive|academic|corporate|developer|designer|marketing|medical|engineering|teacher|freelancer|manager|artist|writer|legal|financial|student|hybrid|darkmode|neon|retro|glass)\b/);
    const template = templateMatch ? templateMatch[1] : 'c1-ats-friendly';
    
    const themeColor = document.documentElement.style.getPropertyValue('--theme-color') || '#2563eb';

    const resumeData = {
        id: currentResumeId || Date.now().toString(),
        name: document.getElementById("name").value || "Untitled Resume",
        role: document.getElementById("role").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        linkedin: document.getElementById("linkedin").value,
        github: document.getElementById("github").value,
        skills: document.getElementById("skills").value,
        certificates: document.getElementById("certificates").value,
        projects: projectsQuill ? projectsQuill.root.innerHTML : '',
        experienceList: experienceList,
        educationList: educationList,
        template: template,
        theme: themeColor,
        date: new Date().toLocaleDateString()
    };
    
    if (currentResumeId) {
        const index = savedResumes.findIndex(r => r.id === currentResumeId);
        if (index > -1) {
            savedResumes[index] = resumeData;
        } else {
            savedResumes.push(resumeData);
        }
    } else {
        currentResumeId = resumeData.id;
        savedResumes.push(resumeData);
        window.history.replaceState(null, null, "?id=" + currentResumeId);
    }
    
    localStorage.setItem("savedResumes", JSON.stringify(savedResumes));
    
    // Fallback for backwards compatibility if needed elsewhere
    localStorage.setItem("resumeData", JSON.stringify(resumeData)); 
    
    alert("Resume Saved Successfully!");
}

function loadResume() {
    let data = null;
    
    if (currentResumeId) {
        const savedResumes = JSON.parse(localStorage.getItem("savedResumes") || "[]");
        data = savedResumes.find(r => r.id === currentResumeId);
    }
    
    const isNew = new URLSearchParams(window.location.search).get('new') === 'true';
    
    // Fallback if no ID but old resumeData exists and we are not forcing a new resume
    if (!data && !isNew) {
        data = JSON.parse(localStorage.getItem("resumeData"));
    }
    
    if(data) {
        if(data.name) document.getElementById("name").value = data.name;
        if(data.role) document.getElementById("role").value = data.role;
        if(data.email) document.getElementById("email").value = data.email;
        if(data.phone) document.getElementById("phone").value = data.phone;
        if(data.linkedin) document.getElementById("linkedin").value = data.linkedin;
        if(data.github) document.getElementById("github").value = data.github;
        if(data.skills) document.getElementById("skills").value = data.skills;
        if(data.certificates) document.getElementById("certificates").value = data.certificates;
        
        if(data.template) setTemplate(data.template);
        if(data.theme) changeTheme(data.theme);
        
        if(data.projects && projectsQuill) {
            projectsQuill.root.innerHTML = data.projects;
        }
        
        if(data.experienceList && data.experienceList.length > 0) {
            experienceList = data.experienceList;
        } else {
            experienceList = [];
            addExperience();
        }
        
        if(data.educationList && data.educationList.length > 0) {
            educationList = data.educationList;
        } else {
            educationList = [];
            addEducation();
        }
    } else {
        addExperience();
        addEducation();
    }
    
    renderExperienceForm();
    renderExperiencePreview();
    renderEducationForm();
    renderEducationPreview();
    updateResume();
}

window.setTemplate = function(type) {
    const resume = document.getElementById("resume");
    if(resume) {
        resume.className = "preview";
        resume.classList.add(type);
    }
}

// PDF Download with Avoid-All Pagebreak logic
const downloadBtn = document.getElementById("downloadBtn");
if (downloadBtn) {
    downloadBtn.onclick = function() {
        const element = document.getElementById("resume");
        const opt = {
            margin:       [0, 0, 0, 0],
            filename:     'Resume.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
        };
        html2pdf().set(opt).from(element).save();
    };
}

window.scrollTemplates = function() {
    const list = document.getElementById('templateList');
    if (!list) return;
    
    // If scrolled to the end, reset to the beginning
    if (list.scrollLeft + list.clientWidth >= list.scrollWidth - 10) {
        list.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
        // Scroll right by approximately 3 cards width
        list.scrollBy({ left: 396, behavior: 'smooth' });
    }
}

// Calculate and update progress bar
window.updateProgress = function() {
    let score = 0;
    
    // Core Fields (40%)
    if(document.getElementById('name') && document.getElementById('name').value.trim()) score += 10;
    if(document.getElementById('role') && document.getElementById('role').value.trim()) score += 10;
    if(document.getElementById('email') && document.getElementById('email').value.trim()) score += 10;
    if(document.getElementById('phone') && document.getElementById('phone').value.trim()) score += 10;
    
    // Social Links (10%)
    const li = document.getElementById('linkedin') ? document.getElementById('linkedin').value.trim() : '';
    const gh = document.getElementById('github') ? document.getElementById('github').value.trim() : '';
    if(li || gh) score += 10;
    
    // Skills & Certificates (20%)
    if(document.getElementById('skills') && document.getElementById('skills').value.trim()) score += 10;
    if(document.getElementById('certificates') && document.getElementById('certificates').value.trim()) score += 10;
    
    // Education (10%)
    if(typeof educationList !== 'undefined' && educationList.length > 0) {
        const edu = educationList[0];
        if(edu.school || edu.degree) score += 10;
    }
    
    // Experience (10%)
    if(typeof experienceList !== 'undefined' && experienceList.length > 0) {
        const exp = experienceList[0];
        if(exp.company || exp.role) score += 10;
    }
    
    // Projects (10%)
    if(typeof projectsQuill !== 'undefined' && projectsQuill && projectsQuill.getText().trim().length > 1) score += 10;
    
    score = Math.min(100, score);
    
    const pBar = document.getElementById('progressBar');
    const pText = document.getElementById('progressText');
    
    if(pBar && pText) {
        pBar.style.width = score + '%';
        pText.innerText = score + '% Completed';
        
        if(score < 50) pBar.style.background = '#ef4444'; // Red
        else if(score < 100) pBar.style.background = '#f59e0b'; // Yellow
        else pBar.style.background = '#22c55e'; // Green
    }
}