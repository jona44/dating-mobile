import { Brand } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const LEGAL_CONTENT: Record<string, any> = {
    privacy: {
        title: 'Privacy Policy',
        lastUpdated: 'January 23, 2026',
        sections: [
            {
                title: 'Information We Collect',
                content: 'We collect information you provide directly to us when you create an account, including your name, phone number, photos, and location. We also collect usage data to improve our services.',
            },
            {
                title: 'How We Use Information',
                content: 'Your information is used to provide the dating service, match you with relevant profiles, and ensure a safe environment through moderation and verification.',
            },
            {
                title: 'Information Sharing',
                content: 'We do not sell your personal data. We only share information with your consent or when required by law. Your profile is visible to other users of the application.',
            },
            {
                title: 'Your Choices & Account Deletion',
                content: `You can update your profile, change your location settings, or request that your account and associated data be permanently deleted at any time via our deletion request page: ${Brand.dataDeletionUrl}`,
            },
        ],
    },
    terms: {
        title: 'Terms of Service',
        lastUpdated: 'January 23, 2026',
        sections: [
            {
                title: 'Eligibility',
                content: 'You must be at least 18 years old to use our services. By using the app, you represent that you meet this requirement.',
            },
            {
                title: 'User Conduct',
                content: 'You agree to treat other users with respect. Harassment, hate speech, and illegal activities are strictly prohibited.',
            },
            {
                title: 'Content Ownership',
                content: 'You retain ownership of the photos and text you upload, but you grant us a license to display and use that content within the app.',
            },
            {
                title: 'Termination',
                content: 'We reserve the right to suspend or terminate accounts that violate our terms or community guidelines.',
            },
        ],
    },
    cookies: {
        title: 'Cookie Policy',
        lastUpdated: 'January 23, 2026',
        sections: [
            {
                title: 'What are Cookies?',
                content: 'Cookies and similar technologies allow us to remember your preferences and recognize you when you return to the app.',
            },
            {
                title: 'Why We Use Them',
                content: 'We use technologies to keep you logged in, understand how people use the app, and improve the overall user experience.',
            },
        ],
    },
    safety: {
        title: 'Safety Standards',
        lastUpdated: 'November 29, 2026',
        sections: [
            {
                title: '1. Age Restriction (18+)',
                content: `You must be at least 18 years old to use ${Brand.appName}. Accounts belonging to individuals under 18 are immediately terminated upon discovery.`,
            },
            {
                title: '2. Child Safety & Zero Tolerance for CSAE/CSAM',
                content: `${Brand.appName} has zero tolerance for Child Sexual Abuse Material (CSAM) or Child Sexual Exploitation and Abuse (CSAE). We report all identified instances to the National Center for Missing & Exploited Children (NCMEC) and cooperate fully with law enforcement.`,
            },
            {
                title: '3. In-App Reporting & Blocking',
                content: 'Users can block or report any profile, photo, or message directly within the app. All safety reports are prioritized and reviewed within 24 hours.',
            },
            {
                title: '4. Designated Safety Contact',
                content: `For safety concerns, child safety reports, or policy questions, contact our safety team at ${Brand.safetyEmail}. We aim to respond within 24 hours.`,
            },
        ],
    },
    data_deletion: {
        title: 'Account & Data Deletion',
        lastUpdated: 'November 30, 2026',
        sections: [
            {
                title: 'Request Account & Data Deletion',
                content: `You can request that your ${Brand.appName} account and all associated personal data (profile details, photos, matches, likes, and messages) be permanently deleted at any time.`,
            },
            {
                title: 'How to Submit a Request',
                content: `Tap the button below to open our Account & Data Deletion Request page (${Brand.dataDeletionUrl}), where you can submit a deletion request even if you no longer have access to the app.`,
            },
        ],
    },
};

export default function LegalScreen() {
    const { type } = useLocalSearchParams<{ type: string }>();
    const router = useRouter();
    const activeType = type || 'privacy';
    const content = LEGAL_CONTENT[activeType];

    if (!content) return null;

    const openDataDeletion = async () => {
        if (Platform.OS === 'web') {
            await Linking.openURL(Brand.dataDeletionUrl);
            return;
        }
        await openBrowserAsync(Brand.dataDeletionUrl, {
            presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{content.title}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.lastUpdated}>Last Updated: {content.lastUpdated}</Text>

                {content.sections.map((section: any, index: number) => (
                    <View key={index} style={styles.section}>
                        <Text style={styles.sectionTitle}>{section.title}</Text>
                        <Text style={styles.sectionText}>{section.content}</Text>
                    </View>
                ))}

                {(activeType === 'privacy' || activeType === 'data_deletion') && (
                    <TouchableOpacity style={styles.deletionLinkButton} onPress={openDataDeletion}>
                        <Text style={styles.deletionLinkText}>Request Account & Data Deletion</Text>
                        <Ionicons name="open-outline" size={18} color="#fff" />
                    </TouchableOpacity>
                )}

                <View style={styles.footer}>
                    <Text style={styles.footerText}>© 2026 {Brand.appName}. All rights reserved.</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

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
    headerTitle: { fontSize: 20, fontWeight: '800' },
    content: { padding: 25 },
    lastUpdated: {
        fontSize: 14,
        color: '#999',
        marginBottom: 30,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
        marginBottom: 10,
    },
    sectionText: {
        fontSize: 15,
        color: '#444',
        lineHeight: 24,
    },
    footer: {
        marginTop: 20,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
        alignItems: 'center',
        marginBottom: 40,
    },
    footerText: {
        fontSize: 12,
        color: '#999',
    },
    deletionLinkButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: Brand.primary,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        marginBottom: 20,
    },
    deletionLinkText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
});
