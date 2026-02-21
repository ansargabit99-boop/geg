const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';

async function testUrl(url) {
    try {
        console.log(`Testing: ${url}`);
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }] })
        });
        const data = await response.json();
        console.log(`Status: ${response.status}`);
        if (response.status === 200) {
            console.log('✅ SUCCESS!');
            return true;
        } else {
            console.log(`❌ FAILED: ${data.error ? data.error.message : 'Unknown'}`);
            return false;
        }
    } catch (e) {
        console.log(`💥 ERROR: ${e.message}`);
        return false;
    }
}

async function run() {
    const models = ["gemini-1.5-flash", "gemini-pro"];
    const versions = ["v1", "v1beta"];

    for (const v of versions) {
        for (const m of models) {
            const url = `https://generativelanguage.googleapis.com/${v}/models/${m}:generateContent?key=${key}`;
            if (await testUrl(url)) return;
        }
    }
}

run();
