const key = 'AIzaSyDumITlLPVydI_kwwIX6FcFIPoGgIEy7r0';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

async function test() {
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.models) {
            console.log('--- SUPPORTED MODELS ---');
            data.models.forEach(m => {
                if (m.supportedGenerationMethods.includes('generateContent')) {
                    console.log(m.name);
                }
            });
            console.log('--- END ---');
        }
    } catch (err) {
        console.error(err);
    }
}
test();
