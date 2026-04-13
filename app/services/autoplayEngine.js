// Musix Mobile — Autoplay Engine
// Direct port from web — weighted recommendation system
import {
  getSongRecommendations,
  getRadioFeatured,
  getTrendingSongs,
  getArtistTopSongs,
} from './api';

const getPrimaryArtistId = (song) => {
  if (song?.moreInfo?.artistMap?.primaryArtists?.length > 0) {
    return song.moreInfo.artistMap.primaryArtists[0].id;
  }
  return null;
};

const EXPLORATION_RATE = 0.3; // 30% discovery, 70% relevant

export const fetchRecommendations = async (currentSong, history = []) => {
  if (!currentSong) return [];

  const songId = currentSong.id;
  const artistId = getPrimaryArtistId(currentSong);

  const promises = [
    getSongRecommendations(songId).catch(() => []),
    getRadioFeatured(songId, artistId).catch(() => []),
    getTrendingSongs().catch(() => []),
  ];

  if (artistId) {
    promises.push(getArtistTopSongs(artistId, songId).catch(() => []));
  } else {
    promises.push(Promise.resolve([]));
  }

  const [songRecs = [], radioRecs = [], trendingRecs = [], artistRecs = []] =
    await Promise.all(promises);

  const pool = new Map();

  const addItems = (items, scoreBonus, source) => {
    const list = items?.list || items?.songs || items || [];
    if (!Array.isArray(list)) return;

    list.forEach((song) => {
      if (song.id === songId) return;

      const currentScore = pool.get(song.id)?.score || 0;
      let newScore = currentScore + scoreBonus;

      if (song.type && song.type !== 'song') return;

      const songArtistId = getPrimaryArtistId(song);
      if (songArtistId === artistId) newScore += 5;
      if (song.language === currentSong.language) newScore += 3;

      if (songArtistId) {
        const recentArtists = history.slice(-3).map((h) => h.artistId);
        if (recentArtists.includes(songArtistId)) {
          newScore -= 50;
        }
      }

      const alreadyPlayed = history.find((h) => h.songId === song.id);
      if (alreadyPlayed) {
        newScore -= 100;
      }

      pool.set(song.id, {
        data: song,
        score: newScore,
        source: pool.get(song.id)?.source || source,
      });
    });
  };

  addItems(radioRecs, 6, 'radio');
  addItems(songRecs, 4, 'recommendation');
  addItems(artistRecs, 3, 'artist');
  addItems(trendingRecs, 2, 'trending');

  let rankedQueue = Array.from(pool.values())
    .filter((item) => item.score > -10)
    .sort((a, b) => b.score - a.score);

  const finalQueue = [];

  while (rankedQueue.length > 0) {
    const r = Math.random();
    if (r > EXPLORATION_RATE) {
      finalQueue.push(rankedQueue.shift().data);
    } else {
      const poolSize = Math.max(1, Math.floor(rankedQueue.length * 0.3));
      const randomIndex = Math.floor(Math.random() * poolSize);
      const selected = rankedQueue.splice(randomIndex, 1)[0];
      finalQueue.push(selected.data);
    }
  }

  return finalQueue;
};
