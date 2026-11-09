import { Brand } from '@/constants/theme';
import { useGeographicData } from '@/hooks/useGeographicData';
import { Preference, profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GENDER_OPTIONS = [
    { label: 'Women', value: 'female' },
    { label: 'Men', value: 'male' },
    { label: 'Everyone', value: 'all' },
];

export default function MatchPreferencesScreen() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [preferenceId, setPreferenceId] = useState<string | null>(null);

    // Form State
    const [interestedIn, setInterestedIn] = useState<'male' | 'female' | 'all'>('all');
    const [minAge, setMinAge] = useState('');
    const [maxAge, setMaxAge] = useState('');
    const [prefCity, setPrefCity] = useState('');
    const [prefResidenceCountry, setPrefResidenceCountry] = useState('');
    const [prefNationality, setPrefNationality] = useState('');
    const [prefEthnicity, setPrefEthnicity] = useState('');
    const [prefMaxChildren, setPrefMaxChildren] = useState('');
    const [showMe, setShowMe] = useState(true);

    // Dynamic Data
    const { countries, availableCities, availableEthnicities, selectedDemonym } = useGeographicData(prefResidenceCountry);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState<'residence_country' | 'country' | 'city' | 'ethnicity' | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadPreferences();
    }, []);

    const loadPreferences = async () => {
        try {
            const data = await profileService.getPreferences();
            if (data) {
                setPreferenceId(data.id);
                setInterestedIn(data.interested_in);
                setMinAge(data.min_age.toString());
                setMaxAge(data.max_age.toString());
                setPrefCity(data.pref_city || '');
                setPrefResidenceCountry(data.pref_residence_country || '');
                setPrefNationality(data.pref_nationality || '');
                setPrefEthnicity(data.pref_ethnicity || 'any');
                setPrefMaxChildren(data.pref_max_children !== null ? data.pref_max_children.toString() : '');
                setShowMe(data.show_me);
            }
        } catch (error) {
            console.error('Failed to load preferences', error);
            // If 404, maybe it's not created yet, but get_or_create should handle it? 
            // Viewset said get_or_create so it should exist.
            Alert.alert('Error', 'Could not load preferences');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            if (!preferenceId) throw new Error('No preference ID found');

            const updatedData: Partial<Preference> = {
                interested_in: interestedIn,
                min_age: parseInt(minAge) || 18,
                max_age: parseInt(maxAge) || 99,
                pref_city: prefCity,
                pref_residence_country: prefResidenceCountry,
                pref_nationality: prefNationality,
                pref_ethnicity: prefEthnicity,
                pref_max_children: prefMaxChildren ? parseInt(prefMaxChildren) : null,
                show_me: showMe
            };

            await profileService.updatePreferences(preferenceId, updatedData);
            Alert.alert('Success', 'Preferences updated!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to update preferences');
        } finally {
            setIsLoading(false);
        }
    };

    const openModal = (type: 'residence_country' | 'country' | 'city' | 'ethnicity') => {
        setModalType(type);
        setSearchQuery('');
        setModalVisible(true);
    };

    const handleSelect = (item: string) => {
        if (modalType === 'residence_country') {
            setPrefResidenceCountry(item);
            setPrefCity(''); // Reset City if Country changes
        }
        if (modalType === 'country') {
            setPrefNationality(item);
        }
        if (modalType === 'city') setPrefCity(item);
        if (modalType === 'ethnicity') setPrefEthnicity(item);
        setModalVisible(false);
    };

    const renderModalContent = () => {
        let displayData: { label: string, value: string }[] = [];

        if (modalType === 'country' || modalType === 'residence_country') {
            displayData = countries.map(c => ({ label: c, value: c }));
        } else if (modalType === 'city') {
            displayData = availableCities.map(c => ({ label: c, value: c }));
        } else if (modalType === 'ethnicity') {
            displayData = availableEthnicities.map(e => ({ label: e.label, value: e.value }));
        }

        const filteredData = displayData.filter(item =>
            item.label.toLowerCase().includes(searchQuery.toLowerCase())
        );

        return (
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>
                    Select {modalType === 'country' ? 'Nationality' : modalType === 'city' ? 'City' : 'Ethnicity'}
                </Text>

                <View style={styles.searchBox}>
                    <Ionicons name="search" size={20} color="#999" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <FlatList
                    data={filteredData}
                    keyExtractor={(item) => item.value}
                    style={{ maxHeight: 400 }}
                    renderItem={({ item }) => {
                        const currentValue = {
                            residence_country: prefResidenceCountry,
                            country: prefNationality,
                            city: prefCity,
                            ethnicity: prefEthnicity
                        }[modalType || 'city'];
                        const isSelected = currentValue === item.value;
                        return (
                            <TouchableOpacity style={styles.optionItem} onPress={() => handleSelect(item.value)}>
                                <Text style={[styles.optionText, isSelected && styles.selectedOption]}>
                                    {item.label}
                                </Text>
                                {isSelected && <Ionicons name="checkmark" size={20} color={Brand.primary} />}
                            </TouchableOpacity>
                        );
                    }}
                />

                <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                    <Text style={styles.closeButtonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    };

    if (isLoading && !preferenceId) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Brand.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Match Preferences</Text>
                <TouchableOpacity onPress={handleSave}>
                    <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>

                    {/* Interested In */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>I&apos;m interested in</Text>
                        <View style={styles.toggleRow}>
                            {GENDER_OPTIONS.map((opt) => (
                                <TouchableOpacity
                                    key={opt.value}
                                    style={[styles.toggleBtn, interestedIn === opt.value && styles.toggleBtnActive]}
                                    onPress={() => setInterestedIn(opt.value as any)}
                                >
                                    <Text style={[styles.toggleBtnText, interestedIn === opt.value && styles.toggleBtnTextActive]}>
                                        {opt.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Age Range */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Age Preference</Text>
                        <View style={styles.row}>
                            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                                <Text style={styles.label}>Min Age</Text>
                                <TextInput
                                    style={styles.input}
                                    value={minAge}
                                    onChangeText={setMinAge}
                                    keyboardType="numeric"
                                    placeholder="18"
                                />
                            </View>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Max Age</Text>
                                <TextInput
                                    style={styles.input}
                                    value={maxAge}
                                    onChangeText={setMaxAge}
                                    keyboardType="numeric"
                                    placeholder="99"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Location */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Location & Background</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Country of Residence</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('residence_country')}>
                                <Text style={[styles.inputText, !prefResidenceCountry && styles.placeholderText]}>
                                    {prefResidenceCountry || 'Any Country'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup} key={`city-${prefResidenceCountry}`}>
                            <Text style={styles.label}>
                                {selectedDemonym ? `${selectedDemonym} City` : 'Preferred City'}
                            </Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('city')}>
                                <Text style={[styles.inputText, !prefCity && styles.placeholderText]}>
                                    {prefCity || 'Any City'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nationality Preference</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('country')}>
                                <Text style={[styles.inputText, !prefNationality && styles.placeholderText]}>
                                    {prefNationality || 'Any Nationality'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup} key={`eth-${prefResidenceCountry}`}>
                            <Text style={styles.label}>
                                {selectedDemonym ? `${selectedDemonym} Ethnicity` : 'Preferred Ethnicity'}
                            </Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('ethnicity')}>
                                <Text style={[styles.inputText, !prefEthnicity && styles.placeholderText]}>
                                    {availableEthnicities.find(e => e.value === prefEthnicity)?.label || 'Any'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Other */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Other</Text>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Max Children (Partner)</Text>
                            <TextInput
                                style={styles.input}
                                value={prefMaxChildren}
                                onChangeText={setPrefMaxChildren}
                                keyboardType="numeric"
                                placeholder="Any"
                            />
                        </View>

                        <View style={styles.switchRow}>
                            <Text style={styles.switchLabel}>Show me in discovery</Text>
                            <Switch
                                value={showMe}
                                onValueChange={setShowMe}
                                trackColor={{ false: '#767577', true: Brand.primary + '80' }}
                                thumbColor={showMe ? Brand.primary : '#f4f3f4'}
                            />
                        </View>
                        <Text style={styles.hint}>
                            Turn this off to hide your profile card from others while still being able to chat with existing matches.
                        </Text>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>

            {/* Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            {renderModalContent()}
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
    saveText: { fontSize: 16, fontWeight: '700', color: Brand.primary },
    content: { padding: 20 },
    section: { marginBottom: 30 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15, color: '#333' },
    toggleRow: { flexDirection: 'row', backgroundColor: '#F0F0F0', borderRadius: 10, padding: 3 },
    toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
    toggleBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
    toggleBtnText: { fontWeight: '600', color: '#666' },
    toggleBtnTextActive: { color: '#000' },

    inputGroup: { marginBottom: 15 },
    label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
    input: {
        backgroundColor: '#F9F9F9',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#000',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    inputSelector: {
        backgroundColor: '#F9F9F9',
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#EEE',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    inputText: { fontSize: 16, color: '#000' },
    placeholderText: { color: '#C7C7CD' },
    row: { flexDirection: 'row' },

    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
    switchLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
    hint: { fontSize: 13, color: '#999', marginTop: 5, lineHeight: 18 },

    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
    modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 15, textAlign: 'center' },
    searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 10, paddingHorizontal: 10, height: 40, marginBottom: 15 },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#000' },
    optionItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    optionText: { fontSize: 16, color: '#333' },
    selectedOption: { color: Brand.primary, fontWeight: '700' },
    closeButton: { marginTop: 15, alignItems: 'center', padding: 15, backgroundColor: '#f5f5f5', borderRadius: 10 },
    closeButtonText: { fontSize: 16, fontWeight: '600', color: '#000' }
});
