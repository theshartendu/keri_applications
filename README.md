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
AI Worker deployment is automated through GitHub Actions. In GitHub repository Settings → Secrets and variables → Actions → New repository secret, add:
- `CLOUDFLARE_API_TOKEN`: Cloudflare API token with permission to deploy Workers scripts.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `GEMINI_API_KEY`: Gemini API key from Google AI Studio.

After adding all three secrets, run the **Deploy KeRi Hindi AI Worker** workflow from Actions (or push a change under `cloudflare-worker/`). The Gemini key is uploaded as a Worker secret; it is never stored in the public source code. The Worker rate-limits requests (10/minute/IP, approximate), accepts requests only from this GitHub Pages origin, limits purpose text to 500 characters, and asks Gemini with `store: false`.

After the first deployment, copy the Worker URL shown in the workflow log (usually `https://keri-hindi-ai.<your-subdomain>.workers.dev`) into `ai-config.js` as `window.KERI_AI_ENDPOINT = "https://...";`. Commit that one-line setting to activate the button. Until then, the button clearly reports that AI is not connected.

AI sends only the leave-purpose text. Employee profile, signature, dates, and office details stay in the browser. Do not place any API key in `ai-config.js` or other frontend files.
