const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

async function test() {
    try {
        console.log('Listing available models...');
        const response = await fetch(url);
        const data = await response.json();
        console.log('Status:', response.status);
        if (data.models) {
            console.log('Available Models:', data.models.map(m => m.name).join(', '));
        } else {
            console.log('No models found. Response:', JSON.stringify(data, null, 2));
        }
    } catch (err) {
        console.error('Fetch failed:', err);
    }
}

test();
