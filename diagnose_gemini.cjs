const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: './server/.env' });

async function diagnose() {
    const key = process.env.GEMINI_API_KEY;
    console.log('Testing with key:', key ? `${key.substring(0, 5)}...${key.substring(key.length - 4)}` : 'MISSING');

    const genAI = new GoogleGenerativeAI(key);

    try {
        console.log('Fetching model list...');
        // Some versions don't have listModels on genAI, but it's usually there or in a separate client
        // In @google/generative-ai, there's no direct listModels. 
        // We'll just try a simple generateContent with a few different model names.

        const models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-1.0-pro"];

        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("test");
                console.log(`✅ Model ${m} is working.`);
                return;
            } catch (e) {
                console.log(`❌ Model ${m} failed:`, e.message);
            }
        }
    } catch (err) {
        console.error('Diagnosis Failed:', err);
    }
}

diagnose();
