import { gemini15Flash, googleAI } from "@genkit-ai/googleai";
import { genkit } from "genkit";

const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: "v1", // Force l'utilisation de la version stable au lieu de v1beta
    }),
  ],
  model: gemini15Flash,
});

export const helloAI = ai.defineFlow({ name: "helloAI" }, async (name) => {
  const { text } = await ai.generate(`Dis bonjour à ${name} en français.`);
  return text;
});
