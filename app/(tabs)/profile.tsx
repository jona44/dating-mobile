import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    const { user, logout, updateUser } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const data = await profileService.getMyProfile();
            setProfile(data);
            // Sync with context in case it changed elsewhere
            updateUser({
                display_name: data.display_name,
                is_complete: data.is_complete,
                profile_picture_url: data.profile_picture_url,
            });
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditPicture = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: Platform.OS !== 'android',
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setIsUploading(true);
            try {
                const updatedProfile = await profileService.uploadProfilePicture(result.assets[0].uri);
                setProfile(updatedProfile);
                updateUser({
                    profile_picture_url: updatedProfile.profile_picture_url,
                });
                Alert.alert('Success', 'Profile picture updated successfully');
            } catch (error) {
                console.error(error);
                Alert.alert('Error', 'Failed to upload image. Please try again.');
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleLogout = async () => {
        console.log('Logout initiated...');

        const performLogout = async () => {
            try {
                console.log('Calling authContext logout...');
                await logout();
                console.log('AuthContext logout complete, navigating to login...');
                router.replace('/login');
            } catch (err) {
                console.error('Logout navigation error:', err);
                // Fallback navigation
                router.replace('/login' as any);
            }
        };

        if (Platform.OS === 'web') {
            // Bypass alert on web for immediate logout
            await performLogout();
        } else {
            Alert.alert('Log Out', 'Are you sure you want to log out?', [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Log Out',
                    style: 'destructive',
                    onPress: performLogout
                }
            ]);
        }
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
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <TouchableOpacity onPress={() => router.push('/profile/settings')}>
                        <Ionicons name="settings-sharp" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                <View style={styles.profileSection}>
                    <View style={styles.imageContainer}>
                        <Image
                            source={profile?.profile_picture_url || require('@/assets/images/icon.png')}
                            style={styles.profileImage}
                        />
                        {isUploading && (
                            <View style={[styles.profileImage, styles.uploadOverlay]}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        )}
                        <TouchableOpacity style={styles.editBadge} onPress={handleEditPicture} disabled={isUploading}>
                            <Ionicons name="camera" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.nameText}>{profile?.display_name || user?.display_name}, {profile?.age || '?'}</Text>
                    <Text style={styles.locationText}>
                        <Ionicons name="location" size={14} color="#666" /> {profile?.city || 'Add Location'}
                    </Text>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{profile?.profile_completeness || 0}%</Text>
                        <Text style={styles.statLabel}>Complete</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{profile?.matches_count || 0}</Text>
                        <Text style={styles.statLabel}>Matches</Text>
                    </View>
                </View>

                <View style={styles.menuContainer}>
                    <MenuButton icon="person" label="Edit Profile" onPress={() => router.push('/profile/edit')} />
                    <MenuButton icon="images" label="Manage Photos" onPress={() => router.push('/profile/photos')} />
                    <MenuButton icon="options" label="Match Preferences" onPress={() => router.push('/profile/preferences')} />
                    <MenuButton icon="shield-checkmark" label="Safety Center" onPress={() => router.push('/profile/safety')} />
                    <MenuButton icon="help-circle" label="Help & Support" onPress={() => router.push('/profile/help')} />
                    <MenuButton icon="log-out" label="Log Out" onPress={handleLogout} color={Brand.primary} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const MenuButton = ({ icon, label, onPress, color = '#000' }: any) => (
    <TouchableOpacity style={styles.menuButton} onPress={onPress}>
        <View style={styles.menuIconContainer}>
            <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={[styles.menuLabel, { color }]}>{label}</Text>
        <Ionicons name="chevron-forward" size={20} color="#CCC" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: { fontSize: 28, fontWeight: '800' },
    profileSection: { alignItems: 'center', marginTop: 20 },
    imageContainer: { position: 'relative' },
    profileImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#fff' },
    uploadOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 0,
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: Brand.primary,
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    nameText: { fontSize: 24, fontWeight: '700', marginTop: 15 },
    locationText: { fontSize: 16, color: '#666', marginTop: 5 },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: '#f9f9f9',
        marginHorizontal: 20,
        marginTop: 30,
        borderRadius: 20,
        padding: 20,
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    statItem: { alignItems: 'center' },
    statNumber: { fontSize: 20, fontWeight: '800', color: Brand.primary },
    statLabel: { fontSize: 13, color: '#666', marginTop: 4 },
    statDivider: { width: 1, height: 30, backgroundColor: '#DDD' },
    menuContainer: { marginTop: 30, paddingHorizontal: 10 },
    menuButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
    },
    menuIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    menuLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
});
