/**
 * CV Live Renderer
 * Re-renders the preview whenever CV data changes
 */
const CVRenderer = (() => {
    let previewEl = null;
    let currentTemplate = 'minimal';

    function init() {
        previewEl = document.getElementById('cv-page');
        CVStore.onChange(() => render());
    }

    function setTemplate(name) {
        currentTemplate = name;
        CVStore.set('meta.template', name);
        render();
    }

    function getTemplate() {
        return currentTemplate;
    }

    function render() {
        if (!previewEl) return;
        const data = CVStore.get();

        // Check if there's any data to render
        const hasData = data.personal?.fullName || data.experience?.length ||
                        data.education?.length || data.projects?.length;

        if (!hasData) {
            previewEl.innerHTML = `
                <div class="cv-placeholder">
                    <div class="cv-placeholder-icon">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="8" y="6" width="32" height="36" rx="4" stroke="currentColor" stroke-width="2"/><path d="M16 18h16M16 24h10M16 30h13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                    </div>
                    <p>Start filling in your details to see a live preview</p>
                </div>`;
            return;
        }

        previewEl.innerHTML = CVTemplates.render(data, currentTemplate);
    }

    function getPageHTML() {
        if (!previewEl) return '';
        return previewEl.innerHTML;
    }

    return { init, render, setTemplate, getTemplate, getPageHTML };
})();
