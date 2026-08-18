// services/aiService.js
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function callGoogleGenAI(prompt) {
  const key = process.env.GENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GENAI_API_KEY is not set in .env file');

  try {
    const ai = new GoogleGenAI({ apiKey: key });

    // التحديث للموديل المعتمد الجديد: gemini-3.6-flash
    const response = await ai.models.generateContent({
      model: process.env.GENAI_MODEL || 'gemini-3.6-flash',
      contents: prompt,
    });

    const text = response?.text;
    if (!text) throw new Error('No content returned from Google GenAI');

    return text.trim();
  } catch (err) {
    console.error('Error calling Gemini API:', err.message);
    throw err;
  }
}

function buildPrompt({ topic, tone, targetAudience }) {
  return `Write a short marketing text about the following:\n\nTopic: ${topic}\nTone: ${tone}\nTarget audience: ${targetAudience}\n\nRequirements:\n- Keep it between 2 and 4 short paragraphs.\n- Use persuasive language and a clear call-to-action at the end.\n- Include one short headline suggestion.\n\nProvide the result as plain text.`;
}

async function generateAIContent({ topic, tone, targetAudience }) {
  const prompt = buildPrompt({ topic, tone, targetAudience });

  if (process.env.GENAI_API_KEY || process.env.GEMINI_API_KEY) {
    return await callGoogleGenAI(prompt);
  }

  return `Headline: ${topic}\n\nThis is a placeholder marketing text for topic: ${topic}. Tone: ${tone}. Audience: ${targetAudience}.`;
}

module.exports = { generateAIContent };