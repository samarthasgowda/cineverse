import { createClient } from '@/lib/supabase/server'

export async function getTrendingVideos(limit = 10) {
  const supabase = await createClient()
  
  // Queries the public.trending_videos view created in Phase 3
  const { data, error } = await supabase
    .from('trending_videos')
    .select('*')
    .limit(limit)
    
  if (error) {
    console.error("Error fetching trending videos:", error)
    return []
  }
  
  return data
}

export async function getRecommendedTalent(role?: string, genre?: string, limit = 10) {
  const supabase = await createClient()
  
  let query = supabase
    .from('recommended_talent')
    .select('*')
    
  // In a real application, filtering by role/genre would involve joins
  // with user_roles and genre tags. This is simplified for demonstration.
  // The recommended_talent view already sorts by overall_score DESC.
  
  const { data, error } = await query.limit(limit)
  
  if (error) {
    console.error("Error fetching recommended talent:", error)
    return []
  }
  
  return data
}

export async function getViewerRecommendations(userId: string, limit = 10) {
  // A true collaborative filtering or embedding-based recommendation 
  // requires a vector database (e.g., pgvector) which compares the user's
  // recent highly-rated videos against the corpus.
  
  // For Phase 3, we fallback to trending if no personalization is available.
  return getTrendingVideos(limit)
}
