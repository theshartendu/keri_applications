/**
 * KeRi Applications — private Gemini proxy.
 * Deploy as a Cloudflare Worker. Set GEMINI_API_KEY as a Worker secret.
 * The Worker accepts only a short leave-purpose string and never receives
 * profile, signature, employee name, dates, or other application fields.
 */
const ALLOWED_ORIGIN = "https://theshartendu.github.io";
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

function response(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...JSON_HEADERS,
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }});
    }
    if (request.method !== "POST") return response({ error: "केवल POST अनुरोध स्वीकार है।" }, 405, origin);
    if (!env.GEMINI_API_KEY) return response({ error: "AI सेवा की API key सेट नहीं है।" }, 503, origin);

    const clientKey = request.headers.get("cf-connecting-ip") || "unknown";
    const limit = await env.AI_RATE_LIMITER.limit({ key: clientKey });
    if (!limit.success) return response({ error: "बहुत अधिक अनुरोध हो गए हैं। एक मिनट बाद फिर प्रयास करें।" }, 429, origin);

    let payload;
    try { payload = await request.json(); }
    catch { return response({ error: "अनुरोध का प्रारूप सही नहीं है।" }, 400, origin); }

    const purpose = typeof payload.purpose === "string" ? payload.purpose.trim() : "";
    if (!purpose) return response({ error: "अवकाश का कारण लिखें।" }, 400, origin);
    if (purpose.length > 500) return response({ error: "कारण अधिकतम 500 अक्षरों का हो सकता है।" }, 413, origin);

    const prompt = [
      "आप KeRi Applications के लिए हिंदी सरकारी आवेदन भाषा-संपादक हैं।",
      "उपयोगकर्ता के दिए गए अवकाश-कारण को शुद्ध, स्वाभाविक, संक्षिप्त और व्याकरण-सम्मत औपचारिक हिंदी में बदलें।",
      "केवल कारण का एक वाक्यांश लौटाएँ, पूरा आवेदन, तारीख, संबोधन या सलाह नहीं।",
      "वाक्यांश ऐसा हो कि उसके बाद 'के कारण' जोड़ने की आवश्यकता न पड़े; बेहतर है कि वह 'के कारण' पर समाप्त हो।",
      "Roman Hindi को अर्थ के अनुसार हिंदी में बदलें। नाम, स्थान और तथ्य न बदलें।",
      "कोई नई परिस्थिति, बीमारी, संबंध, तारीख या दावा न गढ़ें। अस्पष्टता हो तो मूल आशय को यथासंभव सुरक्षित रखते हुए सामान्य हिंदी लिखें।",
      "कोई उद्धरण चिह्न, Markdown, शीर्षक या व्याख्या न दें।",
      "उपयोगकर्ता का पाठ:",
      purpose
    ].join("\n");

    try {
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          model: "gemini-3.8-flash",
          store: false,
          input: prompt
        })
      });
      const result = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return response({ error: "Gemini सेवा ने अनुरोध स्वीकार नहीं किया। कृपया बाद में प्रयास करें।" }, 502, origin);
      }
      const text = (result.steps || [])
        .filter(step => step.type === "model_output")
        .flatMap(step => step.content || [])
        .filter(part => part.type === "text" && typeof part.text === "string")
        .map(part => part.text)
        .join("\n")
        .trim()
        .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "");
      if (!text || text.length > 240) return response({ error: "AI से मान्य छोटा हिंदी वाक्यांश नहीं मिला।" }, 502, origin);
      return response({ purpose: text }, 200, origin);
    } catch {
      return response({ error: "AI सेवा से संपर्क नहीं हो सका।" }, 502, origin);
    }
  }
};
