const fetch = require('node-fetch');
async function test() {
  try {
    const res = await fetch('http://localhost:4001/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer 123' },
      body: JSON.stringify({ chiefComplaint: 'fever', severity: 5, duration: '2 days' })
    });
    console.log(await res.json());
  } catch(e) {}
}
test();
