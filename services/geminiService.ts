
import { GoogleGenAI, Type, Modality } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateSpriteAsset(prompt: string, isCharacter: boolean = false) {
  const ai = getAI();
  try {
    const refinedPrompt = isCharacter 
      ? `High-quality 2D game sprite sheet of ${prompt}. 
         Art Style: Detailed Oriental Fantasy, Epic, Sharp Edges.
         Format: 4x4 matrix (16 unique frames).
         Row 0: Standing Idle breath.
         Row 1: Running cycle.
         Row 2: Jumping high and falling.
         Row 3: Striking with weapon/Golden Staff.
         CRITICAL: Pure white background #FFFFFF, no shadows on floor, perfectly centered frames.`
      : `Stunning 2D parallax layer of ${prompt}. Oriental Fantasy, traditional ink painting colors mixed with glowing magic, cinematic 4K detail, no characters, seamless edges.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: refinedPrompt }] }
    });
    
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("Asset generation failed:", error);
    return null;
  }
}

export async function generateParallaxLayers(levelName: string) {
  const layers = [
    { name: "far", prompt: `Distant celestial palaces and golden clouds in ${levelName} sky` },
    { name: "mid", prompt: `Floating jagged mountain peaks and mystical swirling mist for ${levelName}` },
    { name: "near", prompt: `Foreground ancient stone structures and twisted pine trees for ${levelName}` }
  ];

  const results = await Promise.all(layers.map(l => generateSpriteAsset(l.prompt)));
  return { far: results[0], mid: results[1], near: results[2] };
}

export async function generateTribulationLore(tribulationName: string) {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `你是《西游记》旁白。为 "${tribulationName}" 创作一段极具中国古典魔幻感的背景词（15字以内，古风，霸气）。`,
    });
    return response.text || "金箍破晓，万妖伏诛。";
  } catch (error) {
    return "天命所归，大圣归来。";
  }
}

export async function getDivineStrategy(bossName: string, levelDesc: string) {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `针对BOSS "${bossName}" 给出极简破敌心法。环境：${levelDesc}。`,
      config: { thinkingConfig: { thinkingBudget: 24576 } }
    });
    return response.text;
  } catch (error) {
    return "棍起云涌，直取首级。";
  }
}

export async function generateVictoryCinematic(prompt: string) {
  const ai = getAI();
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cinematic 2D anime style victory moment: ${prompt}. Glowing eyes, golden aura, epic camera movement.`,
      config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    return `${downloadLink}&key=${process.env.API_KEY}`;
  } catch (error) {
    return null;
  }
}
