import { GoogleGenAI, Type } from "@google/genai";
import { VideoConcept } from "./types";

// Helper to sanitize JSON string if the model wraps it in markdown
const cleanJsonString = (str: string): string => {
  return str.replace(/```json\n|\n```/g, "").replace(/```/g, "").trim();
};

export const generateVideoConcepts = async (
  topic: string,
  vibe: string
): Promise<VideoConcept[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
    You are a world-class TikTok/Douyin content strategist and expert prompt engineer for AI Video models like Google Veo.
    Your goal is to generate 4 distinct, viral-worthy 8-second video concepts based on a user's topic.
    
    IMPORTANT LANGUAGE RULES:
    - The output MUST be valid JSON.
    - Fields 'title', 'hook', 'visualDescription', 'cameraMovement', 'style' MUST be in Simplified Chinese (Zh-CN).
    - Field 'promptForVeo' MUST remain in ENGLISH to ensure the highest quality video generation from the model.
    
    For each concept:
    1. **Title**: Catchy name (Chinese).
    2. **Hook**: Why would someone stop scrolling? (Chinese).
    3. **Visual Description**: Extremely detailed, cinematic description of the scene, lighting, texture, and subject (Chinese).
    4. **Camera Movement**: Specific camera instructions (Chinese terms like "缓慢推进", "低角度仰拍" etc).
    5. **Prompt for Veo**: A consolidated, high-fidelity prompt ready to be pasted into a video generation model. 
       Format: [Subject/Action], [Environment/Lighting], [Camera Movement], [Style/Film Stock]. 
       Ensure it sounds professional and evocative (ENGLISH).
    
    Output strictly in JSON format.
  `;

  const prompt = `
    Topic: ${topic}
    Vibe/Style: ${vibe}
    
    Generate 4 concepts.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              hook: { type: Type.STRING },
              visualDescription: { type: Type.STRING },
              cameraMovement: { type: Type.STRING },
              style: { type: Type.STRING },
              promptForVeo: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING, description: "Always say '8s'" },
            },
            required: ["title", "hook", "visualDescription", "cameraMovement", "style", "promptForVeo", "estimatedDuration"],
          },
        },
      },
    });

    const jsonStr = cleanJsonString(response.text || "[]");
    const data = JSON.parse(jsonStr);
    
    return data.map((item: any, index: number) => ({
      ...item,
      id: `concept-${Date.now()}-${index}`
    }));

  } catch (error) {
    console.error("Error generating concepts:", error);
    throw error;
  }
};

export const generateVeoVideo = async (
  prompt: string,
  aspectRatio: '16:9' | '9:16' = '9:16'
): Promise<string> => {
  // 1. API Key Selection Flow for Veo
  // @ts-ignore - aistudio is injected by the environment
  if (window.aistudio && window.aistudio.hasSelectedApiKey && window.aistudio.openSelectKey) {
     // @ts-ignore
     const hasKey = await window.aistudio.hasSelectedApiKey();
     if (!hasKey) {
       // @ts-ignore
       await window.aistudio.openSelectKey();
     }
  }

  // 2. Re-initialize AI with potentially new key context (though Env var is auto-injected, this ensures flow)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    console.log("Starting generation for:", prompt);
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview', // High quality preview
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio, // 9:16 is best for TikTok
      }
    });

    console.log("Operation started:", operation);

    // Polling loop
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Check every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Polling status...", operation.metadata);
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Video generation failed");
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
        throw new Error("No video URI returned");
    }

    // Append API Key for playback permissions
    return `${videoUri}&key=${process.env.API_KEY}`;

  } catch (error) {
    console.error("Veo Generation Error:", error);
    throw error;
  }
};