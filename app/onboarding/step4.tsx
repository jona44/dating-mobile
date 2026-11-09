import { APP_VARIANT, Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function OnboardingStep4() {
    const { updateUser } = useAuth();
    const insets = useSafeAreaInsets();
    const [bio, setBio] = useState('');
    const [location, setLocation] = useState('');
    const [images, setImages] = useState<(string | null)[]>([null, null, null, null, null, null]);
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    const pickImage = async (index: number) => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            // Disable editing on Android to prevent the native cropper from blocking the UI
            allowsEditing: Platform.OS !== 'android',
            aspect: [4, 5],
            quality: 0.8,
        });

        if (!result.canceled) {
            const newImages = [...images];
            newImages[index] = result.assets[0].uri;
            setImages(newImages);
        }
    };

    const handleFinish = async () => {
        if (!images[0]) {
            Alert.alert('Profile Photo Required', 'Please add at least the first photo as your main profile picture.');
            return;
        }

        if (bio.length < 10) {
            Alert.alert('Bio too short', 'Please write a bit more about yourself.');
            return;
        }

        setIsLoading(true);
        try {
            // 1. Update Bio & Location and mark complete
            let profile = await profileService.updateOnboarding(4, {
                bio,
                location,
                is_complete: true
            });

            // 2. Upload Main Profile Picture
            const mainImage = images[0];
            if (mainImage) {
                profile = await profileService.uploadProfilePicture(mainImage);
            }

            // 3. Upload Additional Photos
            for (let i = 1; i < images.length; i++) {
                const imgUri = images[i];
                if (imgUri) {
                    await profileService.addAdditionalPhoto(imgUri);
                }
            }

            await updateUser({
                is_complete: profile.is_complete,
                onboarding_step: profile.onboarding_step,
                display_name: profile.display_name,
                profile_picture_url: profile.profile_picture_url
            });

            if (Platform.OS === 'web') {
                router.replace('/(tabs)');
            } else {
                Alert.alert('Welcome!', 'Your profile is ready. Let\'s find your match!', [
                    { text: 'Let\'s Go!', onPress: () => router.replace('/(tabs)') }
                ]);
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to complete onboarding. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={Brand.gradient} style={styles.background}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <ScrollView
                        contentContainerStyle={styles.content}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                                <Ionicons name="chevron-back" size={24} color="#fff" />
                            </TouchableOpacity>
                            <View style={styles.progressHeader}>
                                <View style={styles.progressContainer}>
                                    <View style={[styles.progressBar, { width: '100%' }]} />
                                </View>
                                <Text style={styles.stepText}>Step {APP_VARIANT === 'general' ? '3 of 3' : '4 of 4'}</Text>
                            </View>
                        </View>

                        <Text style={styles.title}>Show yourself</Text>
                        <Text style={styles.subtitle}>Add photos and a bio to express who you are.</Text>

                        <View style={styles.form}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Profile Photos</Text>
                                <View style={styles.photoGrid}>
                                    {images.map((img, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={[styles.photoBox, index === 0 && styles.mainPhotoBox]}
                                            onPress={() => pickImage(index)}
                                        >
                                            {img ? (
                                                <View style={styles.imageWrapper}>
                                                    <Image source={{ uri: img }} style={styles.image} />
                                                    {index === 0 && (
                                                        <View style={styles.mainBadge}>
                                                            <Text style={styles.mainBadgeText}>MAIN</Text>
                                                        </View>
                                                    )}
                                                    <TouchableOpacity
                                                        style={styles.removeBtn}
                                                        onPress={() => {
                                                            const newImages = [...images];
                                                            newImages[index] = null;
                                                            setImages(newImages);
                                                        }}
                                                    >
                                                        <Ionicons name="close-circle" size={24} color={Brand.primary} />
                                                    </TouchableOpacity>
                                                </View>
                                            ) : (
                                                <View style={styles.placeholder}>
                                                    <Ionicons name="camera-outline" size={32} color="rgba(255,255,255,0.4)" />
                                                    {index === 0 && <Text style={styles.placeholderText}>Add Profile</Text>}
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Bio</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Tell others about yourself..."
                                    placeholderTextColor="rgba(255,255,255,0.5)"
                                    value={bio}
                                    onChangeText={setBio}
                                    multiline
                                    numberOfLines={5}
                                />
                                <Text style={styles.charCount}>{bio.length} characters</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Location (Optional)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. Harare, Zimbabwe"
                                    placeholderTextColor="rgba(255,255,255,0.5)"
                                    value={location}
                                    onChangeText={setLocation}
                                />
                            </View>
                        </View>

                        <View style={{ height: 100 }} />
                    </ScrollView>

                    <View style={[styles.footer, { paddingBottom: (Platform.OS === 'ios' ? 20 : 20) + insets.bottom }]}>
                        <TouchableOpacity
                            style={[styles.nextButton, isLoading && styles.disabledButton]}
                            onPress={handleFinish}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={Brand.primary} />
                            ) : (
                                <>
                                    <Text style={styles.nextButtonText}>Finish Setup</Text>
                                    <Ionicons name="checkmark-circle" size={24} color={Brand.primary} />
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    background: { flex: 1 },
    header: { marginBottom: 30, flexDirection: 'row', alignItems: 'center', gap: 15 },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    progressHeader: { flex: 1 },
    progressContainer: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressBar: { height: '100%', backgroundColor: '#fff' },
    stepText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600' },
    content: { padding: 30 },
    title: { fontSize: 32, fontWeight: '800', color: '#fff', marginBottom: 10 },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 40 },
    form: { gap: 30 },
    label: { color: '#fff', fontSize: 18, fontWeight: '700' },
    photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    photoBox: {
        width: '30%',
        aspectRatio: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        overflow: 'hidden',
    },
    mainPhotoBox: {
        width: '100%',
        aspectRatio: 1.2,
        borderColor: '#fff',
        borderWidth: 2,
    },
    imageWrapper: { flex: 1 },
    image: { flex: 1 },
    removeBtn: { position: 'absolute', top: 5, right: 5, backgroundColor: '#fff', borderRadius: 12 },
    mainBadge: {
        position: 'absolute',
        bottom: 10,
        left: 10,
        backgroundColor: Brand.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 5,
    },
    mainBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
    placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
    placeholderText: { color: 'rgba(255,255,255,0.4)', fontSize: 14, fontWeight: '600' },
    inputGroup: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: 16,
        paddingHorizontal: 30,
        marginHorizontal: -30,
        gap: 10,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        height: 55,
        paddingHorizontal: 20,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    textArea: { height: 120, paddingTop: 15, textAlignVertical: 'top' },
    charCount: { color: 'rgba(255,255,255,0.5)', fontSize: 12, textAlign: 'right' },
    footer: {
        paddingHorizontal: 30,
        paddingBottom: Platform.OS === 'ios' ? 20 : 30,
        paddingTop: 10,
        backgroundColor: 'transparent',
    },
    nextButton: {
        backgroundColor: '#fff',
        height: 65,
        borderRadius: 35,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    disabledButton: { opacity: 0.5 },
    nextButtonText: { color: Brand.primary, fontSize: 20, fontWeight: '800' },
});
