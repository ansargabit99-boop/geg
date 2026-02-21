const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';

async function test(v, m) {
    const url = `https://generativelanguage.googleapis.com/${v}/models/${m}:generateContent?key=${key}`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }] })
        });
        const data = await response.json();
        console.log(`[${v}] ${m}: ${response.status} - ${data.error ? data.error.message : 'OK'}`);
        if (response.status === 200) return true;
    } catch (e) {
        console.log(`[${v}] ${m}: ERROR ${e.message}`);
    }
    return false;
}

async function run() {
    // List known potential models
    const models = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-2.0-flash-exp",
        "gemini-1.0-pro",
        "gemini-1.5-flash-8b"
    ];
    const versions = ["v1", "v1beta"];

    for (const v of versions) {
        for (const m of models) {
            if (await test(v, m)) {
                console.log('--- SUCCESSFUL CONFIG FOUND! ---');
                return;
            }
        }
    }
    console.log('--- ALL FAILED ---');
}
run();
