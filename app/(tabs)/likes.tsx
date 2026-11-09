import { NativeAdGridCard } from '@/components/NativeAdGridCard';
import { Brand } from '@/constants/theme';
import api from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LikesScreen() {
    const [likes, setLikes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchLikes();
    }, []);

    const fetchLikes = async () => {
        try {
            const response = await api.get('likes/received/');
            const data = response.data;
            const rawLikes = Array.isArray(data) ? data : data.results || [];

            // Inject ads every 6 items
            const likesWithAds = [];
            for (let i = 0; i < rawLikes.length; i++) {
                likesWithAds.push(rawLikes[i]);
                if ((i + 1) % 6 === 0) {
                    likesWithAds.push({ id: `ad-${i}`, isAd: true });
                }
            }

            setLikes(likesWithAds);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchLikes();
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Brand.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Likes You</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{likes.filter(l => !l.isAd).length}</Text>
                </View>
            </View>

            <FlatList
                data={likes}
                numColumns={2}
                keyExtractor={(item) => item.id}
                onRefresh={handleRefresh}
                refreshing={isRefreshing}
                renderItem={({ item }) => {
                    if (item.isAd) {
                        return <NativeAdGridCard />;
                    }
                    return (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => router.push({ pathname: '/modal', params: { profileId: item.from_profile.id } })}
                        >
                            <Image
                                source={item.from_profile.profile_picture_url || require('@/assets/images/icon.png')}
                                style={styles.image}
                            />
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.7)']}
                                style={styles.cardGradient}
                            >
                                <Text style={styles.nameText}>{item.from_profile.display_name}, {item.from_profile.age}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    );
                }}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="heart-dislike-outline" size={60} color="#DDD" />
                        <Text style={styles.emptyText}>No likes yet. Keep swiping!</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    headerTitle: { fontSize: 28, fontWeight: '800' },
    badge: {
        backgroundColor: Brand.primary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    listContent: { padding: 10 },
    card: {
        flex: 1,
        margin: 8,
        height: 250,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
    },
    image: { width: '100%', height: '100%' },
    cardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 15,
        height: 80,
        justifyContent: 'flex-end',
    },
    nameText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100
    },
    emptyText: {
        marginTop: 15,
        fontSize: 16,
        color: '#999',
        textAlign: 'center'
    },
});
