export default async function handler(req, res) {
  // CORS headers (taake kisi bhi frontend ya app se call ho sake)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const API_URL = 'http://brandsmspanel.com/api/rest/messages';
  const API_KEY = process.env.BRAND_SMS_API_KEY;

  if (!API_KEY) {
    return res.status(500).json({ error: 'BRAND_SMS_API_KEY is missing in environment variables' });
  }

  try {
    // Query parameters ko aage forward karne ke liye (e.g. ?limit=10)
    const queryString = new URLSearchParams(req.query).toString();
    const targetUrl = queryString ? `${API_URL}?${queryString}` : API_URL;

    const options = {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        // Agar aapka panel X-API-Key header maangta hai to neeche wali line uncomment kar dein:
        // 'X-API-Key': API_KEY,
      },
    };

    // Agar POST request ho to body forward karein
    if (req.method === 'POST' && req.body) {
      options.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, options);
    const data = await response.text();

    // JSON ya plain text dono ko safely return karein
    try {
      return res.status(response.status).json(JSON.parse(data));
    } catch {
      return res.status(response.status).send(data);
    }
  } catch (error) {
    return res.status(500).json({ error: 'Request failed', details: error.message });
  }
}
