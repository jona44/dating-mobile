import { AdBanner } from '@/components/AdBanner';
import { ReportModal } from '@/components/ReportModal';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ChatRoom() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [message, setMessage] = useState('');
    const [reportModalVisible, setReportModalVisible] = useState(false);
    const { messages, activeConversation, connectToRoom, sendMessage, disconnect, isConnected } = useChat();
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (id) {
            connectToRoom(id);
        }
        return () => disconnect();
    }, [id]);

    const handleSend = () => {
        if (message.trim() && id) {
            sendMessage(message, id);
            setMessage('');
        }
    };

    const formatTime = (isoString: string) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatLastSeen = (isoString: string) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        const now = new Date();
        const diff = (now.getTime() - d.getTime()) / 1000;

        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return d.toLocaleDateString();
    };

    const otherPerson = activeConversation?.other_participant;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Ionicons name="chevron-back" size={28} color="#000" />
                        </TouchableOpacity>
                        <View style={styles.headerInfo}>
                            <Text style={styles.headerTitle}>
                                {otherPerson?.display_name || 'Chat'}
                            </Text>
                            {otherPerson && (
                                <View style={styles.statusRow}>
                                    <View style={[
                                        styles.statusDot,
                                        { backgroundColor: otherPerson.is_online ? '#4ADE80' : '#CBD5E1' }
                                    ]} />
                                    <Text style={styles.statusText}>
                                        {otherPerson.is_online ? 'Online' : `Last seen ${formatLastSeen(otherPerson.last_seen)}`}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                    {otherPerson?.id ? (
                        <TouchableOpacity
                            onPress={() => setReportModalVisible(true)}
                            style={{ padding: 4 }}
                            accessibilityLabel="Report user"
                        >
                            <Ionicons name="flag-outline" size={22} color="#DC2626" />
                        </TouchableOpacity>
                    ) : (
                        <View style={{ width: 28 }} />
                    )}
                </View>

                {/* Ad Banner at the top for better UX */}
                <View style={styles.adContainer}>
                    <AdBanner />
                </View>

                <FlatList
                    data={messages}
                    keyExtractor={(item, index) => item.id ?? `${item.sender}-${index}`}
                    renderItem={({ item }) => (
                        <View style={[
                            styles.messageContainer,
                            item.sender === user?.id ? styles.myMessage : styles.theirMessage
                        ]}>
                            <View style={[
                                styles.bubble,
                                item.sender === user?.id ? styles.myBubble : styles.theirBubble
                            ]}>
                                <Text style={[
                                    styles.messageText,
                                    item.sender === user?.id ? styles.myText : styles.theirText
                                ]}>
                                    {item.content}
                                </Text>
                                <Text style={[
                                    styles.timestamp,
                                    item.sender === user?.id ? styles.myTimestamp : styles.theirTimestamp
                                ]}>
                                    {formatTime(item.timestamp)}
                                </Text>
                            </View>
                        </View>
                    )}
                    contentContainerStyle={styles.messageList}
                    inverted
                    style={{ flex: 1 }}
                />

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Type a message..."
                        value={message}
                        onChangeText={setMessage}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, !message.trim() && styles.disabledSend]}
                        onPress={handleSend}
                        disabled={!message.trim()}
                    >
                        <Ionicons name="send" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {otherPerson?.id && (
                <ReportModal
                    visible={reportModalVisible}
                    onClose={() => setReportModalVisible(false)}
                    profileId={otherPerson.id}
                    profileName={otherPerson.display_name}
                    onReported={(blocked) => {
                        if (blocked) router.back();
                    }}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    adContainer: {
        alignItems: 'center',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerInfo: {
        justifyContent: 'center',
    },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        color: '#64748B',
    },
    messageList: { padding: 20 },
    messageContainer: { marginVertical: 5, flexDirection: 'row' },
    myMessage: { justifyContent: 'flex-end' },
    theirMessage: { justifyContent: 'flex-start' },
    bubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 20,
    },
    myBubble: { backgroundColor: Brand.primary, borderBottomRightRadius: 5 },
    theirBubble: { backgroundColor: '#F0F0F0', borderBottomLeftRadius: 5 },
    messageText: { fontSize: 16 },
    myText: { color: '#fff' },
    theirText: { color: '#000' },
    timestamp: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    myTimestamp: { color: 'rgba(255, 255, 255, 0.7)' },
    theirTimestamp: { color: '#94A3B8' },
    inputContainer: {
        flexDirection: 'row',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        alignItems: 'center',
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: '#F8F9FA',
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 10,
        maxHeight: 100,
        fontSize: 16,
    },
    sendButton: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: Brand.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledSend: { opacity: 0.5 },
});
