import { GoogleGenAI } from "@google/genai";

// safely initialize the AI client
const apiKey = process.env.API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (e) {
    console.error("Failed to initialize Gemini client", e);
  }
} else {
  console.warn("Gemini API Key is missing. AI features will be disabled.");
}

export const geminiService = {
  // Enhance post content to be more engaging
  enhancePost: async (content: string): Promise<string> => {
    if (!ai) return content;
    try {
      if (!content.trim()) return "";
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Rewrite the following social media post to be more engaging, witty, and polished, but keep the original meaning. Limit to 280 characters. \n\nPost: "${content}"`,
      });
      
      return response.text?.trim() || content;
    } catch (error) {
      console.error("Gemini API Error:", error);
      return content;
    }
  },

  // Generate a creative bio based on username and keywords
  generateBio: async (username: string, keywords: string): Promise<string> => {
    if (!ai) return "";
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a short, cool, and professional social media bio for a user named "${username}". Key interests: ${keywords}. No hashtags. Max 2 sentences.`,
      });
      return response.text?.trim() || "";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "";
    }
  },

  // Suggest a comment based on post content
  suggestComment: async (postContent: string): Promise<string[]> => {
    if (!ai) return [];
    try {
       const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Suggest 3 short, positive, and relevant comments for this social media post. Return them as a pipe-separated list (e.g. Great!|Nice work|Awesome). \n\nPost: "${postContent}"`,
      });
      const text = response.text?.trim() || "";
      return text.split('|').map(s => s.trim()).filter(s => s.length > 0).slice(0, 3);
    } catch (error) {
       console.error("Gemini API Error:", error);
       return [];
    }
  }
};