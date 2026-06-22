import { createClient } from '@/lib/supabase/server'

export interface TalentSearchFilters {
  query?: string;
  roles?: string[];
  verificationLevel?: string[];
  minScore?: number;
  availableOnly?: boolean;
}

export interface CastingSearchFilters {
  query?: string;
  roleNames?: string[];
  locations?: string[];
  experienceLevel?: string;
}

export interface SearchProvider {
  searchTalent(filters: TalentSearchFilters): Promise<any[]>;
  searchCastingCalls(filters: CastingSearchFilters): Promise<any[]>;
}

export class SupabaseSearchProvider implements SearchProvider {
  async searchTalent(filters: TalentSearchFilters): Promise<any[]> {
    const supabase = await createClient()
    
    // In production, this would query a materialized view or perform complex joins.
    // We mock the structure here as a placeholder for the Supabase implementation.
    let query = supabase.from('users').select('*, portfolios(*), talent_discovery_scores(*)')
    
    if (filters.query) {
      query = query.ilike('full_name', \`%\${filters.query}%\`)
    }
    
    // ... apply other filters like roles, verificationLevel using Supabase syntax
    
    const { data, error } = await query
    if (error) {
      console.error("Supabase search error:", error)
      return []
    }
    return data
  }

  async searchCastingCalls(filters: CastingSearchFilters): Promise<any[]> {
    const supabase = await createClient()
    
    let query = supabase.from('casting_calls').select('*').eq('status', 'Open')
    
    if (filters.query) {
      query = query.ilike('title', \`%\${filters.query}%\`)
    }
    
    const { data, error } = await query
    if (error) {
      console.error("Supabase search error:", error)
      return []
    }
    return data
  }
}

// Factory function to get the current search provider
// This makes it trivial to swap to Algolia in the future:
// return new AlgoliaSearchProvider()
export function getSearchProvider(): SearchProvider {
  return new SupabaseSearchProvider()
}
