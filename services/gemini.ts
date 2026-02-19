import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI securely
// Fallback if key is missing to prevent crashes
const apiKey = process.env.API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

if (!apiKey) {
  console.warn("Kapten Pokemon: No API_KEY found. AI features will use fallback text.");
}

export const generateBattleCommentary = async (
  moveName: string,
  attackerName: string,
  defenderName: string,
  damage: number,
  isCritical: boolean
): Promise<string> => {
  const fallback = `${attackerName} used ${moveName}! It did ${damage} damage.`;
  
  if (!ai) return fallback;

  try {
    const prompt = `
      Write a VERY short, exciting, one-sentence RPG battle description.
      Attacker: ${attackerName}
      Move: ${moveName}
      Defender: ${defenderName}
      Damage Dealt: ${damage}
      Critical Hit: ${isCritical}
      
      Style: Retro 8-bit RPG text. Punchy. No markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || fallback;
  } catch (error: any) {
    // access error properties safely
    const status = error?.status || error?.response?.status;
    // Only log warning if it's NOT a quota error (429) to keep console clean
    if (status !== 429 && error?.code !== 429) {
        console.warn("Gemini Commentary Error:", error);
    }
    return `${attackerName} attacked with ${moveName} for ${damage} damage!`;
  }
};

export const generateWildEncounterDescription = async (pokemonName: string): Promise<string> => {
  const fallback = `A wild ${pokemonName} appeared!`;
  
  if (!ai) return fallback;

  try {
    const prompt = `
      A wild ${pokemonName} appeared in a retro RPG!
      Describe its entrance in one short, dramatic sentence. 
      Example: "A wild Ratata jumps from the grass with glowing eyes!"
      Keep it under 15 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || fallback;
  } catch (error: any) {
    const status = error?.status || error?.response?.status;
    if (status !== 429 && error?.code !== 429) {
      // Silent fail for encounters usually better
      console.warn("Gemini Encounter Error:", error);
    }
    return fallback;
  }
};

export const generateVictoryQuote = async (winnerName: string, level: number): Promise<string> => {
  const fallback = `${winnerName} gained experience!`;
  
  if (!ai) return fallback;

  try {
     const prompt = `
      ${winnerName} (Level ${level}) won a battle!
      Write a short victory celebration message (max 10 words).
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || `${winnerName} looks triumphant!`;
  } catch (error: any) {
    const status = error?.status || error?.response?.status;
    if (status !== 429 && error?.code !== 429) {
       console.warn("Gemini Victory Error:", error);
    }
    return fallback;
  }
}

export const generatePokedexDescription = async (pokemonName: string): Promise<string> => {
  const fallback = `${pokemonName} is a mysterious creature found in this region.`;
  
  if (!ai) return fallback;

  try {
    const prompt = `
      Write a classic Pokédex entry for ${pokemonName}.
      Style: Scientific, concise, 2 sentences max.
      Example: "It stores electricity in its cheeks. When it releases pent-up energy in a burst, the electric power is equal to a lightning bolt."
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || fallback;
  } catch (error: any) {
    const status = error?.status || error?.response?.status;
    if (status !== 429 && error?.code !== 429) {
       console.warn("Gemini Pokedex Error:", error);
    }
    return fallback;
  }
};