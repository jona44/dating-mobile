import { DISCLOSURE_CHOICES, TREATMENT_CHOICES } from '@/constants/choices';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingStep3() {
    const { updateUser } = useAuth();
    const [diagnosisYear, setDiagnosisYear] = useState('');
    const [treatmentStatus, setTreatmentStatus] = useState('');
    const [disclosureComfort, setDisclosureComfort] = useState('');
    const [supportSeeking, setSupportSeeking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    const handleContinue = async () => {
        setIsLoading(true);
        const year = parseInt(diagnosisYear);
        try {
            const updatedProfile = await profileService.updateOnboarding(3, {
                diagnosis_year: isNaN(year) ? null : year,
                treatment_status: treatmentStatus,
                disclosure_comfort: disclosureComfort,
                support_seeking: supportSeeking
            });
            await updateUser({
                onboarding_step: 4
            });
            router.push('/onboarding/step4');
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
            <View style={styles.chipGrid}>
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
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={Brand.gradient} style={styles.background}>
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.header}>
                        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                            <Ionicons name="chevron-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <View style={styles.progressHeader}>
                            <View style={styles.progressContainer}>
                                <View style={[styles.progressBar, { width: '75%' }]} />
                            </View>
                            <Text style={styles.stepText}>Step 3 of 4 (Optional)</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.skipHeaderBtn}
                            onPress={() => router.push('/onboarding/step4')}
                        >
                            <Text style={styles.skipHeaderText}>Skip</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.title}>Your Journey</Text>
                    <Text style={styles.subtitle}>Sharing this helps build an open and supportive community.</Text>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Year of Diagnosis (Optional)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. 2018"
                                placeholderTextColor="rgba(255,255,255,0.5)"
                                value={diagnosisYear}
                                onChangeText={setDiagnosisYear}
                                keyboardType="numeric"
                            />
                        </View>

                        <SelectGroup label="Treatment Status" value={treatmentStatus} options={TREATMENT_CHOICES} onSelect={setTreatmentStatus} />
                        <SelectGroup label="Disclosure Comfort" value={disclosureComfort} options={DISCLOSURE_CHOICES} onSelect={setDisclosureComfort} />

                        <View style={styles.switchRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Seeking Community Support?</Text>
                                <Text style={styles.switchDetail}>Connect with others for mutual support.</Text>
                            </View>
                            <Switch
                                value={supportSeeking}
                                onValueChange={setSupportSeeking}
                                trackColor={{ false: 'rgba(255,255,255,0.2)', true: '#fff' }}
                                thumbColor={supportSeeking ? Brand.primary : '#f4f3f4'}
                            />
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
    inputGroup: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: 16,
        paddingHorizontal: 30,
        marginHorizontal: -30,
        gap: 12,
    },
    label: { color: '#fff', fontSize: 16, fontWeight: '700' },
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
    chipGrid: { gap: 10 },
    chip: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    selectedChip: { backgroundColor: '#fff', borderColor: '#fff' },
    chipText: { color: '#fff', fontSize: 15, fontWeight: '600' },
    selectedChipText: { color: Brand.primary },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: 16,
        paddingHorizontal: 30,
        marginHorizontal: -30,
    },
    switchDetail: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 4 },
    nextButton: {
        backgroundColor: '#fff',
        height: 60,
        borderRadius: 30,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
        gap: 10,
    },
    disabledButton: { opacity: 0.5 },
    nextButtonText: { color: Brand.primary, fontSize: 18, fontWeight: '700' },
    skipHeaderBtn: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.18)',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    skipHeaderText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
});
