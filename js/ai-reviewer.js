/**
 * AI Reviewer
 * Handles LLM integration for resume bullet improvement
 * Supports OpenAI and Google Gemini via user-provided API keys
 */
const AIReviewer = (() => {
    const KEY_STORAGE = 'careerforge_api_key';
    const PROVIDER_STORAGE = 'careerforge_api_provider';

    function getKey() { return localStorage.getItem(KEY_STORAGE) || ''; }
    function getProvider() { return localStorage.getItem(PROVIDER_STORAGE) || 'openai'; }

    function saveConfig(key, provider) {
        localStorage.setItem(KEY_STORAGE, key);
        localStorage.setItem(PROVIDER_STORAGE, provider);
    }

    function isConfigured() {
        return !!getKey();
    }

    const SYSTEM_PROMPT = `You are an expert technical recruiter and resume consultant. When given a resume bullet point, improve it by:
1. Using strong, specific action verbs (Led, Engineered, Architected, Optimized, etc.)
2. Adding quantified results where possible (percentages, dollar amounts, team sizes, time saved)
3. Making the impact clear and measurable

Return exactly 3 improved versions. Format your response as a JSON array of strings, nothing else. Example: ["Improved version 1", "Improved version 2", "Improved version 3"]`;

    async function improveBullet(bulletText) {
        const key = getKey();
        const provider = getProvider();
        if (!key) throw new Error('API key not configured');

        if (provider === 'gemini') {
            return callGemini(key, bulletText);
        }
        return callOpenAI(key, bulletText);
    }

    async function callOpenAI(key, text) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: `Improve this resume bullet point:\n"${text}"` }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `OpenAI API error: ${res.status}`);
        }
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content || '[]';
        return parseResponse(content);
    }

    async function callGemini(key, text) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
                contents: [{ parts: [{ text: `Improve this resume bullet point:\n"${text}"` }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
            })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `Gemini API error: ${res.status}`);
        }
        const data = await res.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
        return parseResponse(content);
    }

    function parseResponse(content) {
        try {
            // Try to extract JSON array from response
            const match = content.match(/\[[\s\S]*\]/);
            if (match) {
                return JSON.parse(match[0]);
            }
        } catch (e) {
            // fallback
        }
        // Fallback: split by newlines
        return content.split('\n').filter(l => l.trim()).slice(0, 3).map(l => l.replace(/^\d+\.\s*/, '').replace(/^["']|["']$/g, ''));
    }

    /**
     * Text Quality Analysis
     * Client-side heuristic checks for resume quality
     */
    function analyzeQuality(data) {
        const checks = [];
        const exp = data.experience || [];
        const allBullets = exp.flatMap(e => (e.bullets || '').split('\n').filter(b => b.trim()));

        // Check: has action verbs
        const strongVerbs = ['led', 'managed', 'developed', 'built', 'designed', 'implemented', 'created', 'launched', 'increased', 'reduced', 'improved', 'delivered', 'architected', 'engineered', 'optimized', 'streamlined', 'established', 'negotiated', 'coordinated', 'mentored', 'spearheaded', 'orchestrated', 'transformed', 'automated'];
        let verbCount = 0;
        allBullets.forEach(b => {
            const firstWord = b.replace(/^[-•]\s*/, '').split(/\s+/)[0]?.toLowerCase();
            if (strongVerbs.includes(firstWord)) verbCount++;
        });
        const verbRatio = allBullets.length ? verbCount / allBullets.length : 0;
        checks.push({
            name: 'Strong action verbs',
            status: verbRatio >= 0.7 ? 'pass' : verbRatio >= 0.4 ? 'warn' : 'fail',
            detail: `${verbCount}/${allBullets.length} bullets start with strong verbs`
        });

        // Check: has numbers/metrics
        let metricsCount = 0;
        allBullets.forEach(b => {
            if (/\d+%|\$\d|\d+\+?\s*(users|clients|projects|team|members|revenue|percent)/i.test(b)) metricsCount++;
        });
        const metricsRatio = allBullets.length ? metricsCount / allBullets.length : 0;
        checks.push({
            name: 'Quantified achievements',
            status: metricsRatio >= 0.5 ? 'pass' : metricsRatio >= 0.2 ? 'warn' : 'fail',
            detail: `${metricsCount}/${allBullets.length} bullets contain metrics`
        });

        // Check: summary present
        checks.push({
            name: 'Professional summary',
            status: (data.personal?.summary?.length || 0) >= 50 ? 'pass' : 'fail',
            detail: data.personal?.summary ? 'Summary included' : 'Missing professional summary'
        });

        // Check: contact info complete
        const p = data.personal || {};
        const contactFields = [p.email, p.phone, p.location].filter(Boolean).length;
        checks.push({
            name: 'Contact information',
            status: contactFields >= 3 ? 'pass' : contactFields >= 2 ? 'warn' : 'fail',
            detail: `${contactFields}/3 contact fields filled`
        });

        // Check: skills listed
        const skillCount = (data.skills?.technical?.length || 0) + (data.skills?.tools?.length || 0);
        checks.push({
            name: 'Skills listed',
            status: skillCount >= 5 ? 'pass' : skillCount >= 2 ? 'warn' : 'fail',
            detail: `${skillCount} skills added`
        });

        // Check: bullet length reasonable
        let goodLength = 0;
        allBullets.forEach(b => {
            const len = b.trim().length;
            if (len >= 30 && len <= 200) goodLength++;
        });
        checks.push({
            name: 'Bullet point length',
            status: allBullets.length === 0 ? 'fail' : goodLength / allBullets.length >= 0.7 ? 'pass' : 'warn',
            detail: allBullets.length ? `${goodLength}/${allBullets.length} are optimal length` : 'No bullets yet'
        });

        // Compute overall score
        const score = Math.round(checks.reduce((sum, c) => {
            return sum + (c.status === 'pass' ? 100 : c.status === 'warn' ? 60 : 20);
        }, 0) / checks.length);

        return { score, checks };
    }

    return { saveConfig, isConfigured, getKey, getProvider, improveBullet, analyzeQuality };
})();
