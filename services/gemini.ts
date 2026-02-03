import { GoogleGenAI, Type } from "@google/genai";
import { FlightResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchFlightsWithGemini = async (): Promise<FlightResult> => {
  try {
    // Note: Nov 2026 is very far in the future. Schedules usually open 11 months in advance.
    // The prompt instructs Gemini to find available data or estimate if necessary.
    const prompt = `
      Search for the cheapest round-trip flight tickets from Belo Horizonte (CNF) to Fortaleza (FOR).
      
      Parameters:
      - Departure: November 2026 (any day)
      - Duration: Approximately 20 days
      - Trip Type: Round trip
      
      Task:
      Use Google Search to find current pricing. 
      IMPORTANT: Since November 2026 is far in the future (more than 11 months), airlines may not have released schedules yet. 
      If 2026 is unavailable, find the cheapest price for November 2025 as a strong reference for the "expected" low price, but clearly state the year in the details.
      
      Return the lowest TOTAL price found.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            price: { type: Type.NUMBER, description: "The numeric total price found (e.g., 1500)." },
            currency: { type: Type.STRING, description: "The currency code (e.g., BRL)." },
            airline: { type: Type.STRING, description: "The name of the airline(s)." },
            flightDates: { type: Type.STRING, description: "The specific dates found (e.g., Nov 5 - Nov 25)." },
            details: { type: Type.STRING, description: "Short description of the deal or if it is a 2025 estimate." },
            found: { type: Type.BOOLEAN, description: "True if a valid price was found." },
          },
          required: ["price", "currency", "found", "details"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as FlightResult;
    }

    throw new Error("Empty response from Gemini");

  } catch (error) {
    console.error("Gemini Search Error:", error);
    return {
      price: 0,
      currency: 'BRL',
      airline: 'Unknown',
      details: 'Error connecting to AI service.',
      found: false,
      searchDate: new Date().toISOString(),
      flightDates: ''
    };
  }
};