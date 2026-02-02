import { GoogleGenerativeAI } from "@google/generative-ai";

// TODO: In a real app, use environment variables or user settings
const API_KEY = "AIzaSyCPrwkdQyjGgYKqwC3wohO7NHkk9_GBVJw";

const genAI = new GoogleGenerativeAI(API_KEY);

export const generateFlashcards = async (content, mimeType = 'text/plain') => {
    try {
        // Detected available model: gemini-2.5-flash (2026)
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        let prompt = `
You are a helpful assistant that creates flashcards from the provided content.
Please create "Question and Answer" style flashcards and suggest a suitable deck name (tag) based on the content.
The "front" must be a **concise** question or a problem statement (e.g., "〜とは？", "〜の意味は？", "〜の役割"). Keep it short.
The "back" should be the answer. keep it **concise** and to the point. detailed explanations are allowed only if necessary for understanding.
Return a single JSON object with the following structure:
{
  "deck_name": "Suggested deck name (concise)",
  "cards": [
    { "front": "Question 1", "back": "Answer 1" },
    { "front": "Question 2", "back": "Answer 2" }
  ]
}
If the content is in a specific language, keep the flashcards in that language.
Only return the JSON object, no other text.
`;

        let parts = [];
        if (mimeType === 'text/plain') {
            parts = [{ text: prompt }, { text: `Content: ${content}` }];
        } else {
            // For images/PDFs, content should be the base64 string
            parts = [
                { text: prompt },
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: content
                    }
                }
            ];
        }

        const result = await model.generateContent(parts);
        const response = await result.response;
        const text = response.text();

        // Basic cleaning to ensure we get valid JSON
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonString);

        // Ensure backward compatibility if AI returns just array (unlikely but safe)
        if (Array.isArray(parsed)) {
            return { deck_name: "Auto Generated", cards: parsed };
        }
        return parsed;

    } catch (error) {
        console.error("Error generating flashcards:", error);
        if (error.message.includes('404') || error.message.includes('not found')) {
            throw new Error("モデルが見つかりません。APIキーが正しいか、またはGoogle AI StudioでAPIが有効になっているか確認してください。(使用モデル: gemini-1.5-flash)");
        }
        throw error;
    }
};
