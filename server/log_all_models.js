const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

async function test() {
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.models) {
            const names = data.models.map(m => m.name);
            console.log('--- MODELS ---');
            console.log(names.join('\n'));
            console.log('--- END ---');
        } else {
            console.log('No models found:', JSON.stringify(data));
        }
    } catch (err) {
        console.error(err);
    }
}
test();
