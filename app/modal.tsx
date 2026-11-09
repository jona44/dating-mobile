import { Brand } from '@/constants/theme';
import { Profile, profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function ModalScreen() {
  const { profileId } = useLocalSearchParams();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profileId) {
      loadProfile(profileId as string);
    }
  }, [profileId]);

  const loadProfile = async (id: string) => {
    try {
      const data = await profileService.getProfile(id);
      setProfile(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load profile');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const [isLiking, setIsLiking] = useState(false);
  const [showMatchOverlay, setShowMatchOverlay] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<Profile | null>(null);

  useEffect(() => {
    // Fetch current user profile to show 2 avatars in match overlay
    profileService.getMyProfile().then(setCurrentUserProfile).catch(console.error);
  }, []);

  const handleLike = async () => {
    if (!profile || isLiking) return;

    setIsLiking(true);
    try {
      const data = await profileService.likeProfile(profile.id);
      if (data.is_match) {
        setConversationId(data.conversation_id);
        setShowMatchOverlay(true);
      } else {
        router.back();
      }
    } catch (error: any) {
      console.error('Like error:', error);
      const message = error.response?.data?.detail || 'Failed to like back. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setIsLiking(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  if (!profile) return null;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: profile.profile_picture_url || 'https://via.placeholder.com/400' }}
            style={styles.image}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.gradient}
          >
            <Text style={styles.name}>{profile.display_name}, {profile.age}</Text>
            <Text style={styles.location}>
              <Ionicons name="location" size={16} color="#fff" />
              {profile.city || profile.location || 'Nearby'}
            </Text>
          </LinearGradient>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => router.back()}
          >
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{profile.bio || "No bio yet."}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Ionicons name="person-outline" size={18} color={Brand.primary} />
                <Text style={styles.detailText}>{profile.gender === 'male' ? 'Man' : 'Woman'}</Text>
              </View>
              {profile.height ? (
                <View style={styles.detailItem}>
                  <Ionicons name="resize-outline" size={18} color={Brand.primary} />
                  <Text style={styles.detailText}>{profile.height} cm</Text>
                </View>
              ) : null}
              {profile.nationality ? (
                <View style={styles.detailItem}>
                  <Ionicons name="flag-outline" size={18} color={Brand.primary} />
                  <Text style={styles.detailText}>{profile.nationality}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {profile.photos && profile.photos.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Gallery</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
                {profile.photos.map((photo, index) => (
                  <Image
                    key={index}
                    source={{ uri: (photo as any).image || (photo as any).image_url }}
                    style={styles.galleryImage}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.likeButton, isLiking ? styles.disabledButton : null]}
          onPress={handleLike}
          disabled={isLiking}
        >
          <LinearGradient
            colors={Brand.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.likeGradient}
          >
            {isLiking ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="heart" size={24} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.likeButtonText}>
                  {profile.gender === 'female' ? 'I like her too' : profile.gender === 'male' ? 'I like him too' : 'I like them too'}
                </Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Match Overlay */}
      {showMatchOverlay ? (
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={Brand.gradient}
            style={styles.matchOverlay}
          >
            <Text style={styles.matchTitle}>It&apos;s a Match!</Text>
            <Text style={styles.matchSubtitle}>You and {profile.display_name} liked each other.</Text>

            <View style={styles.matchAvatars}>
              <View style={styles.matchAvatarContainer}>
                <Image
                  source={{ uri: currentUserProfile?.profile_picture_url || 'https://via.placeholder.com/150' }}
                  style={styles.matchAvatar}
                />
              </View>
              <View style={styles.matchAvatarContainer}>
                <Image
                  source={{ uri: profile.profile_picture_url || 'https://via.placeholder.com/150' }}
                  style={styles.matchAvatar}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.matchButton}
              onPress={() => {
                setShowMatchOverlay(false);
                if (conversationId) {
                  router.replace(`/chat/${conversationId}` as any);
                } else {
                  router.replace('/(tabs)/matches');
                }
              }}
            >
              <Text style={styles.matchButtonText}>Send a Message</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.keepLookingButton}
              onPress={() => {
                setShowMatchOverlay(false);
                router.back();
              }}
            >
              <Text style={styles.keepLookingText}>Keep Looking</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: width,
    height: width * 1.2,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    justifyContent: 'flex-end',
    padding: 20,
  },
  name: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 5,
  },
  location: {
    fontSize: 16,
    color: '#eee',
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    color: '#333',
  },
  bio: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.primary + '10',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  likeButton: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  likeGradient: {
    flexDirection: 'row',
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  likeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  gallery: {
    marginTop: 10,
  },
  galleryImage: {
    width: 120,
    height: 160,
    borderRadius: 15,
    marginRight: 12,
    backgroundColor: '#f5f5f5',
  },
  matchOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  matchTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 10,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  matchSubtitle: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.9,
  },
  matchAvatars: {
    flexDirection: 'row',
    gap: -20, // Overlap effect
    marginBottom: 60,
  },
  matchAvatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  matchAvatar: {
    width: '100%',
    height: '100%',
  },
  matchButton: {
    backgroundColor: '#fff',
    width: '100%',
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  matchButtonText: {
    color: Brand.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  keepLookingButton: {
    width: '100%',
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keepLookingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
