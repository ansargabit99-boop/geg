const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';

async function test(model) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    console.log(`Testing: ${url}`);
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: "hi" }] }] })
        });
        const data = await response.json();
        console.log(`Status: ${response.status}`);
        if (data.error) console.log(`Error: ${data.error.message}`);
        else console.log('Success!');
    } catch (e) {
        console.log(`Fetch Error: ${e.message}`);
    }
}

async function run() {
    await test('gemini-1.5-flash');
    await test('gemini-1.5-flash-latest');
    await test('gemini-pro');
}
run();
