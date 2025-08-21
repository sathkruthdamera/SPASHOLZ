
        import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
        import { GEMINI_TEXT_MODEL } from '../constants';
        
        const API_KEY = (typeof process !== 'undefined' && typeof process.env !== 'undefined' && process.env.API_KEY)
          ? process.env.API_KEY
          : undefined;
        
        let ai: GoogleGenAI | null = null;
        
        if (API_KEY) {
          try {
            ai = new GoogleGenAI({ apiKey: API_KEY });
          } catch (error) {
            console.error("Failed to initialize GoogleGenAI:", error);
            ai = null;
          }
        } else {
          if (typeof process === 'undefined' || typeof process.env === 'undefined') {
            console.warn(
              "'process.env' is not available in this browser environment. Gemini API key cannot be accessed. AI features will use fallback responses."
            );
          } else if (!API_KEY) { // Explicitly check if API_KEY is still undefined (meaning it wasn't set in process.env)
            console.warn(
              "Gemini API key not found in 'process.env.API_KEY'. Please ensure it is set. AI features will use fallback responses."
            );
          }
          // ai is already null by initialization, no need to re-assign unless there was a complex path, but for clarity:
          ai = null;
        }
        
        const fallbackBriefing = (level: number, isBoss: boolean) => {
          if (isBoss) {
            return `Critical Alert, Commander! You've reached Level ${level} in SPASHOLZ. A powerful Boss entity has been detected. Your prime directive: neutralize this threat. The fate of this sector depends on you!`;
          }
          return `Urgent Message for Level ${level} of SPASHOLZ: Invaders detected in Sector Gamma! Objective: Neutralize all hostile threats. The free worlds rest on your shoulders. Good luck, Commander!`;
        };
        
        const fallbackGameOver = (score: number, reason: string, level: number) => `Mission Debrief for SPASHOLZ: Despite your valiant efforts on Level ${level}, the mission concluded. Score: ${score}. Cause: ${reason}. Your courage will be remembered in the chronicles of the Galactic Federation.`;
        
        export const generateMissionBriefing = async (
          gameDescription: string,
          currentLevel: number,
          isBossLevel: boolean
        ): Promise<string> => {
          if (!ai) {
            console.log("Using fallback mission briefing due to API key issue or initialization failure.");
            return fallbackBriefing(currentLevel, isBossLevel);
          }
        
          let levelSpecificPrompt;
          if (isBossLevel) {
            levelSpecificPrompt = `This is BOSS LEVEL ${currentLevel}. A powerful and unique enemy commander (a "Boss") is the primary target. The briefing should be dramatic and emphasize the danger and importance of this specific encounter.`;
          } else {
            levelSpecificPrompt = `This is Standard Mission Level ${currentLevel}. The player needs to clear waves of regular enemies. The briefing should be encouraging but routine for an elite pilot.`;
          }
        
          const prompt = `
            You are "Commander Orion", the stern but fair mission director for a retro top-down space shooter game called "SPASHOLZ".
            The game is described as: "${gameDescription}".
            Current situation: ${levelSpecificPrompt}
            Generate a short, punchy, and exciting mission briefing for the player.
            It should be 2-4 sentences max. Use strong verbs and a sense of urgency.
            Make it sound like a classic sci-fi commander from an old arcade game.
            Do not use markdown or emojis.
            Example (Boss): "Pilot, Level ${currentLevel} is a crucible! A heavily armed Boss unit guards this sector. Your orders: obliterate it! No retreat, no surrender!"
            Example (Normal): "Alright Ace, advancing to Level ${currentLevel}. Expect resistance. Standard engagement protocols. Show them what you're made of!"
          `;
        
          try {
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: GEMINI_TEXT_MODEL,
                contents: prompt,
                config: { temperature: 0.75 }
            });
            return response.text || fallbackBriefing(currentLevel, isBossLevel);
          } catch (error) {
            console.error("Error generating mission briefing from Gemini:", error);
            return fallbackBriefing(currentLevel, isBossLevel);
          }
        };
        
        export const generateGameOverAnalysis = async (score: number, reason: string, levelReached: number): Promise<string> => {
          if (!ai) {
            console.log("Using fallback game over analysis due to API key issue or initialization failure.");
            return fallbackGameOver(score, reason, levelReached);
          }
          
          let sentiment;
          if (score < 1000) sentiment = "sympathetic but acknowledges the effort in a tough situation, mentioning they reached level " + levelReached;
          else if (score < 5000) sentiment = "respectful of their bravery and significant contribution, highlighting their progress to level " + levelReached;
          else sentiment = `highly praiseworthy, celebrating them as a legendary hero of the galaxy who valiantly fought to level ${levelReached}`;
        
          const prompt = `
            You are the "Galactic Chronicler", an AI that records the deeds of pilots in the "SPASHOLZ" universe.
            A pilot has just finished a mission.
            Their final score was: ${score}.
            They reached Level: ${levelReached}.
            The mission ended because: "${reason}".
            Provide a short (2-4 sentences) thematic debriefing. 
            Your tone should be ${sentiment}.
            Address the pilot directly. Do not use markdown or emojis.
            Example (high score): "Commander, your name will echo through the stars! Reaching Level ${levelReached} with a score of ${score} is legendary! Though the battle ended due to ${reason}, your valor has secured a brighter future for us all."
            Example (low score): "Pilot, the odds on Level ${levelReached} were immense. While the mission concluded because of ${reason}, your courage in the face of overwhelming numbers has been noted. We honor your stand."
          `;
        
          try {
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: GEMINI_TEXT_MODEL,
                contents: prompt,
                config: { temperature: 0.6 }
            });
            return response.text || fallbackGameOver(score, reason, levelReached);
          } catch (error) {
            console.error("Error generating game over analysis from Gemini:", error);
            return fallbackGameOver(score, reason, levelReached);
          }
        };
        