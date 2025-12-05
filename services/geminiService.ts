import { GoogleGenAI, Type } from "@google/genai";
import { EmotionResult, WebsiteTheme } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Defined as 'any' or implicit object to avoid 'Schema' import issues while maintaining structure
const emotionSchema = {
  type: Type.OBJECT,
  properties: {
    emotion: { type: Type.STRING, description: "The primary emotion detected." },
    confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." },
    description: { type: Type.STRING, description: "A creative, short description of the vibe (max 10 words)." },
  },
  required: ["emotion", "confidence", "description"],
};

const themeSchema = {
  type: Type.OBJECT,
  properties: {
    themeName: { type: Type.STRING, description: "A creative name for the design theme" },
    colorPalette: {
      type: Type.OBJECT,
      properties: {
        primary: { type: Type.STRING, description: "Hex code for primary color" },
        secondary: { type: Type.STRING, description: "Hex code for secondary color" },
        background: { type: Type.STRING, description: "Hex code for background color" },
        text: { type: Type.STRING, description: "Hex code for text color" },
        accent: { type: Type.STRING, description: "Hex code for accent color" },
      },
      required: ["primary", "secondary", "background", "text", "accent"],
    },
    typography: {
      type: Type.OBJECT,
      properties: {
        headingFont: { type: Type.STRING, description: "Name of a Google Font for headings (e.g., 'Orbitron', 'Playfair Display')" },
        bodyFont: { type: Type.STRING, description: "Name of a Google Font for body text (e.g., 'Roboto', 'Open Sans')" },
      },
      required: ["headingFont", "bodyFont"],
    },
    content: {
      type: Type.OBJECT,
      properties: {
        heroHeadline: { type: Type.STRING, description: "Catchy headline matching the emotion" },
        heroSubheadline: { type: Type.STRING, description: "Short subheadline matching the emotion" },
        ctaText: { type: Type.STRING, description: "Call to action button text" },
        features: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              icon: { type: Type.STRING, description: "A suggested icon name (e.g., 'star', 'heart', 'zap')" },
            },
            required: ["title", "description", "icon"],
          },
        },
        footerQuote: { type: Type.STRING, description: "A relevant quote or closing statement" },
      },
      required: ["heroHeadline", "heroSubheadline", "ctaText", "features", "footerQuote"],
    },
  },
  required: ["themeName", "colorPalette", "typography", "content"],
};

const FALLBACK_THEME: WebsiteTheme = {
  themeName: "Digital Zen",
  colorPalette: {
    primary: "#06b6d4",
    secondary: "#64748b",
    background: "#0f172a",
    text: "#f1f5f9",
    accent: "#8b5cf6"
  },
  typography: {
    headingFont: "Inter",
    bodyFont: "Roboto"
  },
  content: {
    heroHeadline: "Experience the Future",
    heroSubheadline: "We couldn't quite catch your mood, so we made something cool anyway.",
    ctaText: "Explore",
    features: [
      { title: "Innovation", description: "Cutting edge design.", icon: "zap" },
      { title: "Speed", description: "Fast performance.", icon: "activity" },
      { title: "Style", description: "Looks great.", icon: "star" }
    ],
    footerQuote: "The future is now."
  }
};

export const detectEmotion = async (base64Image: string): Promise<EmotionResult> => {
  // Remove header if present
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: `Analyze the facial expression in this image. 
            Identify the primary emotion from this list: Happy, Sad, Angry, Excited, Calm, Neutral, Surprised, Fearful.
            Also provide a very short, creative description of the vibe (max 10 words).`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: emotionSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as EmotionResult;
    }
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Emotion detection failed:", error);
    // Fallback for demo purposes if API fails or face not found
    return {
      emotion: "Neutral",
      confidence: 0.5,
      description: "A calm and balanced presence (Fallback).",
    };
  }
};

export const generateTheme = async (emotion: string): Promise<WebsiteTheme> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a creative website design theme for a user feeling "${emotion}".
      The design should visually reflect this emotion through color psychology, typography choice, and copy.
      For example:
      - Happy: Bright colors, rounded fonts, uplifting text.
      - Sad: Muted/dark colors, serif fonts, comforting text.
      - Angry: Bold/red/black colors, strong fonts, energetic/venting text.
      - Calm: Pastels/blues, minimal fonts, peaceful text.
      - Excited: Neon/vibrant colors, modern fonts, hype text.
      
      Ensure the font names are real Google Fonts.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: themeSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as WebsiteTheme;
    }
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Theme generation failed:", error);
    return FALLBACK_THEME;
  }
};