import { createClient } from '@/lib/supabase/server'

// In a real application, this would use the @google/genai SDK
// import { GoogleGenAI } from '@google/genai'
// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export async function generateAIReviewSummary(videoId: string) {
  const supabase = await createClient()

  // 1. Fetch the last 50 reviews for the video
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('strengths, weaknesses, suggestions, overall_score')
    .eq('video_id', videoId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error || !reviews || reviews.length === 0) {
    return null;
  }

  // 2. Format the reviews for the AI prompt
  const reviewText = reviews.map(r => 
    \`Score: \${r.overall_score}\\nStrengths: \${r.strengths}\\nWeaknesses: \${r.weaknesses}\\nSuggestions: \${r.suggestions}\`
  ).join('\\n---\\n')

  const prompt = \`
    Analyze the following audience and industry reviews for a short film.
    Provide a JSON response with the following structure:
    {
      "audience_sentiment_score": Number (0-100),
      "strength_summary": String (1-2 sentences summarizing top praises),
      "weakness_summary": String (1-2 sentences summarizing top criticisms),
      "most_mentioned_improvements": Array of Strings (Top 3 specific suggestions)
    }

    Reviews:
    \${reviewText}
  \`

  try {
    /* 
    // REAL GEMINI CALL
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-pro',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    })
    
    const analysis = JSON.parse(response.text())
    */

    // MOCK RESPONSE FOR DEVELOPMENT
    const analysis = {
      audience_sentiment_score: 82.5,
      strength_summary: "The cinematography and lighting were universally praised as breathtaking and highly atmospheric.",
      weakness_summary: "Many viewers felt the second act dragged and the character motivations were slightly unclear.",
      most_mentioned_improvements: [
        "Tighten the editing in the middle sequence",
        "Explain the protagonist's backstory earlier",
        "Enhance dialogue audio clarity"
      ]
    }

    // 3. Upsert the result into ai_review_summaries
    await supabase
      .from('ai_review_summaries')
      .upsert({
        video_id: videoId,
        audience_sentiment_score: analysis.audience_sentiment_score,
        strength_summary: analysis.strength_summary,
        weakness_summary: analysis.weakness_summary,
        most_mentioned_improvements: analysis.most_mentioned_improvements,
        generated_at: new Date().toISOString()
      }, { onConflict: 'video_id' })

    return analysis

  } catch (err) {
    console.error("Failed to generate AI summary", err)
    return null
  }
}
