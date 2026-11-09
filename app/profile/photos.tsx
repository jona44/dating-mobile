import { Brand } from '@/constants/theme';
import { Profile, profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActionSheetIOS, ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ManagePhotosScreen() {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

    useEffect(() => {
        loadPhotos();
    }, []);

    const loadPhotos = async () => {
        try {
            const data = await profileService.getMyProfile();
            setProfile(data);
        } catch (error) {
            console.error('Failed to load photos', error);
            Alert.alert('Error', 'Could not load your photos');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePhotoAction = async (index: number) => {
        // Index 0 is Main Profile Picture
        // Index 1-5 are Additional Photos

        const isMain = index === 0;
        const currentPhoto = getPhotoAtIndex(index);

        if (currentPhoto) {
            // Options: Replace or Delete (if not main)
            const options = isMain
                ? ['Current Main Photo', 'Replace Photo', 'Cancel']
                : ['Replace Photo', 'Delete Photo', 'Cancel'];
            const destructiveButtonIndex = isMain ? undefined : 1;
            const cancelButtonIndex = 2;

            if (Platform.OS === 'ios') {
                ActionSheetIOS.showActionSheetWithOptions(
                    {
                        options,
                        destructiveButtonIndex,
                        cancelButtonIndex,
                    },
                    (buttonIndex) => {
                        if (buttonIndex === (isMain ? 1 : 0)) pickAndUpload(index);
                        if (!isMain && buttonIndex === 1) handleDelete(currentPhoto);
                    }
                );
            } else {
                Alert.alert(
                    'Manage Photo',
                    'Choose an action',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        !isMain ? { text: 'Delete', style: 'destructive', onPress: () => handleDelete(currentPhoto) } : null,
                        { text: 'Replace', onPress: () => pickAndUpload(index) },
                    ].filter(Boolean) as any
                );
            }
        } else {
            // Add new photo
            pickAndUpload(index);
        }
    };

    const pickAndUpload = async (index: number) => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            // Disable editing on Android to prevent the native cropper from blocking the UI
            allowsEditing: Platform.OS !== 'android',
            aspect: index === 0 ? [1, 1] : [4, 5],
            quality: 0.8,
        });

        if (!result.canceled) {
            setUploadingIndex(index);
            try {
                const uri = result.assets[0].uri;
                if (index === 0) {
                    // Update Main
                    const updated = await profileService.uploadProfilePicture(uri);
                    setProfile(updated);
                } else {
                    // Update Additional
                    // If replacing, we should delete old one first if logic demands, 
                    // but for now let's just add (since we don't have "replace" API for additional, only delete/add)
                    const current = getPhotoAtIndex(index);
                    if (current && 'id' in current) {
                        await profileService.deletePhoto(current.id);
                    }
                    await profileService.addAdditionalPhoto(uri);
                    // Refresh profile to get new IDs/Order
                    const updated = await profileService.getMyProfile();
                    setProfile(updated);
                }
            } catch (error) {
                console.error(error);
                Alert.alert('Error', 'Failed to upload photo');
            } finally {
                setUploadingIndex(null);
            }
        }
    };

    const handleDelete = async (photo: any) => {
        setUploadingIndex(-1); // Global loading for delete
        try {
            await profileService.deletePhoto(photo.id);
            const updated = await profileService.getMyProfile();
            setProfile(updated);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to delete photo');
        } finally {
            setUploadingIndex(null);
        }
    };

    const getPhotoAtIndex = (index: number) => {
        if (!profile) return null;
        if (index === 0) return profile.profile_picture_url ? { uri: profile.profile_picture_url } : null;

        // Photos array from backend (profile.photos)
        // We assume they are ordered or we map them.
        // Let's just use the array index for simplicity since we don't have drag-drop sorting yet.
        const photos = profile.photos || [];
        return photos[index - 1] || null;
    };

    const renderPhotoBox = (index: number) => {
        const photo = getPhotoAtIndex(index);
        // Safely extract the image URL from various possible shapes
        const imageUrl = photo ? ((photo as any).uri || (photo as any).image_url || (photo as any).image) : null;
        const isMain = index === 0;
        const loading = uploadingIndex === index || uploadingIndex === -1;

        return (
            <TouchableOpacity
                key={index}
                style={[styles.photoBox, isMain && styles.mainPhotoBox]}
                onPress={() => handlePhotoAction(index)}
                disabled={loading}
            >
                {imageUrl ? (
                    <View style={styles.imageWrapper}>
                        <Image source={{ uri: imageUrl }} style={styles.image} />
                        {isMain && (
                            <View style={styles.mainBadge}>
                                <Text style={styles.mainBadgeText}>MAIN</Text>
                            </View>
                        )}
                        {loading && uploadingIndex === index && (
                            <View style={styles.overlay}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        )}
                    </View>
                ) : (
                    <View style={styles.placeholder}>
                        <Ionicons name="add" size={32} color="rgba(0,0,0,0.2)" />
                        <Text style={styles.placeholderText}>{isMain ? 'Main' : 'Add'}</Text>
                        {loading && uploadingIndex === index && (
                            <View style={styles.overlay}>
                                <ActivityIndicator color={Brand.primary} />
                            </View>
                        )}
                    </View>
                )}
                {/* Visual "Edit" indicator */}
                {imageUrl && !loading && (
                    <View style={styles.editIcon}>
                        <Ionicons name="pencil" size={12} color="#fff" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Manage Photos</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.subtitle}>
                    Add up to 6 photos to your profile.
                </Text>

                <View style={styles.grid}>
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                        <View key={index} style={styles.gridItem}>
                            {renderPhotoBox(index)}
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backButton: { padding: 5 },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    content: { padding: 20 },
    subtitle: { fontSize: 14, color: '#666', marginBottom: 20, textAlign: 'center' },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -5,
    },
    gridItem: {
        width: '33.33%',
        padding: 5,
    },
    photoBox: {
        width: '100%',
        aspectRatio: 0.8, // Portrait aspect ratio looks better for dating profiles
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    mainPhotoBox: {
        borderColor: Brand.primary,
        borderWidth: 2,
    },
    imageWrapper: { flex: 1, position: 'relative' },
    image: { flex: 1 },
    placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    placeholderText: { color: 'rgba(0,0,0,0.3)', fontSize: 12, fontWeight: '600' },
    mainBadge: {
        position: 'absolute',
        bottom: 10,
        left: 10,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    mainBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
    editIcon: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(0,0,0,0.5)',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        ...(StyleSheet.absoluteFill as any),
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    }
});
