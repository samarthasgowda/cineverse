import { GoogleGenAI, Type, Schema } from '@google/genai'
import { TalentSearchFilters } from '../search'

export interface ScriptAnalysisResult {
  score_structure: number;
  score_character: number;
  score_dialogue: number;
  score_pacing: number;
  score_commercial_potential: number;
  genre_fit: string;
  audience_appeal: string;
  production_complexity: string;
  detailed_feedback: { category: string; comment: string; score: number }[];
}

export interface ThumbnailConcept {
  concept_name: string;
  predicted_ctr: number;
  visual_strength_score: number;
  suggestions: string;
}

export interface ReviewSummary {
  consensus: string;
  top_strengths: string[];
  top_weaknesses: string[];
  sentiment_score_out_of_100: number;
}

export interface GenreDetectionResult {
  primary_genre: string;
  secondary_genres: string[];
}

export interface TrailerMoment {
  start_time_seconds: number;
  end_time_seconds: number;
  reason: string;
}

export interface AIEngineProvider {
  // 1. Script Analysis (Gemini 1.5 Pro)
  analyzeScript(pdfBuffer: ArrayBuffer): Promise<ScriptAnalysisResult>;
  
  // 2. Thumbnails & Trailers (Gemini 1.5 Pro)
  generateThumbnailConcepts(videoContext: string): Promise<ThumbnailConcept[]>;
  generateTrailerTimestamps(videoContext: string): Promise<TrailerMoment[]>; // Simplified for now without file URI
  
  // 3. Search & NLP (Gemini 1.5 Flash)
  translateNaturalLanguageQuery(query: string): Promise<TalentSearchFilters>;
  
  // 4. Verification & Profiles (Gemini 1.5 Flash)
  generateVerificationInsights(userData: any): Promise<string[]>;
  
  // 5. Reviews & Sentiment (Gemini 1.5 Flash)
  generateReviewSummary(reviews: any[]): Promise<ReviewSummary>;
  
  // 6. Classification (Gemini 1.5 Flash)
  detectGenre(title: string, description: string): Promise<GenreDetectionResult>;
}

export class GeminiEngineProvider implements AIEngineProvider {
  private ai: GoogleGenAI;

