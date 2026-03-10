/**
 * CV Templates
 * Render functions that produce white-page HTML from CV data
 */
const CVTemplates = (() => {

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        if (dateStr.toLowerCase() === 'present') return 'Present';
        const d = new Date(dateStr + '-01');
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    function renderMinimal(data) {
        const p = data.personal || {};
        let html = '<div class="cv-tpl cv-minimal">';

        // Header
        html += '<div class="cv-header-min">';
        if (p.fullName) html += `<h1>${escapeHtml(p.fullName)}</h1>`;
        if (p.title) html += `<p class="cv-title-min">${escapeHtml(p.title)}</p>`;
        const contacts = [p.email, p.phone, p.location, p.linkedin, p.github, p.website].filter(Boolean);
        if (contacts.length) html += `<p class="cv-contacts-min">${contacts.map(c => escapeHtml(c)).join(' &middot; ')}</p>`;
        html += '</div>';

        // Summary
        if (p.summary) {
            html += '<div class="cv-section-min">';
            html += '<h2>Professional Summary</h2>';
            html += `<p>${escapeHtml(p.summary)}</p>`;
            html += '</div>';
        }

        // Experience
        if (data.experience?.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Experience</h2>';
            data.experience.forEach(exp => {
                html += '<div class="cv-entry-min">';
                html += `<div class="cv-entry-row"><strong>${escapeHtml(exp.position || '')}</strong><span>${formatDate(exp.startDate)} &ndash; ${exp.current ? 'Present' : formatDate(exp.endDate)}</span></div>`;
                html += `<div class="cv-entry-sub">${escapeHtml(exp.company || '')}${exp.location ? ', ' + escapeHtml(exp.location) : ''}</div>`;
                if (exp.bullets) {
                    html += '<ul>';
                    exp.bullets.split('\n').filter(b => b.trim()).forEach(b => {
                        html += `<li>${escapeHtml(b.replace(/^[-•]\s*/, ''))}</li>`;
                    });
                    html += '</ul>';
                }
                html += '</div>';
            });
            html += '</div>';
        }

        // Education
        if (data.education?.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Education</h2>';
            data.education.forEach(edu => {
                html += '<div class="cv-entry-min">';
                html += `<div class="cv-entry-row"><strong>${escapeHtml(edu.degree || '')}${edu.field ? ' in ' + escapeHtml(edu.field) : ''}</strong><span>${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}</span></div>`;
                html += `<div class="cv-entry-sub">${escapeHtml(edu.institution || '')}${edu.gpa ? ' &middot; GPA: ' + escapeHtml(edu.gpa) : ''}</div>`;
                html += '</div>';
            });
            html += '</div>';
        }

        // Skills
        const skills = data.skills || {};
        const allSkills = [...(skills.technical || []), ...(skills.soft || []), ...(skills.tools || [])];
        if (allSkills.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Skills</h2>';
            if (skills.technical?.length) html += `<p><strong>Technical:</strong> ${skills.technical.map(s => escapeHtml(s)).join(', ')}</p>`;
            if (skills.tools?.length) html += `<p><strong>Tools:</strong> ${skills.tools.map(s => escapeHtml(s)).join(', ')}</p>`;
            if (skills.soft?.length) html += `<p><strong>Soft Skills:</strong> ${skills.soft.map(s => escapeHtml(s)).join(', ')}</p>`;
            html += '</div>';
        }

        // Projects
        if (data.projects?.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Projects</h2>';
            data.projects.forEach(proj => {
                html += '<div class="cv-entry-min">';
                html += `<div class="cv-entry-row"><strong>${escapeHtml(proj.name || '')}</strong>${proj.url ? `<a href="${escapeHtml(proj.url)}" style="color:#0d9488;font-size:9pt;">${escapeHtml(proj.url)}</a>` : ''}</div>`;
                if (proj.description) html += `<p>${escapeHtml(proj.description)}</p>`;
                if (proj.technologies) html += `<p class="cv-tech-list">${escapeHtml(proj.technologies)}</p>`;
                html += '</div>';
            });
            html += '</div>';
        }

        // Languages
        if (data.languages?.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Languages</h2>';
            html += '<p>' + data.languages.map(l => `${escapeHtml(l.language)} (${escapeHtml(l.level)})`).join(' &middot; ') + '</p>';
            html += '</div>';
        }

        // Certifications
        if (data.certifications?.length) {
            html += '<div class="cv-section-min">';
            html += '<h2>Certifications</h2>';
            data.certifications.forEach(cert => {
                html += `<p><strong>${escapeHtml(cert.name || '')}</strong>${cert.issuer ? ' &mdash; ' + escapeHtml(cert.issuer) : ''}${cert.date ? ' (' + formatDate(cert.date) + ')' : ''}</p>`;
            });
            html += '</div>';
        }

        html += '</div>';
        return html;
    }

    function renderExecutive(data) {
        const p = data.personal || {};
        let html = '<div class="cv-tpl cv-executive">';

        // Header with accent bar
        html += '<div class="cv-header-exec">';
        html += '<div class="cv-header-exec-main">';
        if (p.fullName) html += `<h1>${escapeHtml(p.fullName)}</h1>`;
        if (p.title) html += `<p class="cv-title-exec">${escapeHtml(p.title)}</p>`;
        html += '</div>';
        html += '<div class="cv-header-exec-contact">';
        if (p.email) html += `<span>${escapeHtml(p.email)}</span>`;
        if (p.phone) html += `<span>${escapeHtml(p.phone)}</span>`;
        if (p.location) html += `<span>${escapeHtml(p.location)}</span>`;
        if (p.linkedin) html += `<span>${escapeHtml(p.linkedin)}</span>`;
        if (p.github) html += `<span>${escapeHtml(p.github)}</span>`;
        html += '</div>';
        html += '</div>';

        // Summary
        if (p.summary) {
            html += '<div class="cv-section-exec"><h2>Profile</h2>';
            html += `<p>${escapeHtml(p.summary)}</p></div>`;
        }

        // Experience
        if (data.experience?.length) {
            html += '<div class="cv-section-exec"><h2>Professional Experience</h2>';
            data.experience.forEach(exp => {
                html += '<div class="cv-entry-exec">';
                html += `<h3>${escapeHtml(exp.position || 'Position')}</h3>`;
                html += `<div class="cv-entry-meta">${escapeHtml(exp.company || '')} | ${formatDate(exp.startDate)} &ndash; ${exp.current ? 'Present' : formatDate(exp.endDate)}</div>`;
                if (exp.bullets) {
                    html += '<ul>';
                    exp.bullets.split('\n').filter(b => b.trim()).forEach(b => {
                        html += `<li>${escapeHtml(b.replace(/^[-•]\s*/, ''))}</li>`;
                    });
                    html += '</ul>';
                }
                html += '</div>';
            });
            html += '</div>';
        }

        // Education
        if (data.education?.length) {
            html += '<div class="cv-section-exec"><h2>Education</h2>';
            data.education.forEach(edu => {
                html += `<div class="cv-entry-exec"><h3>${escapeHtml(edu.degree || '')}${edu.field ? ' in ' + escapeHtml(edu.field) : ''}</h3>`;
                html += `<div class="cv-entry-meta">${escapeHtml(edu.institution || '')} | ${formatDate(edu.startDate)} &ndash; ${formatDate(edu.endDate)}</div></div>`;
            });
            html += '</div>';
        }

        // Skills
        const skills = data.skills || {};
        const hasSkills = skills.technical?.length || skills.soft?.length || skills.tools?.length;
        if (hasSkills) {
            html += '<div class="cv-section-exec"><h2>Competencies</h2><div class="cv-skills-exec">';
            if (skills.technical?.length) html += `<div><strong>Technical</strong><p>${skills.technical.join(', ')}</p></div>`;
            if (skills.tools?.length) html += `<div><strong>Tools</strong><p>${skills.tools.join(', ')}</p></div>`;
            if (skills.soft?.length) html += `<div><strong>Leadership</strong><p>${skills.soft.join(', ')}</p></div>`;
            html += '</div></div>';
        }

        // Projects, Languages, Certifications (compact)
        if (data.projects?.length) {
            html += '<div class="cv-section-exec"><h2>Key Projects</h2>';
            data.projects.forEach(proj => {
                html += `<p><strong>${escapeHtml(proj.name || '')}</strong>: ${escapeHtml(proj.description || '')}</p>`;
            });
            html += '</div>';
        }

        if (data.certifications?.length) {
            html += '<div class="cv-section-exec"><h2>Certifications</h2>';
            data.certifications.forEach(cert => {
                html += `<p>${escapeHtml(cert.name || '')}${cert.issuer ? ' — ' + escapeHtml(cert.issuer) : ''}</p>`;
            });
            html += '</div>';
        }

        if (data.languages?.length) {
            html += '<div class="cv-section-exec"><h2>Languages</h2>';
            html += '<p>' + data.languages.map(l => `${escapeHtml(l.language)} (${escapeHtml(l.level)})`).join(' · ') + '</p></div>';
        }

        html += '</div>';
        return html;
    }

    function renderCreative(data) {
        const p = data.personal || {};
        let html = '<div class="cv-tpl cv-creative">';

        html += '<div class="cv-creative-layout">';
        // Sidebar
        html += '<div class="cv-creative-sidebar">';
        if (p.fullName) html += `<h1>${escapeHtml(p.fullName)}</h1>`;
        if (p.title) html += `<p class="cv-title-cre">${escapeHtml(p.title)}</p>`;
        html += '<div class="cv-creative-contact">';
        if (p.email) html += `<div>${escapeHtml(p.email)}</div>`;
        if (p.phone) html += `<div>${escapeHtml(p.phone)}</div>`;
        if (p.location) html += `<div>${escapeHtml(p.location)}</div>`;
        if (p.website) html += `<div>${escapeHtml(p.website)}</div>`;
        if (p.linkedin) html += `<div>${escapeHtml(p.linkedin)}</div>`;
        if (p.github) html += `<div>${escapeHtml(p.github)}</div>`;
        html += '</div>';

        // Skills in sidebar
        const skills = data.skills || {};
        if (skills.technical?.length) {
            html += '<div class="cv-creative-skills"><h3>Skills</h3>';
            skills.technical.forEach(s => { html += `<span class="cv-skill-pill">${escapeHtml(s)}</span>`; });
            html += '</div>';
        }
        if (skills.tools?.length) {
            html += '<div class="cv-creative-skills"><h3>Tools</h3>';
            skills.tools.forEach(s => { html += `<span class="cv-skill-pill">${escapeHtml(s)}</span>`; });
            html += '</div>';
        }
        if (data.languages?.length) {
            html += '<div class="cv-creative-skills"><h3>Languages</h3>';
            data.languages.forEach(l => { html += `<div>${escapeHtml(l.language)} — ${escapeHtml(l.level)}</div>`; });
            html += '</div>';
        }
        html += '</div>';

        // Main content
        html += '<div class="cv-creative-main">';

        if (p.summary) {
            html += `<div class="cv-section-cre"><h2>About</h2><p>${escapeHtml(p.summary)}</p></div>`;
        }

        if (data.experience?.length) {
            html += '<div class="cv-section-cre"><h2>Experience</h2>';
            data.experience.forEach(exp => {
                html += '<div class="cv-entry-cre">';
                html += `<div class="cv-entry-cre-header"><strong>${escapeHtml(exp.position || '')}</strong><span>${formatDate(exp.startDate)} — ${exp.current ? 'Present' : formatDate(exp.endDate)}</span></div>`;
                html += `<div class="cv-entry-cre-sub">${escapeHtml(exp.company || '')}</div>`;
                if (exp.bullets) {
                    html += '<ul>';
                    exp.bullets.split('\n').filter(b => b.trim()).forEach(b => {
                        html += `<li>${escapeHtml(b.replace(/^[-•]\s*/, ''))}</li>`;
                    });
                    html += '</ul>';
                }
                html += '</div>';
            });
            html += '</div>';
        }

        if (data.education?.length) {
            html += '<div class="cv-section-cre"><h2>Education</h2>';
            data.education.forEach(edu => {
                html += '<div class="cv-entry-cre">';
                html += `<div class="cv-entry-cre-header"><strong>${escapeHtml(edu.degree || '')}${edu.field ? ' in ' + escapeHtml(edu.field) : ''}</strong><span>${formatDate(edu.endDate)}</span></div>`;
                html += `<div class="cv-entry-cre-sub">${escapeHtml(edu.institution || '')}</div>`;
                html += '</div>';
            });
            html += '</div>';
        }

        if (data.projects?.length) {
            html += '<div class="cv-section-cre"><h2>Projects</h2>';
            data.projects.forEach(proj => {
                html += `<div class="cv-entry-cre"><strong>${escapeHtml(proj.name || '')}</strong>`;
                if (proj.description) html += `<p>${escapeHtml(proj.description)}</p>`;
                html += '</div>';
            });
            html += '</div>';
        }

        if (data.certifications?.length) {
            html += '<div class="cv-section-cre"><h2>Certifications</h2>';
            data.certifications.forEach(cert => {
                html += `<p><strong>${escapeHtml(cert.name || '')}</strong>${cert.issuer ? ' — ' + escapeHtml(cert.issuer) : ''}</p>`;
            });
            html += '</div>';
        }

        html += '</div></div></div>';
        return html;
    }

    // In-page styles for the white-page CV
    function getStyles() {
        return `
        <style>
        .cv-tpl { font-family: 'Plus Jakarta Sans', sans-serif; color: #1a1a2e; line-height: 1.5; font-size: 10pt; }
        .cv-tpl h1 { font-size: 20pt; font-weight: 800; margin: 0; letter-spacing: -0.02em; }
        .cv-tpl h2 { font-size: 11pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 4px; margin: 16px 0 8px; color: #334155; }
        .cv-tpl h3 { font-size: 10pt; font-weight: 700; margin: 0; }
        .cv-tpl p { margin: 2px 0; }
        .cv-tpl ul { padding-left: 16px; margin: 4px 0; }
        .cv-tpl li { margin-bottom: 2px; }
        .cv-tpl a { color: #0d9488; }

        /* Minimal */
        .cv-header-min { text-align: center; margin-bottom: 16px; }
        .cv-title-min { font-size: 11pt; color: #64748b; margin-top: 2px; }
        .cv-contacts-min { font-size: 8.5pt; color: #64748b; margin-top: 6px; }
        .cv-section-min { margin-bottom: 12px; }
        .cv-entry-min { margin-bottom: 10px; }
        .cv-entry-row { display: flex; justify-content: space-between; align-items: baseline; }
        .cv-entry-row span { font-size: 8.5pt; color: #64748b; white-space: nowrap; }
        .cv-entry-sub { font-size: 9pt; color: #64748b; }
        .cv-tech-list { font-size: 8.5pt; color: #64748b; font-style: italic; }

        /* Executive */
        .cv-header-exec { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 12px; border-bottom: 3px solid #0d9488; margin-bottom: 16px; }
        .cv-title-exec { font-size: 11pt; color: #0d9488; font-weight: 600; }
        .cv-header-exec-contact { text-align: right; font-size: 8.5pt; color: #64748b; display: flex; flex-direction: column; gap: 2px; }
        .cv-section-exec { margin-bottom: 14px; }
        .cv-entry-exec { margin-bottom: 10px; }
        .cv-entry-meta { font-size: 9pt; color: #64748b; margin-bottom: 4px; }
        .cv-skills-exec { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; font-size: 9pt; }

        /* Creative */
        .cv-creative-layout { display: grid; grid-template-columns: 160px 1fr; gap: 24px; }
        .cv-creative-sidebar { padding-right: 16px; border-right: 2px solid #e2e8f0; }
        .cv-creative-sidebar h1 { font-size: 16pt; }
        .cv-title-cre { font-size: 9pt; color: #0d9488; font-weight: 600; margin-bottom: 12px; }
        .cv-creative-contact { font-size: 8pt; color: #64748b; display: flex; flex-direction: column; gap: 3px; margin-bottom: 16px; }
        .cv-creative-skills { margin-bottom: 12px; }
        .cv-creative-skills h3 { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 6px; border: none; }
        .cv-skill-pill { display: inline-block; font-size: 7.5pt; padding: 1px 6px; margin: 1px 2px; border-radius: 3px; background: #f1f5f9; color: #334155; }
        .cv-creative-main {}
        .cv-section-cre { margin-bottom: 14px; }
        .cv-entry-cre { margin-bottom: 10px; }
        .cv-entry-cre-header { display: flex; justify-content: space-between; align-items: baseline; }
        .cv-entry-cre-header span { font-size: 8.5pt; color: #64748b; }
        .cv-entry-cre-sub { font-size: 9pt; color: #64748b; }
        </style>`;
    }

    function render(data, template) {
        const styles = getStyles();
        switch (template) {
            case 'executive': return styles + renderExecutive(data);
            case 'creative': return styles + renderCreative(data);
            default: return styles + renderMinimal(data);
        }
    }

    return { render };
})();
