// Musix Mobile — Shared Stack Screens
// Contains all detail screens so they can be injected into multiple tab stacks
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AlbumDetailsScreen from '../screens/AlbumDetailsScreen';
import PlaylistDetailsScreen from '../screens/PlaylistDetailsScreen';
import ArtistDetailsScreen from '../screens/ArtistDetailsScreen';
import MixDetailsScreen from '../screens/MixDetailsScreen';
import ShowDetailsScreen from '../screens/ShowDetailsScreen';
import SongDetailsScreen from '../screens/SongDetailsScreen';
import LikedSongsScreen from '../screens/LikedSongsScreen';
import ListeningHistoryScreen from '../screens/ListeningHistoryScreen';
import UserPlaylistsScreen from '../screens/UserPlaylistsScreen';
import UserPlaylistDetailsScreen from '../screens/UserPlaylistDetailsScreen';

export const renderSharedScreens = (Stack) => {
  return (
    <>
      <Stack.Screen name="AlbumDetails" component={AlbumDetailsScreen} />
      <Stack.Screen name="PlaylistDetails" component={PlaylistDetailsScreen} />
      <Stack.Screen name="ArtistDetails" component={ArtistDetailsScreen} />
      <Stack.Screen name="MixDetails" component={MixDetailsScreen} />
      <Stack.Screen name="ShowDetails" component={ShowDetailsScreen} />
      <Stack.Screen name="SongDetails" component={SongDetailsScreen} />
      <Stack.Screen name="LikedSongs" component={LikedSongsScreen} />
      <Stack.Screen name="ListeningHistory" component={ListeningHistoryScreen} />
      <Stack.Screen name="UserPlaylists" component={UserPlaylistsScreen} />
      <Stack.Screen name="UserPlaylistDetails" component={UserPlaylistDetailsScreen} />
    </>
  );
};
