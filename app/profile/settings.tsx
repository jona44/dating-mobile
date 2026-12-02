import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [pushEnabled, setPushEnabled] = useState(true);
    const [discoveryEnabled, setDiscoveryEnabled] = useState(true);

    const navigateToLegal = (type: string) => {
        router.push({ pathname: '/profile/legal', params: { type } });
    };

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
                <Text style={styles.headerTitle}>Settings</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account Settings</Text>
                    <SettingItem label="Phone Number" value={user?.phone_number || ''} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notifications</Text>
                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Push Notifications</Text>
                        <Switch
                            value={pushEnabled}
                            onValueChange={setPushEnabled}
                            trackColor={{ false: '#DDD', true: Brand.primary }}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Discovery</Text>
                    <View style={styles.settingRow}>
                        <Text style={styles.settingLabel}>Show me on Discovery</Text>
                        <Switch
                            value={discoveryEnabled}
                            onValueChange={setDiscoveryEnabled}
                            trackColor={{ false: '#DDD', true: Brand.primary }}
                        />
                    </View>
                    <SettingItem label="Maximum Distance" value="50 km" />
                    <SettingItem label="Age Range" value="18 - 35" />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Legal & Safety</Text>
                    <SettingItem
                        label="Safety Standards"
                        onPress={() => navigateToLegal('safety')}
                    />
                    <SettingItem
                        label="Privacy Policy"
                        onPress={() => navigateToLegal('privacy')}
                    />
                    <SettingItem
                        label="Terms of Service"
                        onPress={() => navigateToLegal('terms')}
                    />
                    <SettingItem
                        label="Cookie Policy"
                        onPress={() => navigateToLegal('cookies')}
                    />
                    <SettingItem
                        label="Request Account & Data Deletion"
                        onPress={openDataDeletion}
                    />
                </View>

                <TouchableOpacity style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>Delete Account</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const SettingItem = ({ label, value, onPress }: { label: string, value?: string, onPress?: () => void }) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
        <Text style={styles.settingLabel}>{label}</Text>
        <View style={styles.settingValueContainer}>
            {value && <Text style={styles.settingValue}>{value}</Text>}
            <Ionicons name="chevron-forward" size={20} color="#CCC" />
        </View>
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
    section: { marginTop: 25, paddingHorizontal: 20 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#666', marginBottom: 10, textTransform: 'uppercase' },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    settingLabel: { fontSize: 16, fontWeight: '500', color: '#000' },
    settingValueContainer: { flexDirection: 'row', alignItems: 'center' },
    settingValue: { fontSize: 16, color: '#666', marginRight: 10 },
    deleteButton: {
        marginTop: 40,
        marginHorizontal: 20,
        padding: 15,
        borderRadius: 12,
        backgroundColor: Brand.primary + '08',
        alignItems: 'center',
    },
    deleteButtonText: { color: Brand.primary, fontWeight: '700', fontSize: 16 },
});
