import { Brand } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HelpScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help & Support</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.searchSection}>
                    <Text style={styles.searchTitle}>How can we help you?</Text>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color={Brand.primary} />
                        <TextInput
                            placeholder="Search help articles..."
                            style={styles.searchInput}
                            placeholderTextColor="#999"
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Popular Topics</Text>
                    <HelpItem title="Trouble with Login" />
                    <HelpItem title="How to delete my account" />
                    <HelpItem title="Reporting a fake profile" />
                    <HelpItem title="Managing my subscription" />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Contact Us</Text>
                    <TouchableOpacity style={styles.contactCard}>
                        <Ionicons name="mail" size={24} color={Brand.primary} />
                        <Text style={styles.contactLabel}>Email Support</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.contactCard}>
                        <Ionicons name="chatbubbles" size={24} color={Brand.primary} />
                        <Text style={styles.contactLabel}>Live Chat</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const HelpItem = ({ title }: { title: string }) => (
    <TouchableOpacity style={styles.helpRow}>
        <Text style={styles.helpText}>{title}</Text>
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
    searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
    section: { marginTop: 30, paddingHorizontal: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 15 },
    helpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    helpText: { fontSize: 16, color: '#333' },
    contactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    contactLabel: { marginLeft: 15, fontSize: 16, fontWeight: '600' },
});
