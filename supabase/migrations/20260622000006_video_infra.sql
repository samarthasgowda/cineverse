alter table public.videos 
add column mux_asset_id text,
add column mux_playback_id text,
add column processing_status text default 'pending';

CREATE INDEX IF NOT EXISTS idx_videos_status ON public.videos(processing_status);
CREATE INDEX IF NOT EXISTS idx_videos_mux_asset ON public.videos(mux_asset_id);
