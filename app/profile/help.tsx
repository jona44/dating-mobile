import { APP_VARIANT, Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { useMemo, useState } from 'react';
import {
    Alert,
    Linking,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TopicAction =
    | { label: string; type: 'route'; route: '/profile/settings' | '/profile/preferences' | '/profile/safety' }
    | { label: string; type: 'deletion' }
    | { label: string; type: 'email'; email: string; subject: string };

interface HelpTopic {
    id: string;
    category: string;
    title: string;
    summary: string;
    steps: string[];
    action?: TopicAction;
}

const buildHelpTopics = (): HelpTopic[] => [
    {
        id: 'login-otp',
        category: 'Account & Login',
        title: 'Trouble with Login & Verification Codes',
        summary: `${Brand.appName} uses your phone number and a 6-digit SMS verification code to sign you in securely.`,
        steps: [
            'Check that you selected the correct country code before typing your phone number.',
            'If your local number starts with 0, try entering it without the leading 0.',
            'Wait up to 60 seconds for the SMS to arrive before tapping Resend Code.',
            'Make sure you have mobile signal and a stable internet connection, then try again.',
        ],
        action: {
            label: 'Email Support About Login',
            type: 'email',
            email: Brand.supportEmail,
            subject: `${Brand.appName} - Login / Verification Code Help`,
        },
    },
    {
        id: 'delete-account',
        category: 'Account & Privacy',
        title: 'How to Delete My Account & Data',
        summary: 'You can permanently delete your profile, photos, matches, likes, and chat history at any time.',
        steps: [
            'Open Settings from the top-right gear icon on your Profile tab.',
            'Tap "Request Account & Data Deletion" under Legal & Safety.',
            `If you cannot sign in, visit ${Brand.dataDeletionUrl} or email ${Brand.supportEmail} with your registered phone number.`,
        ],
        action: {
            label: 'Open Deletion Request Page',
            type: 'deletion',
        },
    },
    {
        id: 'report-profile',
        category: 'Safety',
        title: 'Reporting & Blocking a Fake or Unsafe Profile',
        summary: 'Every profile and chat includes tools to report suspicious, abusive, or fake accounts confidentially.',
        steps: [
            'Open the profile you want to report and tap the flag icon in the top-right corner (or the report option in chat).',
            'Choose the reason that best describes the issue (such as spam, scam, harassment, or underage/safety concern).',
            'Keep "Also block this user" enabled to immediately prevent them from viewing or messaging you.',
            'Our moderation team reviews all safety reports within 24 hours.',
        ],
        action: {
            label: 'Open Safety Center',
            type: 'route',
            route: '/profile/safety',
        },
    },
    {
        id: 'privacy-visibility',
        category: 'Privacy',
        title: APP_VARIANT === 'hiv_plus' ? 'Privacy, Visibility & Health Info Control' : 'Profile Privacy & Visibility Controls',
        summary:
            APP_VARIANT === 'hiv_plus'
                ? 'You control what appears on your profile and whether your card is shown in Discovery.'
                : 'You control who sees your profile in Discovery and what details are shared.',
        steps:
            APP_VARIANT === 'hiv_plus'
                ? [
                      'Your exact location is never shared with other users—only your city is displayed.',
                      'Optional fields like diagnosis year, treatment status, disclosure comfort, and support-seeking status are only shown if you choose to fill them in.',
                      'To pause appearing in Discovery while keeping existing matches and chats, turn off "Show me in discovery" in Match Preferences.',
                  ]
                : [
                      'Your exact location is never shared with other users—only your city is displayed.',
                      'You can update your bio, photos, and personal details anytime from Edit Profile.',
                      'To pause appearing in Discovery while keeping existing matches and chats, turn off "Show me in discovery" in Match Preferences.',
                  ],
        action: {
            label: 'Open Match Preferences',
            type: 'route',
            route: '/profile/preferences',
        },
    },
    {
        id: 'match-preferences',
        category: 'Discovery',
        title: 'Managing Match Preferences & Filters',
        summary: 'Customize who you see in Discovery by age range, gender, location, and background.',
        steps: [
            'Go to the Profile tab and tap "Match Preferences".',
            'Set your preferred gender, minimum/maximum age, country, city, nationality, and ethnicity.',
            'Tap Save in the top-right corner to refresh your Discovery feed immediately.',
        ],
        action: {
            label: 'Edit Match Preferences',
            type: 'route',
            route: '/profile/preferences',
        },
    },
    {
        id: 'free-and-ads',
        category: 'Billing & Ads',
        title: `Is ${Brand.appName} Free? (Subscriptions & Ads)`,
        summary: `${Brand.appName} is free to use and does not currently charge subscription fees.`,
        steps: [
            'Core features including Discovery, liking, matching, and messaging are completely free.',
            'There are no active paid subscriptions or recurring charges inside the app.',
            'The app is supported by occasional ads so everyone can connect for free.',
        ],
    },
];

export default function HelpScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedTopicId, setExpandedTopicId] = useState<string | null>('login-otp');
    const [fallbackEmailInfo, setFallbackEmailInfo] = useState<{
        title: string;
        email: string;
        subject: string;
    } | null>(null);

    const topics = useMemo(() => buildHelpTopics(), []);

    const filteredTopics = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return topics;
        return topics.filter(
            (topic) =>
                topic.title.toLowerCase().includes(query) ||
                topic.category.toLowerCase().includes(query) ||
                topic.summary.toLowerCase().includes(query) ||
                topic.steps.some((step) => step.toLowerCase().includes(query))
        );
    }, [searchQuery, topics]);

    const openEmailSupport = async (email: string, subject: string, title: string) => {
        const userDetails = [
            `App: ${Brand.appName}`,
            `Platform: ${Platform.OS}`,
            user?.phone_number ? `Account Phone: ${user.phone_number}` : null,
            user?.display_name ? `Display Name: ${user.display_name}` : null,
        ]
            .filter(Boolean)
            .join('\n');

        const body = `Hi ${Brand.appName} Team,\n\nPlease describe how we can help:\n\n\n---\n${userDetails}`;
        const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        try {
            const supported = await Linking.canOpenURL(mailtoUrl);
            if (supported) {
                await Linking.openURL(mailtoUrl);
                return;
            }
        } catch (err) {
            console.warn('Could not open mail client:', err);
        }

        setFallbackEmailInfo({ title, email, subject });
    };

    const openDataDeletion = async () => {
        try {
            if (Platform.OS === 'web') {
                await Linking.openURL(Brand.dataDeletionUrl);
                return;
            }
            await openBrowserAsync(Brand.dataDeletionUrl, {
                presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
            });
        } catch (err) {
            console.error('Failed to open data deletion page:', err);
            Alert.alert('Unable to Open Link', `You can visit ${Brand.dataDeletionUrl} in your browser.`);
        }
    };

    const handleTopicAction = (action: TopicAction) => {
        if (action.type === 'route') {
            router.push(action.route);
        } else if (action.type === 'deletion') {
            openDataDeletion();
        } else if (action.type === 'email') {
            openEmailSupport(action.email, action.subject, 'Email Support');
        }
    };

    const toggleTopic = (id: string) => {
        setExpandedTopicId((prev) => (prev === id ? null : id));
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help & Support</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <View style={styles.searchSection}>
                    <Text style={styles.searchTitle}>How can we help you?</Text>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color={Brand.primary} />
                        <TextInput
                            placeholder="Search help articles..."
                            style={styles.searchInput}
                            placeholderTextColor="#999"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            returnKeyType="search"
                            clearButtonMode="while-editing"
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
                                <Ionicons name="close-circle" size={18} color="#999" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {searchQuery.trim() ? `Results (${filteredTopics.length})` : 'Popular Topics'}
                    </Text>

                    {filteredTopics.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="help-buoy-outline" size={36} color="#BBB" />
                            <Text style={styles.emptyTitle}>No matching help articles</Text>
                            <Text style={styles.emptySubtitle}>
                                Try another keyword or reach out to our support team directly below.
                            </Text>
                            <TouchableOpacity style={styles.emptyResetBtn} onPress={() => setSearchQuery('')}>
                                <Text style={styles.emptyResetText}>Show All Topics</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        filteredTopics.map((topic) => {
                            const isExpanded = expandedTopicId === topic.id || searchQuery.trim().length > 0;
                            return (
                                <View key={topic.id} style={styles.topicCard}>
                                    <TouchableOpacity
                                        style={styles.helpRow}
                                        onPress={() => toggleTopic(topic.id)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.helpHeaderText}>
                                            <Text style={styles.topicCategory}>{topic.category}</Text>
                                            <Text style={styles.helpText}>{topic.title}</Text>
                                        </View>
                                        <Ionicons
                                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                            size={20}
                                            color="#999"
                                        />
                                    </TouchableOpacity>

                                    {isExpanded && (
                                        <View style={styles.topicBody}>
                                            <Text style={styles.topicSummary}>{topic.summary}</Text>
                                            {topic.steps.map((step, index) => (
                                                <View key={index} style={styles.stepRow}>
                                                    <View style={styles.stepBullet}>
                                                        <Text style={styles.stepBulletText}>{index + 1}</Text>
                                                    </View>
                                                    <Text style={styles.stepText}>{step}</Text>
                                                </View>
                                            ))}

                                            {topic.action && (
                                                <TouchableOpacity
                                                    style={styles.topicActionBtn}
                                                    onPress={() => handleTopicAction(topic.action!)}
                                                    activeOpacity={0.8}
                                                >
                                                    <Text style={styles.topicActionText}>{topic.action.label}</Text>
                                                    <Ionicons name="arrow-forward" size={16} color={Brand.primary} />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    )}
                                </View>
                            );
                        })
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Contact Us</Text>

                    <TouchableOpacity
                        style={styles.contactCard}
                        onPress={() =>
                            openEmailSupport(
                                Brand.supportEmail,
                                `${Brand.appName} Support Request`,
                                'Email Support'
                            )
                        }
                        activeOpacity={0.75}
                    >
                        <View style={styles.contactIconCircle}>
                            <Ionicons name="mail" size={22} color={Brand.primary} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactLabel}>Email Support</Text>
                            <Text style={styles.contactSub}>{Brand.supportEmail} • 24–48h response</Text>
                        </View>
                        <Ionicons name="open-outline" size={18} color="#BBB" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.contactCard}
                        onPress={() =>
                            openEmailSupport(
                                Brand.safetyEmail,
                                `${Brand.appName} Safety Inquiry`,
                                'Contact Safety Team'
                            )
                        }
                        activeOpacity={0.75}
                    >
                        <View style={styles.contactIconCircle}>
                            <Ionicons name="shield-checkmark" size={22} color={Brand.primary} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactLabel}>Contact Safety Team</Text>
                            <Text style={styles.contactSub}>{Brand.safetyEmail} • Urgent safety & abuse (24h)</Text>
                        </View>
                        <Ionicons name="open-outline" size={18} color="#BBB" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.contactCard}
                        onPress={() => router.push('/profile/safety')}
                        activeOpacity={0.75}
                    >
                        <View style={styles.contactIconCircle}>
                            <Ionicons name="book-outline" size={22} color={Brand.primary} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactLabel}>Safety Center & Guidelines</Text>
                            <Text style={styles.contactSub}>Reporting guides, online safety & crisis resources</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#BBB" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.contactCard}
                        onPress={openDataDeletion}
                        activeOpacity={0.75}
                    >
                        <View style={styles.contactIconCircle}>
                            <Ionicons name="trash-outline" size={22} color={Brand.primary} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactLabel}>Account & Data Deletion</Text>
                            <Text style={styles.contactSub}>Submit a permanent account deletion request</Text>
                        </View>
                        <Ionicons name="open-outline" size={18} color="#BBB" />
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                visible={!!fallbackEmailInfo}
                transparent
                animationType="fade"
                onRequestClose={() => setFallbackEmailInfo(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalIconWrap}>
                            <Ionicons name="mail" size={28} color={Brand.primary} />
                        </View>
                        <Text style={styles.modalTitle}>{fallbackEmailInfo?.title}</Text>
                        <Text style={styles.modalText}>
                            No email app was detected on this device. You can email our team directly from any email client:
                        </Text>
                        <View style={styles.emailBox}>
                            <Text selectable style={styles.emailValue}>{fallbackEmailInfo?.email}</Text>
                        </View>
                        <Text style={styles.modalHint}>
                            Subject: {fallbackEmailInfo?.subject}
                            {user?.phone_number ? `\nInclude your phone number (${user.phone_number}) so we can locate your account.` : ''}
                        </Text>
                        <TouchableOpacity
                            style={styles.modalCloseBtn}
                            onPress={() => setFallbackEmailInfo(null)}
                        >
                            <Text style={styles.modalCloseText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    headerTitle: { fontSize: 22, fontWeight: '800' },
    content: { paddingBottom: 40 },
    searchSection: { padding: 25, backgroundColor: Brand.primary + '08' },
    searchTitle: { fontSize: 22, fontWeight: '800', marginBottom: 15 },
    searchBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Brand.primary + '20',
    },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#111' },
    section: { marginTop: 28, paddingHorizontal: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14, color: '#111' },
    topicCard: {
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        backgroundColor: '#fff',
        marginBottom: 10,
        overflow: 'hidden',
    },
    helpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    helpHeaderText: { flex: 1, paddingRight: 12 },
    topicCategory: {
        fontSize: 11,
        fontWeight: '700',
        color: Brand.primary,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
        marginBottom: 3,
    },
    helpText: { fontSize: 16, fontWeight: '600', color: '#222' },
    topicBody: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 4,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
        backgroundColor: '#FAFAFA',
    },
    topicSummary: {
        fontSize: 14,
        color: '#444',
        lineHeight: 20,
        marginTop: 8,
        marginBottom: 12,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    stepBullet: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: Brand.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        marginTop: 1,
    },
    stepBulletText: {
        fontSize: 11,
        fontWeight: '700',
        color: Brand.primary,
    },
    stepText: {
        flex: 1,
        fontSize: 13.5,
        color: '#555',
        lineHeight: 20,
    },
    topicActionBtn: {
        marginTop: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Brand.primary + '35',
        backgroundColor: Brand.primary + '08',
    },
    topicActionText: {
        fontSize: 14,
        fontWeight: '700',
        color: Brand.primary,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        backgroundColor: '#FAFAFA',
    },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginTop: 10 },
    emptySubtitle: { fontSize: 13, color: '#666', textAlign: 'center', marginTop: 4, lineHeight: 19 },
    emptyResetBtn: {
        marginTop: 14,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Brand.primary + '12',
    },
    emptyResetText: { color: Brand.primary, fontWeight: '700', fontSize: 13 },
    contactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    contactIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Brand.primary + '10',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    contactInfo: { flex: 1, paddingRight: 8 },
    contactLabel: { fontSize: 16, fontWeight: '700', color: '#111' },
    contactSub: { fontSize: 13, color: '#666', marginTop: 2 },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        width: '100%',
        maxWidth: 380,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
    },
    modalIconWrap: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Brand.primary + '12',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
    },
    modalTitle: { fontSize: 19, fontWeight: '800', color: '#111', marginBottom: 8 },
    modalText: { fontSize: 14, color: '#555', textAlign: 'center', lineHeight: 20 },
    emailBox: {
        marginTop: 14,
        marginBottom: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        backgroundColor: '#F5F5F5',
        borderWidth: 1,
        borderColor: '#E5E5E5',
    },
    emailValue: { fontSize: 15, fontWeight: '700', color: Brand.primary },
    modalHint: { fontSize: 12.5, color: '#666', textAlign: 'center', lineHeight: 18, marginBottom: 18 },
    modalCloseBtn: {
        width: '100%',
        paddingVertical: 13,
        borderRadius: 12,
        backgroundColor: Brand.primary,
        alignItems: 'center',
    },
    modalCloseText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
