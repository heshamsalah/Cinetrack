import axios from 'axios';
import { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  useEffect(() => {
    axios
      .get('https://api.themoviedb.org/3/movie/popular', {
        params: { api_key: process.env.EXPO_PUBLIC_TMDB_KEY },
      })
      .then((res) => console.log(res.data));
  }, []);

  return (
    <ThemedView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText type="title">Home</ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}
