import { ReportModal } from '@/components/ReportModal';
import { Brand } from '@/constants/theme';
import { Profile, profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function UserProfileScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reportModalVisible, setReportModalVisible] = useState(false);

    useEffect(() => {
        if (id) {
            loadProfile(id as string);
        }
    }, [id]);

    const loadProfile = async (userId: string) => {
        try {
            const data = await profileService.getProfile(userId);
            setProfile(data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Could not load profile');
            router.back();
        } finally {
            setIsLoading(false);
        }
    };

    const handleLike = async () => {
        if (!profile) return;
        try {
            await profileService.likeProfile(profile.id);
            Alert.alert('Liked', `You liked ${profile.display_name}!`, [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDislike = async () => {
        if (!profile) return;
        try {
            await profileService.dislikeProfile(profile.id);
            router.back();
        } catch (error) {
            console.error(error);
        }
    };

    if (isLoading || !profile) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Brand.primary} />
            </View>
        );
    }

    const photos = profile.photos || [];
    const allPhotos = profile.profile_picture_url
        ? [{ id: 'main', image: profile.profile_picture_url }, ...photos]
        : photos;

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Main Image Header */}
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: profile.profile_picture_url || 'https://via.placeholder.com/400' }}
                        style={styles.mainImage}
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.gradient}
                    >
                        <View style={styles.headerInfo}>
                            <Text style={styles.name}>{profile.display_name}, {profile.age}</Text>
                            <Text style={styles.location}>
                                <Ionicons name="location" size={16} color="#fff" /> {profile.city || profile.location}
                            </Text>
                        </View>
                    </LinearGradient>

                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reportButton} onPress={() => setReportModalVisible(true)}>
                        <Ionicons name="flag-outline" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Bio Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About {profile.display_name}</Text>
                    <Text style={styles.bio}>{profile.bio || "No bio yet."}</Text>
                </View>

                {/* Details Grid */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Details</Text>
                    <View style={styles.detailsGrid}>
                        {profile.height && (
                            <View style={styles.detailItem}>
                                <Ionicons name="resize" size={20} color="#666" />
                                <Text style={styles.detailText}>{profile.height} cm</Text>
                            </View>
                        )}
                        {profile.nationality && (
                            <View style={styles.detailItem}>
                                <Ionicons name="flag" size={20} color="#666" />
                                <Text style={styles.detailText}>{profile.nationality}</Text>
                            </View>
                        )}
                        {profile.ethnicity && profile.ethnicity !== 'any' && (
                            <View style={styles.detailItem}>
                                <Ionicons name="people" size={20} color="#666" />
                                <Text style={styles.detailText}>{profile.ethnicity}</Text>
                            </View>
                        )}
                        <View style={styles.detailItem}>
                            <Ionicons name={profile.gender === 'male' ? 'male' : 'female'} size={20} color="#666" />
                            <Text style={styles.detailText}>{profile.gender === 'male' ? 'Man' : 'Woman'}</Text>
                        </View>
                        {profile.smoking && (
                            <View style={styles.detailItem}>
                                <Ionicons name="flame" size={20} color="#666" />
                                <Text style={styles.detailText}>{profile.smoking}</Text>
                            </View>
                        )}
                        {profile.drinking && (
                            <View style={styles.detailItem}>
                                <Ionicons name="wine" size={20} color="#666" />
                                <Text style={styles.detailText}>{profile.drinking}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Gallery */}
                {photos.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Gallery</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
                            {photos.map((photo, index) => (
                                <Image
                                    key={index}
                                    source={{ uri: (photo as any).image || (photo as any).image_url }}
                                    style={styles.galleryImage}
                                />
                            ))}
                        </ScrollView>
                    </View>
                )}
                {/* Report & Safety */}
                <TouchableOpacity
                    style={styles.reportLink}
                    onPress={() => setReportModalVisible(true)}
                >
                    <Ionicons name="flag-outline" size={16} color="#DC2626" />
                    <Text style={styles.reportLinkText}>
                        Report or Block {profile.display_name || 'User'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>

            <ReportModal
                visible={reportModalVisible}
                onClose={() => setReportModalVisible(false)}
                profileId={profile.id}
                profileName={profile.display_name}
                onReported={(blocked) => {
                    if (blocked) router.back();
                }}
            />

            {/* Bottom Actions */}
            <View style={styles.bottomBar}>
                <TouchableOpacity style={[styles.actionBtn, styles.dislikeBtn]} onPress={handleDislike}>
                    <Ionicons name="close" size={35} color={Brand.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={handleLike}>
                    <Ionicons name="heart" size={35} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    imageContainer: { width: width, height: width * 1.25, position: 'relative' },
    mainImage: { width: '100%', height: '100%' },
    gradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', justifyContent: 'flex-end', padding: 20 },
    headerInfo: { gap: 5 },
    name: { fontSize: 32, fontWeight: '800', color: '#fff' },
    location: { fontSize: 16, color: '#eee', fontWeight: '600' },
    backButton: { position: 'absolute', top: 50, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
    reportButton: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
    reportLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 16, marginBottom: 10 },
    reportLinkText: { fontSize: 14, fontWeight: '600', color: '#DC2626' },

    section: { padding: 20 },
    sectionTitle: { fontSize: 20, fontWeight: '700', marginBottom: 10, color: '#333' },
    bio: { fontSize: 16, color: '#555', lineHeight: 24 },

    detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
    detailItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, gap: 8 },
    detailText: { fontSize: 15, fontWeight: '600', color: '#444' },

    gallery: { marginTop: 10 },
    galleryImage: { width: 120, height: 160, borderRadius: 10, marginRight: 10 },

    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(255,255,255,0.9)',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 15,
        gap: 40,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    actionBtn: {
        width: 65,
        height: 65,
        borderRadius: 32.5,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
    },
    dislikeBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: Brand.primary },
    likeBtn: { backgroundColor: Brand.primary },
});
