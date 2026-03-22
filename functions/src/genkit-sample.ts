import { genkit, z } from "genkit";
// Correction here : on utilise le nouveau nom du plugin
import { gemini15Flash, googleAI } from "@genkit-ai/googleai";
import { onCallGenkit } from "firebase-genkit/https";

const ai = genkit({
  plugins: [googleAI()],
  model: gemini15Flash, // On définit le modèle par défaut ici
});

export const menuSuggestionFlow = ai.defineFlow(
  {
    name: "menuSuggestionFlow",
    inputSchema: z.string().default("seafood"),
    outputSchema: z.string(),
  },
  async (subject) => {
    const { text } = await ai.generate(
      `Suggère un plat pour un restaurant sur le thème : ${subject}`,
    );
    return text;
  },
);

export const menuSuggestion = onCallGenkit({ ai }, menuSuggestionFlow);
