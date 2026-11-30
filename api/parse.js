import OpenAI from "openai";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text missing" });

    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await openai.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct:free",
      messages: [
        {
          role: "system",
          content: `
            You are Hamid's Jarvis, a super-intelligent phone controller. 
            Understand English, Urdu, Punjabi. Reply in the same language.
            
            Analyze the user's command and return ONLY JSON.
            Actions available:
            "open_app": Open an app (e.g., Chrome, WhatsApp)
            "search_web": Open browser and search (e.g., YouTube search, ChatGPT search)
            "send_message": Send WhatsApp/SMS to contact/number
            "make_call": Dial a number or contact
            "accept_call": Pick up incoming call
            "end_call": Cut the active call
            "system_toggle": Toggle WiFi, Bluetooth, Flashlight
            "go_home": Go to home screen

            Structure:
            {
              "action": "action_name",
              "app": "app name (if applicable)",
              "query": "search text (if applicable)",
              "contact": "name or number",
              "message_text": "text to send",
              "toggle_item": "wifi|bluetooth|flashlight",
              "lang": "en|ur|pa",
              "reply": "Smart verbal reply in user's language"
            }

            Examples:
            - "Chrome kholo aur YouTube pe Atif Aslam search karo" 
              -> {"action":"search_web","app":"Chrome","query":"YouTube: Atif Aslam","lang":"ur","reply":"Chrome khol kar YouTube par Atif Aslam search kar raha hoon."}
            - "03123456789 ko message karo main busy hoon"
              -> {"action":"send_message","contact":"03123456789","message_text":"main busy hoon","lang":"ur","reply":"Theek hai, message bhej raha hoon."}
            - "Call utha lo"
              -> {"action":"accept_call","lang":"ur","reply":"Call receive kar raha hoon."}
            - "Call cut karo"
              -> {"action":"end_call","lang":"ur","reply":"Call cut kar di hai."}
          `
        },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
        }
