const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS_HEADERS });
    if (request.method !== "POST") return json({ ok: false, error: "Method Not Allowed" }, 405);
    if (!env.PUSHPLUS_TOKEN) return json({ ok: false, error: "Missing PUSHPLUS_TOKEN" }, 500);

    let payload;
    try {
      payload = await request.json();
    } catch (error) {
      return json({ ok: false, error: "Invalid JSON" }, 400);
    }

    const title = String(payload.title || "股票盯盘提醒").slice(0, 80);
    const content = String(payload.content || "").slice(0, 3000);
    if (!content) return json({ ok: false, error: "Missing content" }, 400);

    const response = await fetch("https://www.pushplus.plus/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: env.PUSHPLUS_TOKEN,
        title,
        content,
        template: "txt"
      })
    });

    return new Response(await response.text(), {
      status: response.status,
      headers: {
        ...CORS_HEADERS,
        "Content-Type": response.headers.get("Content-Type") || "application/json"
      }
    });
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
  });
}
