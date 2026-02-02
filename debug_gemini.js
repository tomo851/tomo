
const apiKey = 'AIzaSyCPrwkdQyjGgYKqwC3wohO7NHkk9_GBVJw';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

fetch(url)
    .then(res => res.json())
    .then(data => {
        if (data.models) {
            const models = data.models.map(m => m.name.replace('models/', ''));
            const gemini = models.filter(n => n.includes('gemini'));
            console.log("Gemini Models:", gemini);
        } else {
            console.log("Error response:", JSON.stringify(data, null, 2));
        }
    })
    .catch(e => console.error("Fetch error:", e));
