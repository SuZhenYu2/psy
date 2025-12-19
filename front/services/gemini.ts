
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT, BATCH_SCALE_GENERATION_PROMPT, CONSTRUCT_SUGGESTIONS_PROMPT, REPORT_INTERPRETATION_PROMPT } from "../constants";

export class GeminiService {
  async getConstructSuggestions() {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: CONSTRUCT_SUGGESTIONS_PROMPT,
      config: { responseMimeType: "application/json" }
    });
    try {
      let text = response.text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) text = jsonMatch[0];
      return JSON.parse(text);
    } catch (e) {
      return ["感恩 / Gratitude", "心理韧性 / Resilience", "心流 / Flow", "幸福感 / Well-being"];
    }
  }

  async generateBatch(config: any, batchIndex: number, batchSize: number) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = BATCH_SCALE_GENERATION_PROMPT(config, batchIndex, batchSize);
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 2000 }
      },
    });

    let text = response.text;
    if (!text) throw new Error("Batch generation failed");
    
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      text = text.substring(start, end + 1);
    }

    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON batch:", text);
      throw e;
    }
  }

  async generateReport(data: any) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = REPORT_INTERPRETATION_PROMPT(data);
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "你是一位资深积极心理学家，请输出严格的 JSON 报告。",
        responseMimeType: "application/json"
      },
    });
    
    try {
      let text = response.text;
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        text = text.substring(start, end + 1);
      }
      return JSON.parse(text);
    } catch (e) {
      console.error("Report JSON parse failed", e);
      throw new Error("报告解析失败");
    }
  }
}

export const geminiService = new GeminiService();
