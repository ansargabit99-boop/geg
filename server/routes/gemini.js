const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

router.post('/chat', async (req, res) => {
    try {
        const { message, context, history = [] } = req.body;
        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) {
            return res.json({ reply: "SYSTEM ERROR: GEMINI API KEY MISSING. PLEASE ADD IT TO .ENV" });
        }

        const safeMessage = message || "Hello";
        const fs = require('fs');
        const log = (msg) => fs.appendFileSync('gemini_debug.log', `${new Date().toISOString()} - ${msg}\n`);

        log(`--- MULTI-MODEL ATTEMPT: ${safeMessage}`);

        // List of models to try in order of preference
        const modelsToTry = [
            { version: "v1", id: "gemini-1.5-flash" },
            { version: "v1beta", id: "gemini-1.5-flash" },
            { version: "v1beta", id: "gemini-pro" },
            { version: "v1beta", id: "gemini-2.0-flash-exp" },
            { version: "v1", id: "gemini-pro" }
        ];

        let lastError = null;
        for (const config of modelsToTry) {
            try {
                log(`Trying ${config.id} on ${config.version}...`);
                const url = `https://generativelanguage.googleapis.com/${config.version}/models/${config.id}:generateContent?key=${apiKey}`;
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: safeMessage }] }]
                    })
                });

                const data = await response.json();
                if (response.status === 200 && data.candidates && data.candidates.length > 0) {
                    const text = data.candidates[0].content.parts[0].text;
                    log(`Success with ${config.id}!`);
                    return res.json({ reply: text });
                }

                log(`Fail: ${config.id} (${response.status}) - ${data.error?.message || 'Unknown error'}`);
                lastError = data.error || { message: `Status ${response.status}` };
            } catch (e) {
                log(`Exception with ${config.id}: ${e.message}`);
                lastError = e;
            }
        }

        log('All attempts failed. Using fallback.');
        const fallbackMessages = [
            "The System Architect is currently recalibrating the neural link. Standby, Hunter.",
            "Alert: Neural connection unstable. Minimizing System energy for synchronization.",
            "Greetings, Hunter. The System is undergoing maintenance, but I am still watching your progress."
        ];
        const randomMsg = fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)];
        res.json({ reply: `[SYSTEM] ${randomMsg}` });
    } catch (err) {
        require('fs').appendFileSync('gemini_debug.log', `${new Date().toISOString()} - FATAL ERROR: ${err.message}\n`);
        res.json({ reply: "[SYSTEM] The neural link is at 1% capacity. Please verify your API Key in the System settings (.env)." });
    }
});

router.get('/quote', async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.json({ quote: "ONLY THE STRONG SURVIVE. (API KEY MISSING)" });
        }
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = "Generate a short, powerful motivational quote in the style of the Solo Leveling System. Max 15 words.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        res.json({ quote: response.text().replace(/"/g, '') });
    } catch (err) {
        res.json({ quote: "ARISE. BECOME STRONGER." });
    }
});

module.exports = router;