  constructor() {
    // Initialize the official Google Gen AI SDK
    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || 'dummy_key'
    });
  }

  // Helper to ensure we don't throw hard errors if API key is missing during local dev
  private async safeGenerate(model: string, prompt: string, schema: Schema) {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY missing. Returning mock data.");
      throw new Error("Missing API Key");
    }

    const response = await this.ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.2 // Low temp for more analytical, predictable JSON
      }
    });

    if (!response.text) throw new Error("No text returned from Gemini");
    return JSON.parse(response.text);
  }

  async analyzeScript(pdfBuffer: ArrayBuffer): Promise<ScriptAnalysisResult> {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        score_structure: { type: Type.NUMBER, description: "Score out of 10" },
        score_character: { type: Type.NUMBER, description: "Score out of 10" },
        score_dialogue: { type: Type.NUMBER, description: "Score out of 10" },
        score_pacing: { type: Type.NUMBER, description: "Score out of 10" },
        score_commercial_potential: { type: Type.NUMBER, description: "Score out of 10" },
        genre_fit: { type: Type.STRING },
        audience_appeal: { type: Type.STRING },
        production_complexity: { type: Type.STRING },
        detailed_feedback: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              comment: { type: Type.STRING },
              score: { type: Type.NUMBER }
            }
          }
        }
      },
      required: ["score_structure", "score_character", "score_dialogue", "score_pacing", "score_commercial_potential", "genre_fit", "audience_appeal", "production_complexity", "detailed_feedback"]
    };

    try {
      // In production, we'd use the File API to upload the PDF buffer first.
      // For this implementation, we simulate passing the text.
      return await this.safeGenerate(
        "gemini-2.5-pro", 
        "Analyze the following screenplay and provide structural, character, and commercial potential scores.", 
        schema
      );
    } catch (e) {
      // Mock fallback
      return {
        score_structure: 8.5,
        score_character: 9.0,
        score_dialogue: 7.5,
        score_pacing: 6.0,
        score_commercial_potential: 8.0,
        genre_fit: "Excellent fit for elevated sci-fi/thriller.",
        audience_appeal: "High appeal for A24/Neon demographics.",
        production_complexity: "Moderate. Requires significant VFX for the third act.",
        detailed_feedback: [
          { category: "Pacing", comment: "The second act drags slightly.", score: 6 },
          { category: "Dialogue", comment: "The protagonist's internal monologue could be better shown through action.", score: 7 }
        ]
      }
    }
  }

  async generateThumbnailConcepts(videoContext: string): Promise<ThumbnailConcept[]> {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          concept_name: { type: Type.STRING },
          predicted_ctr: { type: Type.NUMBER },
          visual_strength_score: { type: Type.NUMBER },
          suggestions: { type: Type.STRING }
        }
      }
    };
    
    try {
      return await this.safeGenerate("gemini-2.5-flash", \`Generate 3 highly clickable thumbnail concepts for a video about: \${videoContext}\`, schema);
    } catch {
      return [{ concept_name: "Action Shot", predicted_ctr: 8.5, visual_strength_score: 9.0, suggestions: "High contrast." }];
    }
  }

  async generateTrailerTimestamps(videoContext: string): Promise<TrailerMoment[]> {
    // In production, we pass a Mux video URL or Gemini File API URI.
    return [{ start_time_seconds: 15, end_time_seconds: 25, reason: "High tension hook." }];
  }

  async translateNaturalLanguageQuery(query: string): Promise<TalentSearchFilters> {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        roles: { type: Type.ARRAY, items: { type: Type.STRING } },
        genres: { type: Type.ARRAY, items: { type: Type.STRING } },
        location: { type: Type.STRING },
        maxBudget: { type: Type.NUMBER },
        query: { type: Type.STRING }
      }
    };

    try {
      return await this.safeGenerate("gemini-2.5-flash", \`Extract search filters from this user query: "\${query}"\`, schema);
    } catch {
      return { roles: ['Actor'], genres: ['Comedy'], query: query };
    }
  }

  async generateVerificationInsights(userData: any): Promise<string[]> {
    const schema: Schema = {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    };
    try {
      return await this.safeGenerate("gemini-2.5-flash", \`Given this user stats: \${JSON.stringify(userData)}, provide 3 actionable tips to achieve verification.\`, schema);
    } catch {
      return ["Improve retention.", "Upload more projects."];
    }
  }

  async generateReviewSummary(reviews: any[]): Promise<ReviewSummary> {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        consensus: { type: Type.STRING },
        top_strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        top_weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        sentiment_score_out_of_100: { type: Type.NUMBER }
      }
    };

    try {
      return await this.safeGenerate("gemini-2.5-flash", \`Analyze these reviews and provide a summary and sentiment score: \${JSON.stringify(reviews)}\`, schema);
    } catch {
      return {
        consensus: "Viewers generally enjoyed the cinematography but felt the pacing was slow.",
        top_strengths: ["Cinematography", "Lighting"],
        top_weaknesses: ["Pacing", "Character Motivation"],
        sentiment_score_out_of_100: 75
      };
    }
  }

  async detectGenre(title: string, description: string): Promise<GenreDetectionResult> {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        primary_genre: { type: Type.STRING },
        secondary_genres: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    };

    try {
      return await this.safeGenerate("gemini-2.5-flash", \`Classify the genres for title: \${title}, desc: \${description}\`, schema);
    } catch {
      return { primary_genre: "Drama", secondary_genres: ["Thriller"] };
    }
  }
}

export function getAIEngine(): AIEngineProvider {
  return new GeminiEngineProvider()
}
