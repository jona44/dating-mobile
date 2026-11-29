import { GENDER_CHOICES } from '@/constants/choices';
import { APP_VARIANT, Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGeographicData } from '@/hooks/useGeographicData';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingStep1() {
    const { updateUser } = useAuth();
    const [name, setName] = useState('');
    const [birthday, setBirthday] = useState(new Date(2000, 0, 1));
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [gender, setGender] = useState('');
    const [nationality, setNationality] = useState('');
    const [city, setCity] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(APP_VARIANT !== 'hiv_plus');

    const { countries, availableCities, selectedDemonym, isLoading: isGeoLoading } = useGeographicData(nationality);
    const router = useRouter();

    const handleContinue = async () => {
        if (!name || !gender || !nationality || !city) {
            Alert.alert('Details Missing', 'Please fill in all the details to continue.');
            return;
        }

        setIsLoading(true);
        try {
            const updatedProfile = await profileService.updateOnboarding(1, {
                display_name: name,
                birth_date: birthday.toISOString().split('T')[0],
                gender,
                nationality,
                residence_country: nationality,
                city,
                app_variant: APP_VARIANT
            });
            await updateUser({
                display_name: updatedProfile.display_name,
                onboarding_step: 2
            });
            router.push('/onboarding/step2');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save progress. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isConfirmed) {
        return (
            <SafeAreaView style={styles.container}>
                <LinearGradient colors={Brand.gradient} style={styles.background}>
                    <View style={[styles.content, { justifyContent: 'center', flex: 1 }]}>
                        <Ionicons name="heart-circle" size={100} color="#fff" style={{ alignSelf: 'center', marginBottom: 20 }} />
                        <Text style={[styles.title, { textAlign: 'center' }]}>
                            {APP_VARIANT === 'hiv_plus' ? 'Welcome Home' : `Welcome to ${Brand.appName}`}
                        </Text>
                        <Text style={[styles.subtitle, { textAlign: 'center', lineHeight: 24 }]}>
                            {APP_VARIANT === 'hiv_plus'
                                ? `${Brand.appName} is a safe space exclusively for individuals living with HIV. \n\nBy proceeding, you confirm that you are HIV positive and agree to maintain the privacy and respect of this community.`
                                : `Join a community where meaningful connections begin. \n\n${Brand.appName} is dedicated to providing a safe, respectful, and inclusive space for everyone to find their perfect match.`
                            }
                        </Text>
                        <TouchableOpacity style={[styles.nextButton, { marginTop: 20 }]} onPress={() => setIsConfirmed(true)}>
                            <Text style={styles.nextButtonText}>
                                {APP_VARIANT === 'hiv_plus' ? 'I Confirm & Enter' : 'Get Started'}
                            </Text>
                            <Ionicons name="arrow-forward" size={20} color={Brand.primary} />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={Brand.gradient} style={styles.background}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                        <View style={styles.header}>
                            <View style={styles.progressContainer}>
                                <View style={[styles.progressBar, { width: APP_VARIANT === 'general' ? '33.3%' : '25%' }]} />
                            </View>
                            <Text style={styles.stepText}>Step 1 of {APP_VARIANT === 'general' ? '3' : '4'}</Text>
                        </View>

                        <Text style={styles.title}>The Basics</Text>
                        <Text style={styles.subtitle}>Let&apos;s start with some basic information.</Text>

                        <View style={styles.form}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Display Name</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Your name"
                                    placeholderTextColor="rgba(255,255,255,0.5)"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Birthday</Text>
                                <TouchableOpacity
                                    style={styles.input}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Text style={styles.inputText}>
                                        {birthday.toLocaleDateString()}
                                    </Text>
                                    <Ionicons name="calendar-outline" size={20} color="#fff" />
                                </TouchableOpacity>
                                {showDatePicker && Platform.OS !== 'web' && (
                                    <DateTimePicker
                                        value={birthday}
                                        mode="date"
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={(event, date) => {
                                            setShowDatePicker(false);
                                            if (date) setBirthday(date);
                                        }}
                                        maximumDate={new Date()}
                                    />
                                )}
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Gender Identity</Text>
                                <View style={styles.optionsGrid}>
                                    {GENDER_CHOICES.map((choice) => (
                                        <TouchableOpacity
                                            key={choice.value}
                                            style={[
                                                styles.optionCard,
                                                gender === choice.value && styles.selectedOptionCard
                                            ]}
                                            onPress={() => setGender(choice.value)}
                                        >
                                            <Text style={[
                                                styles.optionText,
                                                gender === choice.value && styles.selectedOptionText
                                            ]}>
                                                {choice.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.sectionDivider} />

                            <View style={styles.sectionHeader}>
                                <Ionicons name="location-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.sectionTitle}>Current Location</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Country of Residence</Text>
                                {isGeoLoading && countries.length === 0 ? (
                                    <ActivityIndicator color="#fff" style={{ alignSelf: 'flex-start', paddingVertical: 10 }} />
                                ) : (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                                        {countries.map((country) => (
                                            <TouchableOpacity
                                                key={country}
                                                style={[
                                                    styles.chip,
                                                    nationality === country && styles.selectedChip
                                                ]}
                                                onPress={() => {
                                                    setNationality(country);
                                                    setCity(''); // Reset city when country changes
                                                }}
                                            >
                                                <Text style={[
                                                    styles.chipText,
                                                    nationality === country && styles.selectedChipText
                                                ]}>
                                                    {country}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                )}
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>
                                    {selectedDemonym ? `${selectedDemonym} City` : 'City'}
                                </Text>
                                {availableCities.length > 0 ? (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                                        {availableCities.map((cityName) => (
                                            <TouchableOpacity
                                                key={cityName}
                                                style={[
                                                    styles.chip,
                                                    city === cityName && styles.selectedChip
                                                ]}
                                                onPress={() => setCity(cityName)}
                                            >
                                                <Text style={[
                                                    styles.chipText,
                                                    city === cityName && styles.selectedChipText
                                                ]}>
                                                    {cityName}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                ) : nationality ? (
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter your city"
                                        placeholderTextColor="rgba(255,255,255,0.5)"
                                        value={city}
                                        onChangeText={setCity}
                                    />
                                ) : (
                                    <View style={styles.placeholderChip}>
                                        <Text style={styles.placeholderChipText}>Select a country first</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.nextButton, isLoading && styles.disabledButton]}
                            onPress={handleContinue}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={Brand.primary} />
                            ) : (
                                <>
                                    <Text style={styles.nextButtonText}>Save & Continue</Text>
                                    <Ionicons name="arrow-forward" size={20} color={Brand.primary} />
                                </>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                </KeyboardAvoidingView>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    background: { flex: 1 },
    header: { marginBottom: 30 },
    progressContainer: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#fff',
    },
    stepText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600' },
    content: { padding: 30, paddingBottom: 60 },
    title: { fontSize: 32, fontWeight: '800', color: '#fff', marginBottom: 10 },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 40 },
    form: { gap: 25 },
    inputGroup: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: 16,
        paddingHorizontal: 30,
        marginHorizontal: -30,
        gap: 8,
    },
    label: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 4 },
    input: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        height: 55,
        paddingHorizontal: 20,
        color: '#fff',
        fontSize: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    inputText: { color: '#fff', fontSize: 16 },
    optionsGrid: { flexDirection: 'row', gap: 10 },
    optionCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        height: 55,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    selectedOptionCard: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    optionText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    selectedOptionText: { color: Brand.primary },
    chipScroll: { marginHorizontal: -30, paddingHorizontal: 30 },
    chip: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    selectedChip: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    chipText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    selectedChipText: { color: Brand.primary },
    nextButton: {
        backgroundColor: '#fff',
        height: 60,
        borderRadius: 30,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
        marginBottom: 20,
        gap: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    disabledButton: { opacity: 0.5 },
    nextButtonText: { color: Brand.primary, fontSize: 18, fontWeight: '700' },
    webDateInput: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        height: 55,
        paddingHorizontal: 20,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        marginTop: 8,
    },
    sectionDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginVertical: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
    },
    placeholderChip: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderStyle: 'dashed',
    },
    placeholderChipText: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 14,
        fontWeight: '600',
    },
});
