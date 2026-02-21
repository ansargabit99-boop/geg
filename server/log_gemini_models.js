const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

async function test() {
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.models) {
            const geminiModels = data.models.filter(m => m.name.toLowerCase().includes('gemini'));
            console.log('--- GEMINI MODELS ---');
            geminiModels.forEach(m => console.log(m.name));
            console.log('--- END ---');
        } else {
            console.log('No models found.');
        }
    } catch (err) {
        console.error(err);
    }
}
test();
