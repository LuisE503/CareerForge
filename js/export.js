/**
 * Export Engine
 * PDF, Markdown, and JSON export for CV data
 */
const CVExport = (() => {

    function toPDF() {
        const page = document.getElementById('cv-page');
        if (!page) return;

        const clone = page.cloneNode(true);
        clone.style.width = '210mm';
        clone.style.minHeight = '297mm';
        clone.style.padding = '40px';
        clone.style.background = '#fff';

        const opt = {
            margin: 0,
            filename: generateFilename('pdf'),
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        html2pdf().set(opt).from(clone).save().then(() => {
            showToast('PDF downloaded successfully!', 'success');
        }).catch(err => {
            console.error('PDF export failed', err);
            showToast('PDF export failed. Try again.', 'error');
        });
    }

    function toMarkdown() {
        const data = CVStore.get();
        const p = data.personal || {};
        let md = '';

        // Header
        if (p.fullName) md += `# ${p.fullName}\n`;
        if (p.title) md += `**${p.title}**\n\n`;

        // Contact
        const contacts = [];
        if (p.email) contacts.push(p.email);
        if (p.phone) contacts.push(p.phone);
        if (p.location) contacts.push(p.location);
        if (p.website) contacts.push(`[Website](${p.website})`);
        if (p.linkedin) contacts.push(`[LinkedIn](https://${p.linkedin.replace(/^https?:\/\//, '')})`);
        if (p.github) contacts.push(`[GitHub](https://${p.github.replace(/^https?:\/\//, '')})`);
        if (contacts.length) md += contacts.join(' | ') + '\n\n';

        // Summary
        if (p.summary) md += `## Summary\n\n${p.summary}\n\n`;

        // Experience
        if (data.experience?.length) {
            md += '## Experience\n\n';
            data.experience.forEach(exp => {
                md += `### ${exp.position || 'Position'}\n`;
                md += `**${exp.company || ''}**`;
                if (exp.location) md += ` | ${exp.location}`;
                md += ` | ${exp.startDate || ''} - ${exp.current ? 'Present' : exp.endDate || ''}\n\n`;
                if (exp.bullets) {
                    exp.bullets.split('\n').filter(b => b.trim()).forEach(b => {
                        md += `- ${b.replace(/^[-•]\s*/, '')}\n`;
                    });
                    md += '\n';
                }
            });
        }

        // Education
        if (data.education?.length) {
            md += '## Education\n\n';
            data.education.forEach(edu => {
                md += `### ${edu.degree || ''}${edu.field ? ' in ' + edu.field : ''}\n`;
                md += `**${edu.institution || ''}** | ${edu.startDate || ''} - ${edu.endDate || ''}`;
                if (edu.gpa) md += ` | GPA: ${edu.gpa}`;
                md += '\n\n';
            });
        }

        // Skills
        const skills = data.skills || {};
        if (skills.technical?.length || skills.soft?.length || skills.tools?.length) {
            md += '## Skills\n\n';
            if (skills.technical?.length) md += `**Technical:** ${skills.technical.join(', ')}\n\n`;
            if (skills.tools?.length) md += `**Tools:** ${skills.tools.join(', ')}\n\n`;
            if (skills.soft?.length) md += `**Soft Skills:** ${skills.soft.join(', ')}\n\n`;
        }

        // Projects
        if (data.projects?.length) {
            md += '## Projects\n\n';
            data.projects.forEach(proj => {
                md += `### ${proj.name || ''}`;
                if (proj.url) md += ` — [Link](${proj.url})`;
                md += '\n';
                if (proj.description) md += `${proj.description}\n`;
                if (proj.technologies) md += `*Technologies: ${proj.technologies}*\n`;
                md += '\n';
            });
        }

        // Languages
        if (data.languages?.length) {
            md += '## Languages\n\n';
            data.languages.forEach(l => { md += `- ${l.language}: ${l.level}\n`; });
            md += '\n';
        }

        // Certifications
        if (data.certifications?.length) {
            md += '## Certifications\n\n';
            data.certifications.forEach(cert => {
                md += `- **${cert.name || ''}**`;
                if (cert.issuer) md += ` — ${cert.issuer}`;
                if (cert.date) md += ` (${cert.date})`;
                md += '\n';
            });
        }

        downloadFile(md, generateFilename('md'), 'text/markdown');
        showToast('Markdown downloaded!', 'success');
    }

    function toJSON() {
        const json = CVStore.exportData();
        downloadFile(json, generateFilename('json'), 'application/json');
        showToast('JSON data downloaded!', 'success');
    }

    function generateFilename(ext) {
        const name = CVStore.get('personal.fullName') || 'resume';
        const safe = name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        return `${safe}_cv.${ext}`;
    }

    function downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    return { toPDF, toMarkdown, toJSON };
})();
