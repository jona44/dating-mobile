import { NativeAdCard } from '@/components/NativeAdCard';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Profile, profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = CARD_WIDTH * 1.4;

export default function DiscoveryScreen() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfiles = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const data = await profileService.getDiscoveryProfiles();
      // Handle both direct array and paginated response { results: [] }
      const profileList = Array.isArray(data) ? data : (data as any)?.results || [];
      setProfiles(profileList);
    } catch (err: any) {
      console.error('Failed to fetch profiles:', err);
      setError('Could not load profiles. Please try again later.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Guard: Only fetch profiles if user is logged in
    if (!user) {
      return;
    }

    if (!user.is_complete) {
      const step = Math.max(1, user.onboarding_step || 1);
      router.replace(`/onboarding/step${step}` as any);
      return;
    }
    fetchProfiles();
  }, [user]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchProfiles(true);
  };

  const handleLike = async (id: string) => {
    try {
      await profileService.likeProfile(id);
      // Remove liked profile from local state
      setProfiles(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handleDislike = async (id: string) => {
    try {
      await profileService.dislikeProfile(id);
      // Remove disliked profile from local state
      setProfiles(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('Dislike failed:', err);
    }
  };

  if (isLoading && !isRefreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discovery</Text>
        <TouchableOpacity style={styles.filterButton} onPress={() => fetchProfiles()}>
          <Ionicons name="refresh-outline" size={24} color={Brand.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={Brand.primary} />
        }
      >
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {profiles.length === 0 && !isLoading && !error ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-dislike-outline" size={80} color="#DDD" />
            <Text style={styles.emptyText}>No profiles found in your area.</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => fetchProfiles()}>
              <Text style={styles.retryButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          profiles.map((profile, index) => (
            <React.Fragment key={profile.id}>
              {/* Inject an ad card every 4 items (starting after the 4th) */}
              {index > 0 && index % 4 === 0 && <NativeAdCard key={`ad-${index}`} />}

              <View style={styles.cardContainer}>
                <View style={styles.card}>
                  <Image
                    source={profile.profile_picture_url ? { uri: profile.profile_picture_url } : require('@/assets/images/profile-1.png')}
                    style={styles.cardImage}
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.cardGradient}
                  >
                    <View style={styles.infoContainer}>
                      <Text style={styles.nameText}>
                        {profile.display_name || 'User'}
                      </Text>
                      <Text style={styles.distanceText}>{profile.city || profile.location || 'Nearby'}</Text>
                    </View>
                  </LinearGradient>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.dislikeButton]}
                    onPress={() => handleDislike(profile.id)}
                  >
                    <Ionicons name="close" size={30} color={Brand.primary} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.viewButton]}
                    onPress={() => router.push(`/users/${profile.id}`)}
                  >
                    <Ionicons name="eye" size={30} color="#4B9FFF" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.likeButton]}
                    onPress={() => handleLike(profile.id)}
                  >
                    <Ionicons name="heart" size={30} color="#00C853" />
                  </TouchableOpacity>
                </View>
              </View>
            </React.Fragment>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000',
  },
  filterButton: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  scrollContent: {
    paddingBottom: 100,
    alignItems: 'center',
  },
  cardContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    justifyContent: 'flex-end',
    padding: 20,
  },
  infoContainer: {
    gap: 4,
  },
  nameText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  distanceText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
    marginTop: -30,
    zIndex: 1,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  likeButton: {
    borderWidth: 1,
    borderColor: 'rgba(0, 200, 83, 0.1)',
  },
  dislikeButton: {
    borderWidth: 1,
    borderColor: 'rgba(255, 75, 75, 0.1)',
  },
  viewButton: {
    borderWidth: 1,
    borderColor: 'rgba(75, 159, 255, 0.1)',
    transform: [{ scale: 0.9 }], // Slightly smaller or just distinct style
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  errorContainer: {
    padding: 20,
    backgroundColor: '#FFE5E5',
    margin: 20,
    borderRadius: 15,
  },
  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 20,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: Brand.primary,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
