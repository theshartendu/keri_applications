# KeRi Applications

हिंदी में पेशेवर अवकाश प्रार्थना पत्र तैयार करने के लिए Modern Premium वेब ऐप।

## वर्तमान First Version (v0.1)
- कर्मचारी प्रोफाइल और लोकल ब्राउज़र सेविंग
- CL, EL और Medical Leave विकल्प
- लगातार तारीखों की अवधि और अलग-अलग तारीखें जोड़ना
- वैकल्पिक आवेदन दिनांक
- Smart Hindi Writer: Gemini AI के जरिए वैकल्पिक औपचारिक हिंदी सुधार (Cloudflare Worker proxy के माध्यम से); AI केवल कारण का पाठ प्राप्त करता है, प्रोफाइल/हस्ताक्षर नहीं। AI endpoint सेट न होने पर फीचर निष्क्रिय रहता है।
- छह आवेदन भाषा प्रारूप
- हस्ताक्षर इमेज का ब्राउज़र में प्रोसेसिंग, नीली स्याही रंग और PNG transparency
- Print dialog से PDF के रूप में सेव करना
- PDF प्रिंट स्टाइल: A4, 11pt, काला टेक्स्ट; हस्ताक्षर नीला

## चलाना
यह एक static web app है। `index.html` खोलें या किसी static hosting पर प्रकाशित करें। कोई build step, package install, API key या server आवश्यक नहीं है।

## महत्वपूर्ण सीमाएँ
- डेटा वर्तमान ब्राउज़र/डिवाइस के localStorage में रहता है; browser data clear करने पर हट सकता है।
- हस्ताक्षर background removal हल्के/सफेद background के लिए heuristic है; जटिल background वाली फोटो में crop/quality सुधार की जरूरत हो सकती है।
- Smart Hindi Writer वास्तविक AI नहीं है। यह ज्ञात हिंदी/अंग्रेज़ी keywords और नियमों से सामान्य कारण पहचानता है; अज्ञात कारण को मूल रूप में रखता है।
- PDF बनाने के लिए ब्राउज़र का Print → Save as PDF उपयोग होता है। Nirmala UI उपलब्ध न होने पर सिस्टम का हिंदी फॉन्ट fallback होगा।

## Automated validation\n\nGitHub Actions runs JavaScript syntax checks, pure application-rule tests, HTML duplicate-ID checks, and script-reference checks on every push and pull request to `main`.\n\n## Deployment
अभी GitHub Pages workflow या deployment configuration जानबूझकर नहीं जोड़ी गई है। इसे केवल उपयोगकर्ता के स्पष्ट निर्देश पर सक्षम किया जाएगा।

Developed by Shartendu.

## AI Hindi Writer setup (one-time)
1. Create a Gemini API key in Google AI Studio.
2. Deploy `cloudflare-worker/worker.js` as a Cloudflare Worker using `cloudflare-worker/wrangler.toml`.
3. In Worker Settings → Variables and Secrets, add secret `GEMINI_API_KEY` (never add it to GitHub).
4. Set the Worker rate-limit binding from wrangler.toml (10 requests per minute per IP; Cloudflare's binding is approximate).
5. Copy the deployed `.workers.dev` URL into `ai-config.js` as `window.KERI_AI_ENDPOINT = "https://YOUR-WORKER.workers.dev";` and commit.
6. AI sends only the purpose text; Gemini request uses `store: false`. Profile and signature remain local.

The Worker allows requests only from the GitHub Pages origin. Do not expose the Gemini key in frontend files.
