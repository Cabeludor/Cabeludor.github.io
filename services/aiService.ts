import { GoogleGenAI } from "@google/genai";
import { Activity } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateWeeklyInsight = async (activities: Activity[]): Promise<string> => {
  try {
    const ai = getClient();
    
    // Filter last 7 days for relevant context
    const recent = activities.slice(0, 20); // Limit context size for demo
    const dataString = JSON.stringify(recent.map(a => ({ type: a.type, desc: a.description, date: a.date })));

    const prompt = `
      You are an assistant for a Design Engineer (Projetista).
      Analyze the following recent activities list and provide a brief, professional, 1-paragraph summary of the week's productivity.
      Focus on the balance between administrative tasks (SC, Cadastro) and technical work (Desenho, Estudo).
      Identify any potential bottlenecks if visible.
      Keep it encouraging but analytical. Portuguese language.

      Data: ${dataString}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o insight no momento.";
  } catch (error) {
    console.error("AI Service Error:", error);
    return "Erro ao conectar com o assistente de IA. Verifique sua chave de API.";
  }
};
