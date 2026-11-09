import {
    CHILDREN_CHOICES,
    DRINKING_CHOICES,
    EDUCATION_CHOICES,
    EMPLOYMENT_CHOICES,
    HOBBY_CHOICES,
    SMOKING_CHOICES
} from '@/constants/choices';
import { APP_VARIANT, Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGeographicData } from '@/hooks/useGeographicData';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingStep2() {
    const { user, updateUser } = useAuth();
    const [originNationality, setOriginNationality] = useState('');
    const [ethnicGroup, setEthnicGroup] = useState('');
    const [education, setEducation] = useState('');
    const [employment, setEmployment] = useState('');
    const [childrenStatus, setChildrenStatus] = useState('');
    const [childrenCount, setChildrenCount] = useState('1');
    const [hobbies, setHobbies] = useState<string[]>([]);
    const [height, setHeight] = useState('165');
    const [smoking, setSmoking] = useState('');
    const [drinking, setDrinking] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const scrollViewRef = useRef<any>(null);

    const { countries, availableEthnicities, selectedDemonym } = useGeographicData(originNationality);
    const router = useRouter();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const profile = await profileService.getMyProfile();
            setOriginNationality(profile.nationality || '');
            setEthnicGroup(profile.ethnicity || '');
            setEducation(profile.education_level || '');
            setEmployment(profile.employment_status || '');
            setChildrenStatus(profile.children_status || '');
            setChildrenCount(profile.children_count ? String(profile.children_count) : '1');
            setHobbies(profile.hobbies ? profile.hobbies.split(',').map((h: string) => h.trim()) : []);
            setHeight(profile.height ? String(profile.height) : '165');
            setSmoking(profile.smoking || '');
            setDrinking(profile.drinking || '');
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (height && !isLoading) {
            const hNum = parseInt(height);
            if (hNum >= 140 && hNum <= 190) {
                const index = hNum - 140;
                setTimeout(() => {
                    scrollViewRef.current?.scrollTo({ x: index * 80 - 120, animated: true });
                }, 100);
            }
        }
    }, [height, isLoading]);

    const handleContinue = async () => {
        // Validation - at least some fields should be filled
        if (!education || !employment) {
            Alert.alert('Details Missing', 'Please fill in the required fields to continue.');
            return;
        }

        const h = parseInt(height);
        const cc = parseInt(childrenCount);

        try {
            await profileService.updateOnboarding(2, {
                ethnicity: ethnicGroup,
                education_level: education,
                employment_status: employment,
                children_status: childrenStatus,
                children_count: isNaN(cc) ? 0 : cc,
                hobbies: hobbies.join(', '),
                height: isNaN(h) ? null : h,
                smoking,
                drinking
            });
            const nextStep = APP_VARIANT === 'general' ? 4 : 3;
            await updateUser({
                onboarding_step: nextStep
            });
            router.push(`/onboarding/step${nextStep}` as any);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save progress. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const SelectGroup = ({ label, value, options, onSelect }: any) => (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {options.map((opt: any) => (
                    <TouchableOpacity
                        key={opt.value}
                        style={[styles.chip, value === opt.value && styles.selectedChip]}
                        onPress={() => onSelect(opt.value)}
                    >
                        <Text style={[styles.chipText, value === opt.value && styles.selectedChipText]}>
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Brand.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={Brand.gradient} style={styles.background}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                                <Ionicons name="chevron-back" size={24} color="#fff" />
                            </TouchableOpacity>
                            <View style={styles.progressHeader}>
                                <View style={styles.progressContainer}>
                                    <View style={[styles.progressBar, { width: APP_VARIANT === 'general' ? '66.6%' : '50%' }]} />
                                </View>
                                <Text style={styles.stepText}>Step 2 of {APP_VARIANT === 'general' ? '3' : '4'}</Text>
                            </View>
                        </View>

                        <Text style={styles.title}>Personal Details</Text>
                        <Text style={styles.subtitle}>Help others get to know the real you.</Text>

                        <View style={styles.form}>
                            <View style={styles.sectionHeader}>
                                <Ionicons name="flag-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.sectionTitle}>Your Origins</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Nationality / Origin Country</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                                    {countries.map((country) => (
                                        <TouchableOpacity
                                            key={country}
                                            style={[
                                                styles.chip,
                                                originNationality === country && styles.selectedChip
                                            ]}
                                            onPress={() => {
                                                setOriginNationality(country);
                                                setEthnicGroup(''); // Reset ethnic group when nationality changes
                                            }}
                                        >
                                            <Text style={[
                                                styles.chipText,
                                                originNationality === country && styles.selectedChipText
                                            ]}>
                                                {country}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>

                            {originNationality && availableEthnicities.length > 0 ? (
                                <SelectGroup
                                    label={selectedDemonym ? `${selectedDemonym} Ethnic Group` : 'Ethnic Group'}
                                    value={ethnicGroup}
                                    options={availableEthnicities}
                                    onSelect={setEthnicGroup}
                                />
                            ) : (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Ethnic Group</Text>
                                    <View style={styles.placeholderBox}>
                                        <Ionicons name="arrow-up-outline" size={20} color="rgba(255,255,255,0.4)" />
                                        <Text style={styles.placeholderText}>Select your nationality first</Text>
                                    </View>
                                </View>
                            )}

                            <View style={styles.sectionDivider} />

                            <View style={styles.sectionHeader}>
                                <Ionicons name="school-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.sectionTitle}>Background & Lifestyle</Text>
                            </View>

                            <SelectGroup label="Education" value={education} options={EDUCATION_CHOICES} onSelect={setEducation} />
                            <SelectGroup label="Employment" value={employment} options={EMPLOYMENT_CHOICES} onSelect={setEmployment} />

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Height (cm): {height}</Text>
                                <ScrollView
                                    ref={scrollViewRef}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    style={styles.chipScroll}
                                    contentContainerStyle={{ alignItems: 'center', paddingVertical: 10 }}
                                >
                                    {Array.from({ length: 51 }, (_, i) => 140 + i).map((h) => {
                                        const isSelected = String(h) === String(height);
                                        return (
                                            <TouchableOpacity
                                                key={h}
                                                style={[
                                                    styles.chip,
                                                    isSelected && styles.selectedChip,
                                                    { width: 72, alignItems: 'center', justifyContent: 'center' }
                                                ]}
                                                onPress={() => setHeight(String(h))}
                                            >
                                                <Text style={[
                                                    styles.chipText,
                                                    isSelected && styles.selectedChipText
                                                ]}>
                                                    {h}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>
                            </View>

                            <SelectGroup label="Children" value={childrenStatus} options={CHILDREN_CHOICES} onSelect={setChildrenStatus} />

                            {childrenStatus === 'have_children' && (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Number of Children: {childrenCount}</Text>
                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        style={styles.chipScroll}
                                        contentContainerStyle={{ alignItems: 'center', paddingVertical: 10 }}
                                    >
                                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                                            const isSelected = String(n) === String(childrenCount);
                                            return (
                                                <TouchableOpacity
                                                    key={n}
                                                    style={[
                                                        styles.chip,
                                                        isSelected && styles.selectedChip,
                                                        { width: 60, alignItems: 'center', justifyContent: 'center' }
                                                    ]}
                                                    onPress={() => setChildrenCount(String(n))}
                                                >
                                                    <Text style={[
                                                        styles.chipText,
                                                        isSelected && styles.selectedChipText
                                                    ]}>
                                                        {n}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </ScrollView>
                                </View>
                            )}

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Hobbies & Interests</Text>
                                <View style={styles.multiSelectGrid}>
                                    {HOBBY_CHOICES.map((hobby) => {
                                        const isSelected = hobbies.includes(hobby.value);
                                        return (
                                            <TouchableOpacity
                                                key={hobby.value}
                                                style={[
                                                    styles.multiSelectChip,
                                                    isSelected && styles.selectedMultiChip
                                                ]}
                                                onPress={() => {
                                                    if (isSelected) {
                                                        setHobbies(hobbies.filter(h => h !== hobby.value));
                                                    } else {
                                                        setHobbies([...hobbies, hobby.value]);
                                                    }
                                                }}
                                            >
                                                {isSelected && (
                                                    <Ionicons name="checkmark-circle" size={16} color={Brand.primary} style={{ marginRight: 6 }} />
                                                )}
                                                <Text style={[
                                                    styles.multiSelectChipText,
                                                    isSelected && styles.selectedMultiChipText
                                                ]}>
                                                    {hobby.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            <SelectGroup label="Smoking" value={smoking} options={SMOKING_CHOICES} onSelect={setSmoking} />
                            <SelectGroup label="Drinking" value={drinking} options={DRINKING_CHOICES} onSelect={setDrinking} />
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
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Brand.primary },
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
    form: { gap: 25 },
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
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    textArea: { height: 100, paddingTop: 15, textAlignVertical: 'top' },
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
    selectedChip: { backgroundColor: '#fff', borderColor: '#fff' },
    chipText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    selectedChipText: { color: Brand.primary },
    placeholderBox: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 15,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderStyle: 'dashed',
        gap: 8,
    },
    placeholderText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    multiSelectGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    multiSelectChip: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        flexDirection: 'row',
        alignItems: 'center',
    },
    selectedMultiChip: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    multiSelectChipText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    selectedMultiChipText: {
        color: Brand.primary,
    },
    nextButton: {
        backgroundColor: '#fff',
        height: 60,
        borderRadius: 30,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
        marginBottom: 50,
        gap: 10,
    },
    disabledButton: { opacity: 0.5 },
    nextButtonText: { color: Brand.primary, fontSize: 18, fontWeight: '700' },
});
