import { Brand } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SafetyScreen() {
    const router = useRouter();

    const navigateToGuide = (type: string) => {
        router.push({ pathname: '/profile/guide', params: { type } });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Safety Center</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.banner}>
                    <Ionicons name="shield-checkmark" size={60} color={Brand.primary} />
                    <Text style={styles.bannerTitle}>Your safety is our priority</Text>
                    <Text style={styles.bannerSubtitle}>We&apos;re here to support you and ensure a safe, respectful experience for everyone.</Text>
                </View>

                <View style={styles.guideSection}>
                    <Text style={styles.sectionTitle}>Essential Guides</Text>
                    <SafetyCard
                        icon="eye"
                        title="Stay Safe Online"
                        description="Learn how to spot red flags and protect your personal information from scammers."
                        onPress={() => navigateToGuide('online')}
                    />
                    <SafetyCard
                        icon="people"
                        title="Meeting in Person"
                        description="Tips for meeting your matches safely, choosing public locations, and telling friends."
                        onPress={() => navigateToGuide('meeting')}
                    />
                    <SafetyCard
                        icon="book"
                        title="Community Guidelines"
                        description="Read about our expectations for behavior and what we do not allow."
                        onPress={() => navigateToGuide('guidelines')}
                    />
                    <SafetyCard
                        icon="shield"
                        title="Child Safety Standards"
                        description="Our 18+ policy, zero tolerance for CSAE/CSAM, and reporting commitments."
                        onPress={() => navigateToGuide('child_safety')}
                    />
                </View>

                <View style={styles.guideSection}>
                    <Text style={styles.sectionTitle}>Safety Standards & Contact</Text>
                    <SafetyCard
                        icon="document-text"
                        title="Published Safety Standards"
                        description="Read our full published safety standards and moderation policies."
                        onPress={() => router.push({ pathname: '/profile/legal', params: { type: 'safety' } })}
                    />
                    <SafetyCard
                        icon="mail"
                        title="Contact Safety Team"
                        description={`Email ${Brand.safetyEmail} for safety concerns (24h response).`}
                        onPress={() => Linking.openURL(`mailto:${Brand.safetyEmail}?subject=${encodeURIComponent(`${Brand.appName} Safety Inquiry`)}`)}
                    />
                </View>

                <View style={styles.guideSection}>
                    <Text style={styles.sectionTitle}>Reporting & Privacy</Text>
                    <SafetyCard
                        icon="alert-circle"
                        title="How to Report"
                        description="Step-by-step guide on how to report profiles that violate our rules."
                        onPress={() => router.push('/profile/help')}
                    />
                    <SafetyCard
                        icon="lock-closed"
                        title="Privacy & Data Management"
                        description="Understand how your data is used and how you can control your visibility."
                        onPress={() => router.push('/profile/settings')}
                    />
                    <SafetyCard
                        icon="hand-left"
                        title="Harassment Resources"
                        description="External resources for dealing with harassment or online abuse."
                        onPress={() => navigateToGuide('harassment')}
                    />
                </View>

                <View style={styles.guideSection}>
                    <Text style={styles.sectionTitle}>Crisis Support</Text>
                    <TouchableOpacity
                        style={[styles.card, styles.emergencyCard]}
                        onPress={() => Linking.openURL('tel:911')}
                    >
                        <View style={[styles.cardIcon, { backgroundColor: '#FFEDED' }]}>
                            <Ionicons name="call" size={24} color="#FF4B4B" />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={[styles.cardTitle, { color: '#FF4B4B' }]}>Emergency Services</Text>
                            <Text style={styles.cardDescription}>In case of immediate danger, call your local emergency services.</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CCC" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.helpCenterButton}
                    onPress={() => router.push('/profile/help')}
                >
                    <Text style={styles.helpCenterText}>Visit Help Center</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const SafetyCard = ({ icon, title, description, onPress }: { icon: any, title: string, description: string, onPress?: () => void }) => (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.cardIcon}>
            <Ionicons name={icon} size={24} color={Brand.primary} />
        </View>
        <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardDescription}>{description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#CCC" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    backButton: { marginRight: 15 },
    headerTitle: { fontSize: 22, fontWeight: '800' },
    content: { paddingBottom: 40 },
    banner: {
        padding: 40,
        alignItems: 'center',
        backgroundColor: Brand.primary + '08',
        marginBottom: 20,
    },
    bannerTitle: { fontSize: 24, fontWeight: '800', marginTop: 15, textAlign: 'center' },
    bannerSubtitle: { fontSize: 16, color: '#666', marginTop: 10, textAlign: 'center', lineHeight: 22 },
    guideSection: { paddingHorizontal: 20, marginTop: 25 },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 15, color: '#333' },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    emergencyCard: {
        borderColor: '#FFD1D1',
        backgroundColor: '#FFFBFA',
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Brand.primary + '08',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    cardContent: { flex: 1 },
    cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
    cardDescription: { fontSize: 13, color: '#666', lineHeight: 18 },
    helpCenterButton: {
        margin: 20,
        marginTop: 40,
        padding: 18,
        borderRadius: 12,
        backgroundColor: Brand.primary,
        alignItems: 'center',
    },
    helpCenterText: { color: '#fff', fontWeight: '700', fontSize: 16 }
});

