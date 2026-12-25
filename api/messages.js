const TARGET_BASE_URL = "http://brandsmspanel.com/api/rest/messages";
const BEARER_TOKEN = "brand_15f0289b9d44cf224895c4f4e8647e4c0f248a30";

export default async function handler(req, res) {
  // CORS headers (agar browser ya frontend se call karna ho)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const limit = req.query?.limit ?? "10";
    const url = new URL(TARGET_BASE_URL);
    url.searchParams.set("limit", String(limit));

    const upstreamRes = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${BEARER_TOKEN}`,
        Accept: "application/json, text/plain, */*",
      },
    });

    const contentType = upstreamRes.headers.get("content-type") || "application/json";
    const rawBody = await upstreamRes.text();

    res.status(upstreamRes.status);
    res.setHeader("Content-Type", contentType);
    return res.send(rawBody);
  } catch (err) {
    return res.status(502).json({
      error: "Failed to fetch upstream API",
      details: err instanceof Error ? err.message : String(err),
    });
  }
}
