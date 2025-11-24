import { skills, bio, experience, education } from './data.js';

export function initUI() {
    console.log('UI Initialized');

    const navLinks = document.querySelectorAll('.nav-links li');
    const contentArea = document.getElementById('content-area');
    const exploreBtn = document.getElementById('explore-btn');

    // Navigation Click Handler
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const targetId = link.getAttribute('data-target');
            renderSection(targetId);
        });
    });

    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            // Switch to projects view
            document.querySelector('[data-target="projects"]').click();
        });
    }

    // Listen for planet clicks from 3D scene
    window.addEventListener('planet-clicked', (e) => {
        const project = e.detail;
        showProjectDetails(project);
    });

    // Listen for Sun clicks
    window.addEventListener('sun-clicked', () => {
        showExperienceModal();
    });

    // Update coordinates randomly
    setInterval(() => {
        const coords = document.getElementById('coords');
        if (coords) {
            const x = (Math.random() * 100).toFixed(2);
            const y = (Math.random() * 100).toFixed(2);
            const z = (Math.random() * 100).toFixed(2);
            coords.innerText = `${x}.${y}.${z}`;
        }
    }, 2000);
}

function renderSection(sectionId) {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = ''; // Clear current content
    contentArea.style.opacity = 0;

    setTimeout(() => {
        // Handle Background Blur for Skills and Contact
        const canvasContainer = document.getElementById('canvas-container');
        if (sectionId === 'skills' || sectionId === 'contact') {
            canvasContainer.classList.add('blur-background');
        } else {
            canvasContainer.classList.remove('blur-background');
        }

        switch (sectionId) {
            case 'home':
                contentArea.innerHTML = `
                    <section id="home" class="active-section">
                        <h1 class="glitch" data-text="WELCOME TO MY UNIVERSE">WELCOME TO MY UNIVERSE</h1>
                        <h2 class="name-title">${bio.name}</h2>
                        <p class="subtitle">${bio.role}</p>
                        <p class="bio-desc">${bio.description}</p>
                        <button id="explore-btn-internal" class="hud-btn">INITIALIZE EXPLORATION</button>
                    </section>
                `;
                document.getElementById('explore-btn-internal').addEventListener('click', () => {
                    document.querySelector('[data-target="projects"]').click();
                });
                break;
            case 'projects':
                contentArea.innerHTML = `
                    <section id="projects">
                        <h2>SYSTEM.PROJECTS</h2>
                        <p id="projects-helper-text">Click on a planet to view project details.</p>
                        <div id="project-details-container"></div>
                    </section>
                `;
                break;
            case 'skills':
                contentArea.innerHTML = `
                    <section id="skills">
                        <h2>SYSTEM.SKILLS</h2>
                        <div class="skills-grid">
                            ${skills.map(skill => `
                                <div class="skill-item">
                                    <i class="${skill.icon} skill-icon"></i>
                                    <span>${skill.name}</span>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                `;
                break;
            case 'contact':
                contentArea.innerHTML = `
                    <section id="contact">
                        <h2>SYSTEM.COMMS</h2>
                        <p>Open a channel to collaborate.</p>
                        <div class="contact-info">
                            <p>EMAIL: <a href="mailto:${bio.email}">${bio.email}</a></p>
                            <p>PHONE: ${bio.phone}</p>
                            <p>LOC: ${bio.location}</p>
                        </div>
                        <a href="mailto:${bio.email}" class="hud-btn">SEND TRANSMISSION</a>
                    </section>
                `;
                break;
        }
        contentArea.style.opacity = 1;
    }, 300);
}

function showProjectDetails(project) {
    // Ensure we are on the projects tab
    const projectsNav = document.querySelector('[data-target="projects"]');
    if (!projectsNav.classList.contains('active')) {
        projectsNav.click();
    }

    // Hide helper text
    const helperText = document.getElementById('projects-helper-text');
    if (helperText) helperText.style.display = 'none';

    let sidebar = document.getElementById('details-sidebar');
    if (!sidebar) {
        sidebar = document.createElement('div');
        sidebar.id = 'details-sidebar';
        sidebar.className = 'sidebar';
        document.body.appendChild(sidebar);
    }

    sidebar.innerHTML = `
        <div class="sidebar-header">
            <h2>PROJECT DATA</h2>
            <button class="close-sidebar-btn" id="close-sidebar">X</button>
        </div>
        <div class="project-content">
            <div class="project-image">
                <img src="${project.image}" alt="${project.title}">
            </div>
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="tech-stack">
                ${project.tech.map(t => `<span>${t}</span>`).join('')}
            </div>
        </div>
    `;

    setTimeout(() => sidebar.classList.add('active'), 10);

    document.getElementById('close-sidebar').addEventListener('click', () => {
        sidebar.classList.remove('active');
        window.dispatchEvent(new CustomEvent('reset-view'));
    });
}

function showExperienceModal() {
    let sidebar = document.getElementById('details-sidebar');
    if (!sidebar) {
        sidebar = document.createElement('div');
        sidebar.id = 'details-sidebar';
        sidebar.className = 'sidebar';
        document.body.appendChild(sidebar);
    }

    sidebar.innerHTML = `
        <div class="sidebar-header">
            <h2>EXPERIENCE LOG</h2>
            <button class="close-sidebar-btn" id="close-sidebar">X</button>
        </div>
        
        <div class="experience-section">
            <h3>WORK HISTORY</h3>
            ${experience.map(exp => `
                <div class="exp-item">
                    <h4>${exp.role} @ ${exp.company}</h4>
                    <span class="date">${exp.date}</span>
                    <p>${exp.description}</p>
                </div>
            `).join('')}
        </div>

        <div class="education-section">
            <h3>EDUCATION DATABASE</h3>
            ${education.map(edu => `
                <div class="edu-item">
                    <h4>${edu.degree}</h4>
                    <span class="school">${edu.school}</span>
                    <span class="date">${edu.date} | GPA: ${edu.gpa}</span>
                </div>
            `).join('')}
        </div>
    `;

    setTimeout(() => sidebar.classList.add('active'), 10);

    document.getElementById('close-sidebar').addEventListener('click', () => {
        sidebar.classList.remove('active');
        window.dispatchEvent(new CustomEvent('reset-view'));
    });
}
