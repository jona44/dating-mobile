import { CHILDREN_CHOICES, DISCLOSURE_CHOICES, DRINKING_CHOICES, EDUCATION_CHOICES, EMPLOYMENT_CHOICES, ETHNICITY_CHOICES, GENDER_CHOICES, HOBBY_CHOICES, SMOKING_CHOICES, TREATMENT_CHOICES } from '@/constants/choices';
import { APP_VARIANT, Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGeographicData } from '@/hooks/useGeographicData';
import { profileService } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditProfileScreen() {
    const { updateUser } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [displayName, setDisplayName] = useState('');
    const [bio, setBio] = useState('');
    const [city, setCity] = useState('');
    const [birthDate, setBirthDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [gender, setGender] = useState('');
    const [height, setHeight] = useState('');
    const [ethnicity, setEthnicity] = useState('');
    const [nationality, setNationality] = useState('');
    const [residenceCountry, setResidenceCountry] = useState('');

    // Additional Fields
    const [employmentStatus, setEmploymentStatus] = useState('');
    const [educationLevel, setEducationLevel] = useState('');
    const [childrenStatus, setChildrenStatus] = useState('');
    const [childrenCount, setChildrenCount] = useState('0');
    const [hobbies, setHobbies] = useState<string[]>([]);
    const [smoking, setSmoking] = useState('');
    const [drinking, setDrinking] = useState('');
    const [diagnosisYear, setDiagnosisYear] = useState('');
    const [treatmentStatus, setTreatmentStatus] = useState('');
    const [supportSeeking, setSupportSeeking] = useState(false);
    const [disclosureComfort, setDisclosureComfort] = useState('');
    const [completeness, setCompleteness] = useState(0);

    const { countries, availableCities, availableEthnicities } = useGeographicData(residenceCountry);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState<'country' | 'residence_country' | 'city' | 'gender' | 'ethnicity' | 'employment' | 'education' | 'children' | 'smoking' | 'drinking' | 'hobbies' | 'treatment' | 'disclosure' | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    // Handle Hardware Back Button (Android)
    useEffect(() => {
        if (Platform.OS === 'android') {
            const backAction = () => {
                Alert.alert("Hold on!", "Are you sure you want to go back? Unsaved changes will be lost.", [
                    { text: "Cancel", onPress: () => null, style: "cancel" },
                    { text: "YES", onPress: () => router.back() }
                ]);
                return true;
            };

            const backHandler = require('react-native').BackHandler.addEventListener("hardwareBackPress", backAction);
            return () => backHandler.remove();
        }
    }, []);

    const loadProfile = async () => {
        try {
            const data = await profileService.getMyProfile();
            setDisplayName(data.display_name || '');
            setBio(data.bio || '');
            setCity(data.city || '');
            setBirthDate(data.birth_date ? new Date(data.birth_date) : null);
            setGender(data.gender || '');
            setHeight(data.height ? data.height.toString() : '');
            setEthnicity(data.ethnicity || '');
            setNationality(data.nationality || '');
            setResidenceCountry(data.residence_country || '');

            setEmploymentStatus(data.employment_status || '');
            setEducationLevel(data.education_level || '');
            setChildrenStatus(data.children_status || '');
            setChildrenCount(data.children_count ? data.children_count.toString() : '0');
            setHobbies(data.hobbies ? data.hobbies.split(',') : []);
            setSmoking(data.smoking || '');
            setDrinking(data.drinking || '');
            setDiagnosisYear(data.diagnosis_year ? data.diagnosis_year.toString() : '');
            setTreatmentStatus(data.treatment_status || '');
            setSupportSeeking(!!data.support_seeking);
            setDisclosureComfort(data.disclosure_comfort || '');
            setCompleteness(data.profile_completeness || 0);
        } catch (error) {
            console.error('Failed to load profile for editing', error);
            Alert.alert('Error', 'Could not load profile data');
        }
    };

    const handleSave = async () => {
        if (!displayName.trim()) {
            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Validation', 'Name cannot be empty');
            return;
        }

        setIsLoading(true);
        try {
            const updatedData = {
                display_name: displayName,
                bio,
                city,
                birth_date: birthDate ? birthDate.toISOString().split('T')[0] : undefined,
                gender,
                height: height ? parseInt(height) : undefined,
                ethnicity,
                nationality,
                residence_country: residenceCountry,
                employment_status: employmentStatus,
                education_level: educationLevel,
                children_status: childrenStatus,
                children_count: parseInt(childrenCount) || 0,
                hobbies: hobbies.join(','),
                smoking,
                drinking,
                diagnosis_year: diagnosisYear ? parseInt(diagnosisYear) : undefined,
                treatment_status: treatmentStatus,
                support_seeking: supportSeeking,
                disclosure_comfort: disclosureComfort
            };

            await profileService.updateProfile(updatedData);

            // Sync with context
            updateUser({ display_name: displayName });

            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            Alert.alert('Success', 'Profile updated!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error: any) {
            console.error(error);
            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            if (error.response?.data?.nationality) {
                Alert.alert('Invalid Country', `Please choose from the list.`);
            } else if (error.response?.data?.city) {
                Alert.alert('Invalid City', `Please choose from the list.`);
            } else {
                Alert.alert('Error', 'Failed to update profile');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const openModal = (type: 'country' | 'residence_country' | 'city' | 'gender' | 'ethnicity' | 'employment' | 'education' | 'children' | 'smoking' | 'drinking' | 'hobbies' | 'treatment' | 'disclosure') => {
        setModalType(type);
        setSearchQuery('');
        setModalVisible(true);
    };

    const handleSelect = (item: string) => {
        if (modalType === 'country') setNationality(item);
        if (modalType === 'residence_country') {
            setResidenceCountry(item);
            setCity('');
        }
        if (modalType === 'city') setCity(item);
        if (modalType === 'gender') setGender(item);
        if (modalType === 'ethnicity') setEthnicity(item);
        if (modalType === 'employment') setEmploymentStatus(item);
        if (modalType === 'education') setEducationLevel(item);
        if (modalType === 'children') setChildrenStatus(item);
        if (modalType === 'smoking') setSmoking(item);
        if (modalType === 'drinking') setDrinking(item);
        if (modalType === 'treatment') setTreatmentStatus(item);
        if (modalType === 'disclosure') setDisclosureComfort(item);

        if (modalType === 'hobbies') {
            const updated = hobbies.includes(item)
                ? hobbies.filter(h => h !== item)
                : [...hobbies, item];
            setHobbies(updated);
            return; // Don't close for multi-select
        }

        setModalVisible(false);
    };

    const renderModalContent = () => {
        let data: { label: string; value: string }[] = [];

        if (modalType === 'country') {
            data = countries.map(c => ({ label: c, value: c }));
        } else if (modalType === 'city') {
            data = availableCities.map(c => ({ label: c, value: c }));
        } else if (modalType === 'ethnicity') {
            data = availableEthnicities;
        } else if (modalType === 'gender') {
            data = GENDER_CHOICES;
        } else if (modalType === 'employment') {
            data = EMPLOYMENT_CHOICES;
        } else if (modalType === 'education') {
            data = EDUCATION_CHOICES;
        } else if (modalType === 'children') {
            data = CHILDREN_CHOICES;
        } else if (modalType === 'smoking') {
            data = SMOKING_CHOICES;
        } else if (modalType === 'drinking') {
            data = DRINKING_CHOICES;
        } else if (modalType === 'hobbies') {
            data = HOBBY_CHOICES;
        } else if (modalType === 'treatment') {
            data = TREATMENT_CHOICES;
        } else if (modalType === 'disclosure') {
            data = DISCLOSURE_CHOICES;
        }

        const title = {
            country: 'Nationality',
            residence_country: 'Country of Residence',
            city: 'City',
            gender: 'Gender',
            ethnicity: 'Ethnicity',
            employment: 'Employment Status',
            education: 'Education Level',
            children: 'Children Status',
            smoking: 'Smoking',
            drinking: 'Drinking',
            hobbies: 'Hobbies',
            treatment: 'Treatment Status',
            disclosure: 'Disclosure Comfort'
        }[modalType || 'country'];

        const filteredData = data.filter(item =>
            item.label.toLowerCase().includes(searchQuery.toLowerCase())
        );

        return (
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select {title}</Text>

                {modalType !== 'gender' && (
                    <View style={styles.searchBox}>
                        <Ionicons name="search" size={20} color="#999" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                )}

                <FlatList
                    data={filteredData}
                    keyExtractor={(item) => item.value}
                    style={{ maxHeight: 400 }}
                    renderItem={({ item }) => {
                        const isSelected = {
                            country: nationality === item.value,
                            residence_country: residenceCountry === item.value,
                            city: city === item.value,
                            gender: gender === item.value,
                            ethnicity: ethnicity === item.value,
                            employment: employmentStatus === item.value,
                            education: educationLevel === item.value,
                            children: childrenStatus === item.value,
                            smoking: smoking === item.value,
                            drinking: drinking === item.value,
                            hobbies: hobbies.includes(item.value),
                            treatment: treatmentStatus === item.value,
                            disclosure: disclosureComfort === item.value
                        }[modalType || 'country'];

                        return (
                            <TouchableOpacity style={styles.optionItem} onPress={() => handleSelect(item.value)}>
                                <Text style={[styles.optionText, isSelected && styles.selectedOption]}>
                                    {item.label}
                                </Text>
                                {isSelected && (
                                    <Ionicons name="checkmark" size={20} color={Brand.primary} />
                                )}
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

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator color={Brand.primary} />
                    ) : (
                        <Text style={styles.saveText}>Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${completeness}%` }]} />
                <Text style={styles.progressText}>{completeness}% Complete</Text>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>

                    {/* BASIC INFO */}
                    <Text style={styles.sectionTitle}>Basic Information</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Display Name</Text>
                        <TextInput
                            style={styles.input}
                            value={displayName}
                            onChangeText={setDisplayName}
                            placeholder="Your Name"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Bio</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={bio}
                            onChangeText={setBio}
                            placeholder="Tell us about yourself..."
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Country of Residence</Text>
                        <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('residence_country')}>
                            <Text style={[styles.inputText, !residenceCountry && styles.placeholderText]}>{residenceCountry || 'Select Country'}</Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>City</Text>
                        <TouchableOpacity style={[styles.inputSelector, !residenceCountry && styles.disabledSelector]} onPress={() => residenceCountry && openModal('city')}>
                            <Text style={[styles.inputText, !city && styles.placeholderText]}>{city || (residenceCountry ? 'Select City' : 'Select Country First')}</Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Birthday</Text>
                            <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                                <Text style={styles.inputText}>{birthDate ? birthDate.toLocaleDateString() : 'Select'}</Text>
                                <Ionicons name="calendar-outline" size={20} color="#999" />
                            </TouchableOpacity>
                            {showDatePicker && (
                                <DateTimePicker
                                    value={birthDate || new Date()}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(event, date) => {
                                        setShowDatePicker(false);
                                        if (date) setBirthDate(date);
                                    }}
                                    maximumDate={new Date()}
                                />
                            )}
                        </View>
                        <View style={[styles.inputGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Gender</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('gender')}>
                                <Text style={[styles.inputText, !gender && styles.placeholderText]}>
                                    {GENDER_CHOICES.find(c => c.value === gender)?.label || 'Select'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.sectionDivider} />

                    {/* PERSONAL DETAILS */}
                    <Text style={styles.sectionTitle}>Personal Details</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nationality</Text>
                        <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('country')}>
                            <Text style={[styles.inputText, !nationality && styles.placeholderText]}>{nationality || 'Select Nationality'}</Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Ethnicity</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('ethnicity')}>
                                <Text style={[styles.inputText, !ethnicity && styles.placeholderText]}>
                                    {ETHNICITY_CHOICES.find(e => e.value === ethnicity)?.label || 'Select'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.inputGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Employment</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('employment')}>
                                <Text style={[styles.inputText, !employmentStatus && styles.placeholderText]}>
                                    {EMPLOYMENT_CHOICES.find(e => e.value === employmentStatus)?.label || 'Select'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Education</Text>
                        <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('education')}>
                            <Text style={[styles.inputText, !educationLevel && styles.placeholderText]}>
                                {EDUCATION_CHOICES.find(e => e.value === educationLevel)?.label || 'Select'}
                            </Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Children Status</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('children')}>
                                <Text style={[styles.inputText, !childrenStatus && styles.placeholderText]}>
                                    {CHILDREN_CHOICES.find(c => c.value === childrenStatus)?.label || 'Select'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                        {childrenStatus === 'have_children' && (
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Number of Kids</Text>
                                <TextInput
                                    style={styles.input}
                                    value={childrenCount}
                                    onChangeText={setChildrenCount}
                                    keyboardType="numeric"
                                />
                            </View>
                        )}
                    </View>

                    <View style={styles.sectionDivider} />

                    {/* LIFESTYLE */}
                    <Text style={styles.sectionTitle}>Lifestyle</Text>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Height (cm)</Text>
                            <TextInput
                                style={styles.input}
                                value={height}
                                onChangeText={setHeight}
                                keyboardType="numeric"
                                placeholder="e.g. 175"
                            />
                        </View>
                        <View style={[styles.inputGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Smoking</Text>
                            <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('smoking')}>
                                <Text style={[styles.inputText, !smoking && styles.placeholderText]}>
                                    {SMOKING_CHOICES.find(s => s.value === smoking)?.label || 'Select'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Drinking</Text>
                        <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('drinking')}>
                            <Text style={[styles.inputText, !drinking && styles.placeholderText]}>
                                {DRINKING_CHOICES.find(d => d.value === drinking)?.label || 'Select'}
                            </Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Hobbies</Text>
                        <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('hobbies')}>
                            <Text style={[styles.inputText, hobbies.length === 0 && styles.placeholderText]}>
                                {hobbies.length > 0 ? `${hobbies.length} Selected` : 'Select Hobbies'}
                            </Text>
                            <Ionicons name="list" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>

                    {APP_VARIANT === 'hiv_plus' && (
                        <>
                            <View style={styles.sectionDivider} />

                            {/* HEALTH JOURNEY */}
                            <View style={styles.healthHeader}>
                                <Text style={styles.sectionTitle}>Health Journey</Text>
                                <View style={styles.privateBadge}><Text style={styles.privateBadgeText}>PRIVATE</Text></View>
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                                    <Text style={styles.label}>Diagnosis Year</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={diagnosisYear}
                                        onChangeText={setDiagnosisYear}
                                        keyboardType="numeric"
                                        placeholder="YYYY"
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1 }]}>
                                    <Text style={styles.label}>Treatment Status</Text>
                                    <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('treatment')}>
                                        <Text style={[styles.inputText, !treatmentStatus && styles.placeholderText]}>
                                            {TREATMENT_CHOICES.find(t => t.value === treatmentStatus)?.label || 'Select'}
                                        </Text>
                                        <Ionicons name="chevron-down" size={20} color="#666" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Disclosure Comfort</Text>
                                <TouchableOpacity style={styles.inputSelector} onPress={() => openModal('disclosure')}>
                                    <Text style={[styles.inputText, !disclosureComfort && styles.placeholderText]}>
                                        {DISCLOSURE_CHOICES.find(d => d.value === disclosureComfort)?.label || 'Select'}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.switchRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.switchLabel}>Support Seeking</Text>
                                    <Text style={styles.switchSublabel}>Tick if looking for community support</Text>
                                </View>
                                <Switch
                                    value={supportSeeking}
                                    onValueChange={setSupportSeeking}
                                    trackColor={{ false: '#767577', true: Brand.primary + '80' }}
                                    thumbColor={supportSeeking ? Brand.primary : '#f4f3f4'}
                                />
                            </View>
                        </>
                    )}

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Selection Modal */}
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

    // Progress Bar
    progressContainer: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: Brand.primary + '10' }, // 10% opacity
    progressBar: { height: 6, backgroundColor: Brand.primary, borderRadius: 3 },
    progressText: { fontSize: 12, fontWeight: '700', color: Brand.primary, marginTop: 4, textAlign: 'right' },

    sectionTitle: { fontSize: 20, fontWeight: '800', color: '#333', marginBottom: 20, marginTop: 10 },
    sectionDivider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 20 },

    inputGroup: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
    input: {
        backgroundColor: '#F9F9F9',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#000',
        borderWidth: 1,
        borderColor: '#EEE',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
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
    disabledSelector: {
        opacity: 0.5,
        backgroundColor: '#F0F0F0',
    },
    inputText: { fontSize: 16, color: '#000' },
    placeholderText: { color: '#C7C7CD' },
    textArea: { height: 100 },
    row: { flexDirection: 'row' },

    // Health UI
    healthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
    privateBadge: { backgroundColor: '#E0E7FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    privateBadgeText: { fontSize: 10, fontWeight: '800', color: '#4338CA' },

    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
    switchLabel: { fontSize: 16, fontWeight: '700', color: '#333' },
    switchSublabel: { fontSize: 12, color: '#999', marginTop: 2 },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 15,
        textAlign: 'center',
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 10,
        paddingHorizontal: 10,
        height: 40,
        marginBottom: 15,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#000',
    },
    optionItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    optionText: {
        fontSize: 16,
        color: '#333',
    },
    selectedOption: {
        color: Brand.primary,
        fontWeight: '700',
    },
    closeButton: {
        marginTop: 15,
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
    },
    closeButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    }
});
