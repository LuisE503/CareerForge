/**
 * Main Application Controller
 * Routing, form bindings, event handling, and initialization
 */

// Toast system
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Main App
const App = (() => {
    let currentView = 'builder';
    let zoomLevel = 100;

    function init() {
        CVRenderer.init();
        setupNavigation();
        setupSidebarTabs();
        setupFormBindings();
        setupTemplateSelector();
        setupZoomControls();
        setupExportModal();
        setupImportJSON();
        setupAIReview();
        setupMobileMenu();
        loadFormData();
        CVRenderer.render();
        updateQualityPanel();
    }

    // -- Navigation --
    function setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                const view = link.dataset.view;
                showView(view);
            });
        });
        // Handle hash on load
        const hash = window.location.hash.replace('#', '');
        if (['builder', 'templates', 'ai-review'].includes(hash)) showView(hash);
    }

    function showView(name) {
        currentView = name;
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = document.getElementById(`view-${name}`);
        if (target) target.classList.add('active');

        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.toggle('active', l.dataset.view === name);
        });

        window.location.hash = name;

        if (name === 'templates') renderTemplateShowcase();
        if (name === 'ai-review') refreshAIReview();

        // Close mobile menu
        document.getElementById('main-nav')?.classList.remove('open');
    }

    // -- Sidebar Tabs --
    function setupSidebarTabs() {
        document.querySelectorAll('.sidebar-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.sidebar-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
                const section = document.getElementById(`section-${tab.dataset.section}`);
                if (section) section.classList.add('active');
            });
        });
    }

    // -- Form Bindings --
    function setupFormBindings() {
        // Simple field bindings
        document.querySelectorAll('[data-field]').forEach(input => {
            input.addEventListener('input', () => {
                CVStore.set(input.dataset.field, input.value);
            });
        });

        // Skills tag inputs
        setupTagInput('cv-tech-skills', 'tech-skills-tags', 'skills.technical');
        setupTagInput('cv-soft-skills', 'soft-skills-tags', 'skills.soft');
        setupTagInput('cv-tools', 'tools-tags', 'skills.tools');

        // Add entry buttons
        document.querySelectorAll('.add-entry-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                addNewEntry(target);
            });
        });
    }

    function setupTagInput(inputId, containerId, storePath) {
        const input = document.getElementById(inputId);
        const container = document.getElementById(containerId);
        if (!input || !container) return;

        input.addEventListener('keydown', e => {
            if (e.key === 'Enter' && input.value.trim()) {
                e.preventDefault();
                const val = input.value.trim();
                const skills = CVStore.get(storePath) || [];
                if (!skills.includes(val)) {
                    skills.push(val);
                    CVStore.set(storePath, skills);
                    renderTags(container, skills, storePath);
                }
                input.value = '';
            }
        });
    }

    function renderTags(container, tags, storePath) {
        container.innerHTML = tags.map((tag, i) =>
            `<span class="skill-tag">${tag}<span class="remove-tag" data-index="${i}" data-path="${storePath}">&times;</span></span>`
        ).join('');

        container.querySelectorAll('.remove-tag').forEach(btn => {
            btn.addEventListener('click', () => {
                const skills = CVStore.get(btn.dataset.path) || [];
                skills.splice(parseInt(btn.dataset.index), 1);
                CVStore.set(btn.dataset.path, skills);
                renderTags(container, skills, btn.dataset.path);
            });
        });
    }

    // -- Dynamic Entry Cards --
    function addNewEntry(section) {
        const templates = {
            experience: { company: '', position: '', location: '', startDate: '', endDate: '', current: false, bullets: '' },
            education: { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' },
            projects: { name: '', description: '', url: '', technologies: '' },
            languages: { language: '', level: 'Intermediate' },
            certifications: { name: '', issuer: '', date: '' }
        };

        const entry = templates[section];
        if (!entry) return;
        const id = CVStore.addEntry(section, { ...entry });
        renderEntries(section);
    }

    function renderEntries(section) {
        const container = document.getElementById(`${section}-entries`);
        if (!container) return;
        const entries = CVStore.get(section) || [];

        container.innerHTML = entries.map((entry, idx) => {
            const title = getEntryTitle(section, entry, idx);
            return `
                <div class="entry-card" data-id="${entry.id}">
                    <div class="entry-card-header">
                        <span class="entry-card-title">${title}</span>
                        <div class="entry-card-actions">
                            <button class="delete-entry" data-section="${section}" data-id="${entry.id}" title="Remove">&times;</button>
                        </div>
                    </div>
                    <div class="form-grid">
                        ${getEntryFields(section, entry)}
                    </div>
                </div>`;
        }).join('');

        // Bind entry field events
        container.querySelectorAll('.entry-field').forEach(input => {
            input.addEventListener('input', () => {
                const id = input.closest('.entry-card').dataset.id;
                const field = input.dataset.entryField;
                const value = input.type === 'checkbox' ? input.checked : input.value;
                CVStore.updateEntry(section, id, { [field]: value });
            });
        });

        container.querySelectorAll('.delete-entry').forEach(btn => {
            btn.addEventListener('click', () => {
                CVStore.removeEntry(btn.dataset.section, btn.dataset.id);
                renderEntries(btn.dataset.section);
            });
        });
    }

    function getEntryTitle(section, entry, idx) {
        switch (section) {
            case 'experience': return entry.position || entry.company || `Position ${idx + 1}`;
            case 'education': return entry.degree || entry.institution || `Education ${idx + 1}`;
            case 'projects': return entry.name || `Project ${idx + 1}`;
            case 'languages': return entry.language || `Language ${idx + 1}`;
            case 'certifications': return entry.name || `Certification ${idx + 1}`;
            default: return `Entry ${idx + 1}`;
        }
    }

    function getEntryFields(section, entry) {
        const f = (label, field, type = 'text', opts = {}) => {
            const fullWidth = opts.fullWidth ? 'full-width' : '';
            const value = entry[field] || '';
            if (type === 'textarea') {
                return `<div class="form-group ${fullWidth}"><label class="form-label">${label}</label><textarea class="form-textarea entry-field" data-entry-field="${field}" rows="${opts.rows || 3}" placeholder="${opts.placeholder || ''}">${value}</textarea></div>`;
            }
            if (type === 'checkbox') {
                return `<div class="form-group"><label class="form-label" style="flex-direction:row;gap:8px;align-items:center;"><input type="checkbox" class="entry-field" data-entry-field="${field}" ${entry[field] ? 'checked' : ''}> ${label}</label></div>`;
            }
            if (type === 'select') {
                const options = (opts.options || []).map(o => `<option value="${o}" ${value === o ? 'selected' : ''}>${o}</option>`).join('');
                return `<div class="form-group ${fullWidth}"><label class="form-label">${label}</label><select class="form-select entry-field" data-entry-field="${field}">${options}</select></div>`;
            }
            return `<div class="form-group ${fullWidth}"><label class="form-label">${label}</label><input type="${type}" class="form-input entry-field" data-entry-field="${field}" value="${value}" placeholder="${opts.placeholder || ''}"></div>`;
        };

        switch (section) {
            case 'experience':
                return f('Position', 'position', 'text', { placeholder: 'Software Engineer' })
                    + f('Company', 'company', 'text', { placeholder: 'Acme Corp' })
                    + f('Location', 'location', 'text', { placeholder: 'San Francisco, CA' })
                    + f('Start Date', 'startDate', 'month')
                    + f('End Date', 'endDate', 'month')
                    + f('Currently working here', 'current', 'checkbox')
                    + f('Key Achievements', 'bullets', 'textarea', { fullWidth: true, rows: 5, placeholder: 'One bullet per line, e.g.:\n- Led a team of 5 engineers...\n- Reduced API latency by 40%...' });
            case 'education':
                return f('Institution', 'institution', 'text', { placeholder: 'MIT' })
                    + f('Degree', 'degree', 'text', { placeholder: 'B.S.' })
                    + f('Field of Study', 'field', 'text', { placeholder: 'Computer Science' })
                    + f('Start Date', 'startDate', 'month')
                    + f('End Date', 'endDate', 'month')
                    + f('GPA', 'gpa', 'text', { placeholder: '3.8/4.0' });
            case 'projects':
                return f('Project Name', 'name', 'text', { placeholder: 'My App' })
                    + f('URL', 'url', 'url', { placeholder: 'https://...' })
                    + f('Description', 'description', 'textarea', { fullWidth: true, rows: 2, placeholder: 'Brief description...' })
                    + f('Technologies', 'technologies', 'text', { fullWidth: true, placeholder: 'React, Node.js, PostgreSQL' });
            case 'languages':
                return f('Language', 'language', 'text', { placeholder: 'Spanish' })
                    + f('Proficiency', 'level', 'select', { options: ['Native', 'Fluent', 'Advanced', 'Intermediate', 'Basic'] });
            case 'certifications':
                return f('Certification Name', 'name', 'text', { placeholder: 'AWS Solutions Architect' })
                    + f('Issuing Organization', 'issuer', 'text', { placeholder: 'Amazon' })
                    + f('Date', 'date', 'month');
            default: return '';
        }
    }

    // -- Load saved form data --
    function loadFormData() {
        const data = CVStore.get();
        const personal = data.personal || {};
        Object.keys(personal).forEach(key => {
            const input = document.querySelector(`[data-field="personal.${key}"]`);
            if (input) input.value = personal[key] || '';
        });

        // Skills tags
        ['technical', 'soft', 'tools'].forEach(type => {
            const tags = data.skills?.[type] || [];
            const containerId = type === 'technical' ? 'tech-skills-tags' : type === 'soft' ? 'soft-skills-tags' : 'tools-tags';
            const container = document.getElementById(containerId);
            if (container && tags.length) renderTags(container, tags, `skills.${type}`);
        });

        // Entries
        ['experience', 'education', 'projects', 'languages', 'certifications'].forEach(section => {
            if (data[section]?.length) renderEntries(section);
        });

        // Template
        const savedTemplate = data.meta?.template || 'minimal';
        CVRenderer.setTemplate(savedTemplate);
        document.querySelectorAll('.template-chip').forEach(chip => {
            chip.classList.toggle('active', chip.dataset.template === savedTemplate);
        });
    }

    // -- Template Selector --
    function setupTemplateSelector() {
        document.querySelectorAll('.template-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.template-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                CVRenderer.setTemplate(chip.dataset.template);
            });
        });
    }

    // -- Template Showcase --
    function renderTemplateShowcase() {
        const grid = document.getElementById('templates-grid');
        if (!grid) return;
        const data = CVStore.get();
        const currentTpl = CVRenderer.getTemplate();

        const templates = [
            { id: 'minimal', name: 'Minimal', desc: 'Clean and modern. Perfect for tech roles and startups.' },
            { id: 'executive', name: 'Executive', desc: 'Bold and structured. Ideal for senior positions and management.' },
            { id: 'creative', name: 'Creative', desc: 'Two-column layout. Great for designers and developers.' }
        ];

        grid.innerHTML = templates.map(tpl => `
            <div class="template-preview-card ${currentTpl === tpl.id ? 'active' : ''}" data-template="${tpl.id}">
                <div class="template-thumb">
                    <div class="template-thumb-inner">${CVTemplates.render(data, tpl.id)}</div>
                </div>
                <div class="template-card-info">
                    <h4>${tpl.name}</h4>
                    <p>${tpl.desc}</p>
                </div>
            </div>`
        ).join('');

        grid.querySelectorAll('.template-preview-card').forEach(card => {
            card.addEventListener('click', () => {
                CVRenderer.setTemplate(card.dataset.template);
                document.querySelectorAll('.template-chip').forEach(c => {
                    c.classList.toggle('active', c.dataset.template === card.dataset.template);
                });
                renderTemplateShowcase();
                showView('builder');
            });
        });
    }

    // -- Zoom Controls --
    function setupZoomControls() {
        const canvas = document.getElementById('preview-canvas');
        const levelEl = document.getElementById('zoom-level');

        document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
            zoomLevel = Math.min(150, zoomLevel + 10);
            applyZoom();
        });
        document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
            zoomLevel = Math.max(50, zoomLevel - 10);
            applyZoom();
        });

        function applyZoom() {
            if (canvas) canvas.style.transform = `scale(${zoomLevel / 100})`;
            if (levelEl) levelEl.textContent = `${zoomLevel}%`;
        }
    }

    // -- Export Modal --
    function setupExportModal() {
        const modal = document.getElementById('export-modal');
        document.getElementById('export-menu-btn')?.addEventListener('click', () => {
            if (modal) modal.style.display = 'flex';
        });
        document.getElementById('close-export-modal')?.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
        });
        modal?.addEventListener('click', e => {
            if (e.target === modal) modal.style.display = 'none';
        });

        document.getElementById('export-pdf-btn')?.addEventListener('click', () => { CVExport.toPDF(); modal.style.display = 'none'; });
        document.getElementById('export-md-btn')?.addEventListener('click', () => { CVExport.toMarkdown(); modal.style.display = 'none'; });
        document.getElementById('export-json-btn')?.addEventListener('click', () => { CVExport.toJSON(); modal.style.display = 'none'; });
    }

    // -- Import JSON --
    function setupImportJSON() {
        document.getElementById('import-json-btn')?.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.addEventListener('change', e => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = ev => {
                    if (CVStore.importData(ev.target.result)) {
                        loadFormData();
                        showToast('Data imported successfully!', 'success');
                    } else {
                        showToast('Failed to import. Check the file format.', 'error');
                    }
                };
                reader.readAsText(file);
            });
            input.click();
        });
    }

    // -- AI Review --
    function setupAIReview() {
        const keyInput = document.getElementById('ai-api-key');
        const providerSelect = document.getElementById('ai-provider');
        const toggleBtn = document.getElementById('toggle-key-btn');
        const saveBtn = document.getElementById('save-api-key-btn');

        // Load saved config
        if (keyInput) keyInput.value = AIReviewer.getKey();
        if (providerSelect) providerSelect.value = AIReviewer.getProvider();

        toggleBtn?.addEventListener('click', () => {
            if (keyInput.type === 'password') {
                keyInput.type = 'text';
                toggleBtn.textContent = 'Hide';
            } else {
                keyInput.type = 'password';
                toggleBtn.textContent = 'Show';
            }
        });

        saveBtn?.addEventListener('click', () => {
            const key = keyInput?.value?.trim();
            const provider = providerSelect?.value || 'openai';
            if (!key) {
                showToast('Please enter an API key', 'error');
                return;
            }
            AIReviewer.saveConfig(key, provider);
            showToast('API key saved!', 'success');
            refreshAIReview();
        });
    }

    function refreshAIReview() {
        const configPanel = document.getElementById('ai-config');
        const reviewArea = document.getElementById('ai-review-area');
        const bulletsList = document.getElementById('ai-bullets-list');

        updateQualityPanel();

        if (!AIReviewer.isConfigured()) {
            if (configPanel) configPanel.style.display = 'flex';
            if (reviewArea) reviewArea.style.display = 'none';
            return;
        }

        if (configPanel) configPanel.style.display = 'none';
        if (reviewArea) reviewArea.style.display = 'flex';

        // Render bullets from experience
        const data = CVStore.get();
        const allBullets = [];
        (data.experience || []).forEach((exp, expIdx) => {
            const lines = (exp.bullets || '').split('\n').filter(b => b.trim());
            lines.forEach((line, lineIdx) => {
                allBullets.push({ text: line.replace(/^[-•]\s*/, ''), expIdx, lineIdx, expId: exp.id, position: exp.position || exp.company || `Position ${expIdx + 1}` });
            });
        });

        if (!allBullets.length) {
            bulletsList.innerHTML = '<div class="ai-loading"><p>Add work experience with bullet points to get AI-powered improvement suggestions.</p></div>';
            return;
        }

        bulletsList.innerHTML = allBullets.map((b, i) => `
            <div class="ai-bullet-card" data-index="${i}">
                <div class="ai-bullet-original">
                    <strong>${b.position}</strong>
                    ${b.text}
                </div>
                <div class="ai-suggestions" id="suggestions-${i}"></div>
                <button class="improve-btn" data-bullet-index="${i}">Improve with AI</button>
            </div>`
        ).join('');

        bulletsList.querySelectorAll('.improve-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const idx = parseInt(btn.dataset.bulletIndex);
                const bullet = allBullets[idx];
                const suggestionsEl = document.getElementById(`suggestions-${idx}`);

                btn.disabled = true;
                btn.textContent = 'Analyzing...';
                suggestionsEl.innerHTML = '<div class="ai-loading"><div class="spinner"></div><p>Generating improvements...</p></div>';

                try {
                    const suggestions = await AIReviewer.improveBullet(bullet.text);
                    suggestionsEl.innerHTML = suggestions.map((s, si) => `
                        <div class="ai-suggestion" data-exp-id="${bullet.expId}" data-line-idx="${bullet.lineIdx}" data-text="${s.replace(/"/g, '&quot;')}">
                            <div class="suggestion-label">Option ${si + 1}</div>
                            <div>${s}</div>
                        </div>
                    `).join('');

                    // Click to apply suggestion
                    suggestionsEl.querySelectorAll('.ai-suggestion').forEach(sug => {
                        sug.addEventListener('click', () => {
                            const expId = sug.dataset.expId;
                            const lineIdx = parseInt(sug.dataset.lineIdx);
                            const newText = sug.dataset.text;

                            const exp = (CVStore.get('experience') || []).find(e => e.id === expId);
                            if (exp) {
                                const lines = (exp.bullets || '').split('\n');
                                lines[lineIdx] = newText;
                                CVStore.updateEntry('experience', expId, { bullets: lines.join('\n') });
                                showToast('Bullet point updated!', 'success');
                                renderEntries('experience');
                                refreshAIReview();
                            }
                        });
                    });

                    btn.textContent = 'Improve with AI';
                    btn.disabled = false;
                } catch (err) {
                    suggestionsEl.innerHTML = `<p style="color:var(--error);font-size:var(--font-size-sm);">${err.message}</p>`;
                    btn.textContent = 'Retry';
                    btn.disabled = false;
                }
            });
        });
    }

    function updateQualityPanel() {
        const data = CVStore.get();
        const result = AIReviewer.analyzeQuality(data);

        // Update score ring
        const circle = document.getElementById('score-circle');
        const scoreText = document.getElementById('score-text');
        if (circle) {
            const circumference = 2 * Math.PI * 52; // r=52
            const offset = circumference - (result.score / 100) * circumference;
            circle.style.strokeDashoffset = offset;

            // Color based on score
            const color = result.score >= 70 ? 'var(--success)' : result.score >= 40 ? 'var(--warning)' : 'var(--error)';
            circle.style.stroke = color;
        }
        if (scoreText) scoreText.textContent = result.score;

        // Render checks
        const checksEl = document.getElementById('quality-checks');
        if (checksEl) {
            checksEl.innerHTML = result.checks.map(c => `
                <div class="quality-check ${c.status}">
                    <span class="check-icon">${c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : '✗'}</span>
                    <div>
                        <div style="font-weight:600;color:var(--text-primary);">${c.name}</div>
                        <div style="font-size:var(--font-size-xs);color:var(--text-muted);">${c.detail}</div>
                    </div>
                </div>
            `).join('');
        }
    }

    // -- Mobile Menu --
    function setupMobileMenu() {
        const btn = document.getElementById('mobile-menu-btn');
        const nav = document.getElementById('main-nav');
        btn?.addEventListener('click', () => {
            nav?.classList.toggle('open');
            btn.classList.toggle('active');
        });
    }

    // -- Quality panel updates on data change --
    CVStore.onChange(() => updateQualityPanel());

    // Init on DOM ready
    document.addEventListener('DOMContentLoaded', init);

    return { showView };
})();
