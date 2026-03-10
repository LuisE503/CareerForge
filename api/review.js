/**
 * Vercel Serverless Function for AI Resume Review
 * Deploy to Vercel to use server-side API key management
 * 
 * Environment variable required: OPENAI_API_KEY or GEMINI_API_KEY
 */

export default async function handler(req, res) {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { bullet, provider = 'openai' } = req.body || {};
    if (!bullet) return res.status(400).json({ error: 'Missing bullet text' });

    const systemPrompt = `You are an expert technical recruiter and resume consultant. When given a resume bullet point, improve it by:
1. Using strong, specific action verbs
2. Adding quantified results where possible
3. Making the impact clear and measurable

Return exactly 3 improved versions as a JSON array of strings.`;

    try {
        let suggestions;

        if (provider === 'gemini') {
            const key = process.env.GEMINI_API_KEY;
            if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    system_instruction: { parts: [{ text: systemPrompt }] },
                    contents: [{ parts: [{ text: `Improve this resume bullet point:\n"${bullet}"` }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
                })
            });
            const data = await response.json();
            const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
            suggestions = JSON.parse(content.match(/\[[\s\S]*\]/)?.[0] || '[]');
        } else {
            const key = process.env.OPENAI_API_KEY;
            if (!key) return res.status(500).json({ error: 'OPENAI_API_KEY not configured' });

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: `Improve this resume bullet point:\n"${bullet}"` }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                })
            });
            const data = await response.json();
            const content = data.choices?.[0]?.message?.content || '[]';
            suggestions = JSON.parse(content.match(/\[[\s\S]*\]/)?.[0] || '[]');
        }

        return res.status(200).json({ suggestions });
    } catch (err) {
        console.error('AI review error:', err);
        return res.status(500).json({ error: 'Failed to process review' });
    }
}
