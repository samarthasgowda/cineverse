import { createClient } from '@/lib/supabase/server'

export interface FeedActivity {
  id: string;
  type: 'NEW_UPLOAD' | 'NEW_REVIEW' | 'VERIFICATION_MILESTONE';
  actorId: string;
  actorName: string;
  actorAvatar: string;
  targetId: string;
  targetTitle: string;
  timestamp: string;
  metadata?: any;
}

/**
 * Generates an aggregated activity feed for a user based on who they follow.
 */
export async function getFollowingFeed(userId: string, limit = 20): Promise<FeedActivity[]> {
  const supabase = await createClient()

  // 1. Get the list of UUIDs the user is following
  const { data: following, error: followError } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', userId)

  if (followError || !following || following.length === 0) {
    return []
  }

  const followingIds = following.map(f => f.following_id)

  // 2. Fetch recent uploads by followed users
  // Note: In production, this logic should be handled by a materialized view 
  // or a fan-out architecture in Redis for sub-millisecond feed generation.
  // We mock the unified query here for Phase 4.5.
  
  const { data: recentUploads, error: uploadError } = await supabase
    .from('videos')
    .select('*, uploader:users(full_name, id, profile_photo_url)')
    .in('uploader_id', followingIds)
    .order('uploaded_at', { ascending: false })
    .limit(limit)

  if (uploadError || !recentUploads) {
    return []
  }

  // 3. Map to generic FeedActivity interface
  const feed: FeedActivity[] = recentUploads.map(video => ({
    id: \`upload-\${video.id}\`,
    type: 'NEW_UPLOAD',
    actorId: video.uploader.id,
    actorName: video.uploader.full_name,
    actorAvatar: video.uploader.profile_photo_url || '',
    targetId: video.id,
    targetTitle: video.title,
    timestamp: video.uploaded_at,
    metadata: {
      thumbnail: video.thumbnail_url,
      genre: video.genre,
      contentType: video.content_type
    }
  }))

  return feed
}

/**
 * Handles toggling a follow relationship
 */
export async function toggleFollow(followerId: string, followingId: string, isFollowing: boolean) {
  const supabase = await createClient()

  if (isFollowing) {
    return await supabase
      .from('follows')
      .delete()
      .match({ follower_id: followerId, following_id: followingId })
  } else {
    return await supabase
      .from('follows')
      .insert({ follower_id: followerId, following_id: followingId })
  }
}
