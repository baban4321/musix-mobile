// Musix Mobile — Helpers (shared utilities)

// Clean HTML entities from titles
export function cleanTitle(title) {
  if (!title) return '';
  return title.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}

// Format seconds to "M:SS"
export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Format large numbers (e.g. 1.2M, 45K)
export function formatCount(val) {
  if (!val) return '';
  const str = String(val).replace(/,/g, '');
  const n = parseInt(str);
  if (isNaN(n)) return val;
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

// Get high-res image URL from JioSaavn
export function getHighResImage(url) {
  if (!url) return '';
  return url.replace('50x50', '500x500').replace('150x150', '500x500');
}

// Extract image URL from song data (handles array + string formats)
export function extractImageUrl(song) {
  if (!song) return '';
  const img = song.image;
  if (Array.isArray(img)) {
    const best = img[img.length - 1];
    return best?.link || best?.url || '';
  }
  if (typeof img === 'string' && img) return img;
  return song.imageFileUrl || song.squareImageUrl || '';
}

// Extract song title
export function extractSongTitle(song) {
  if (!song) return '';
  return song.title || song.name || song.header_desc || '';
}

// Extract artist name(s)
export function extractArtist(song) {
  if (!song) return '';
  const artists = song.moreInfo?.artistMap?.primaryArtists;
  if (artists?.length > 0) return artists.map((a) => a.name).join(', ');
  if (song.subtitle) return song.subtitle.split(' - ')[0];
  if (song.moreInfo?.primaryArtists) return song.moreInfo.primaryArtists;
  if (song.moreInfo?.music) return song.moreInfo.music;
  if (song.moreInfo?.singers) return song.moreInfo.singers;
  return '';
}

// Get greeting based on time of day
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

// Relative time formatting ("5m ago", "2h ago")
export function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
