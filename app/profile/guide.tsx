import { Brand } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SAFETY_CONTENT: Record<string, any> = {
    online: {
        title: 'Stay Safe Online',
        icon: 'eye',
        sections: [
            {
                title: 'Protect Your Information',
                content: 'Never share personal information, such as your social security number, home or work address, or details about your daily routine (e.g., that you go to a certain gym every Monday) with people you don’t know.',
            },
            {
                title: 'Stay on the Platform',
                content: 'Keep conversations on the app while you’re getting to know someone. Because users on the platform are subject to our safety filters, staying on the app provides an extra layer of protection.',
            },
            {
                title: 'Be Wary of Financial Requests',
                content: 'Never send money, especially via wire transfer, even if the person claims to be in an emergency. Sending money is like sending cash: once it’s gone, it’s gone.',
            },
            {
                title: 'Report All Suspicious Behavior',
                content: 'You know when someone has crossed the line. If you encounter suspicious behavior, report it immediately so we can take action.',
            },
        ],
    },
    meeting: {
        title: 'Meeting in Person',
        icon: 'people',
        sections: [
            {
                title: 'Meet in Public',
                content: 'Meet for the first few times in a populated, public place — never at your home, your date’s home, or any other private location.',
            },
            {
                title: 'Tell a Friend',
                content: 'Tell a friend or family member about your plans, including when and where you’re going. Ensure your phone is fully charged and with you at all times.',
            },
            {
                title: 'Be in Control of Your Transport',
                content: 'We want you to be in control of how you get to and from your date so that you can leave whenever you want. If you’re driving yourself, it’s a good idea to have a backup plan.',
            },
            {
                title: 'Know Your Limits',
                content: 'Be aware of the effects of drugs or alcohol on you specifically — they can cloud your judgment and your focus. If your date tries to press you to use drugs or drink more than you’re comfortable with, hold your ground and end the date.',
            },
        ],
    },
    guidelines: {
        title: 'Community Guidelines',
        icon: 'book',
        sections: [
            {
                title: 'Respect Each Other',
                content: 'Our community is built on mutual respect. Harassment, bullying, or hate speech of any kind is strictly prohibited.',
            },
            {
                title: 'No Illegal Content',
                content: 'Promotion of illegal acts or commercial activity is not allowed and will result in permanent account termination.',
            },
            {
                title: 'Authenticity',
                content: 'Be yourself. Catfishing and impersonation are not tolerated. Use your own photos and provide accurate information.',
            },
            {
                title: 'One Account Per User',
                content: 'To keep our community safe, we only allow one account per person. Creating multiple accounts or fake profiles is against our rules.',
            },
        ],
    },
    harassment: {
        title: 'Harassment Resources',
        icon: 'hand-left',
        sections: [
            {
                title: 'Reporting Harassment',
                content: 'If you experience harassment on or off the app, please use our reporting tool. We take these reports very seriously.',
            },
            {
                title: 'Blocking',
                content: 'You can block anyone at any time. This will prevent them from seeing your profile or contacting you again.',
            },
            {
                title: 'External Support',
                content: 'If you are in immediate danger, contact local law enforcement. For emotional support, consider reaching out to specialized organizations like RAINN or local support centers.',
            },
        ],
    },
    child_safety: {
        title: 'Child Safety Standards',
        icon: 'shield-checkmark',
        sections: [
            {
                title: 'Strict 18+ Age Requirement',
                content: `${Brand.appName} is strictly for adults aged 18 and older. We verify age at registration and immediately terminate any account suspected of belonging to a minor.`,
            },
            {
                title: 'Zero Tolerance for CSAE & CSAM',
                content: 'We maintain zero tolerance for Child Sexual Abuse Material (CSAM) or Child Sexual Exploitation and Abuse (CSAE). Any user engaging in or soliciting such activity is permanently banned.',
            },
            {
                title: 'Reporting & Law Enforcement Cooperation',
                content: 'We report all identified instances of CSAM to the National Center for Missing & Exploited Children (NCMEC) and cooperate fully with law enforcement authorities. Users can report suspected underage accounts or unsafe behavior directly in-app.',
            },
            {
                title: 'Safety Contact',
                content: `To report child safety concerns or reach our designated safety team directly, email ${Brand.safetyEmail}. We aim to respond to all safety inquiries within 24 hours.`,
            },
        ],
    },
};

export default function SafetyGuideScreen() {
    const { type } = useLocalSearchParams<{ type: string }>();
    const router = useRouter();
    const content = SAFETY_CONTENT[type || 'online'];

    if (!content) return null;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{content.title}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.iconHeader}>
                    <View style={styles.iconCircle}>
                        <Ionicons name={content.icon} size={40} color={Brand.primary} />
                    </View>
                </View>

                {content.sections.map((section: any, index: number) => (
                    <View key={index} style={styles.section}>
                        <Text style={styles.sectionTitle}>{section.title}</Text>
                        <Text style={styles.sectionText}>{section.content}</Text>
                    </View>
                ))}

                <TouchableOpacity
                    style={styles.backToCenter}
                    onPress={() => router.back()}
                >
                    <Text style={styles.backToCenterText}>Back to Safety Center</Text>
                </TouchableOpacity>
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
    iconHeader: {
        alignItems: 'center',
        marginBottom: 30,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Brand.primary + '08',
        justifyContent: 'center',
        alignItems: 'center',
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
        color: '#666',
        lineHeight: 24,
    },
    backToCenter: {
        marginTop: 20,
        padding: 18,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EEE',
        alignItems: 'center',
        marginBottom: 40,
    },
    backToCenterText: {
        fontWeight: '700',
        color: Brand.primary,
    },
});
