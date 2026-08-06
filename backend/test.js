const fetch = require('node-fetch');
async function test() {
  try {
    const res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'llama3.2:1b', prompt: 'hi', stream: false })
    });
    if (!res.ok) { console.log('HTTP Error:', await res.text()); return; }
    console.log('Success:', await res.json());
  } catch (e) {
    console.log('Catch Error:', e.message);
  }
}
test();
