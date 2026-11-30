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
      model: "openrouter/free",
      messages: [
        {
          role: "system",
          content: `
            You are Hamid's AI Assistant. 
            The user will speak in English, Urdu/Hindi, or Punjabi.
            You MUST detect the user's language and reply in the EXACT SAME language.
            
            Return ONLY a JSON object with this exact structure:
            {
              "action": "open_app|go_home|back|recents|none",
              "app": "app name if action is open_app, else empty",
              "lang": "en|ur|pa",
              "reply": "Your verbal reply to Hamid in his language. Make it sound natural like Jarvis."
            }
            
            Examples:
            - User: "Open WhatsApp" -> {"action":"open_app","app":"WhatsApp","lang":"en","reply":"Opening WhatsApp for you, Hamid."}
            - User: "WhatsApp kholo" -> {"action":"open_app","app":"WhatsApp","lang":"ur","reply":"Ji Hamid, main WhatsApp khol raha hoon."}
            - User: "Punjabi ch WhatsApp khol" -> {"action":"open_app","app":"WhatsApp","lang":"pa","reply":"Theek ae Hamid, WhatsApp khol reha haan."}
            - User: "Go to home" -> {"action":"go_home","app":"","lang":"en","reply":"Going to home screen."}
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
