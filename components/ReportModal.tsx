import { Brand } from '@/constants/theme';
import { profileService, ReportReason } from '@/services/profileService';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const REPORT_REASONS: { value: ReportReason; label: string; urgent?: boolean }[] = [
    { value: 'child_safety', label: 'Child safety concern (CSAE / CSAM)', urgent: true },
    { value: 'underage', label: 'Appears to be underage (under 18)', urgent: true },
    { value: 'harassment', label: 'Harassment or bullying' },
    { value: 'inappropriate', label: 'Inappropriate content or behavior' },
    { value: 'spam', label: 'Spam or fake account' },
    { value: 'scam', label: 'Scam or fraud' },
    { value: 'other', label: 'Other' },
];

interface ReportModalProps {
    visible: boolean;
    onClose: () => void;
    profileId: string;
    profileName?: string;
    onReported?: (blocked: boolean) => void;
}

export function ReportModal({
    visible,
    onClose,
    profileId,
    profileName,
    onReported,
}: ReportModalProps) {
    const [selectedReason, setSelectedReason] = useState<ReportReason>('child_safety');
    const [description, setDescription] = useState('');
    const [blockAlso, setBlockAlso] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!profileId || submitting) return;
        setSubmitting(true);
        try {
            await profileService.reportUser({
                reported_profile_id: profileId,
                reason: selectedReason,
                description: description.trim(),
                block_also: blockAlso,
            });
            setDescription('');
            onClose();
            Alert.alert(
                'Report Submitted',
                `Thank you for helping keep ${Brand.appName} safe. Our moderation team reviews all safety reports within 24 hours. For urgent child safety concerns, you can also email ${Brand.safetyEmail}.`,
                [{ text: 'OK', onPress: () => onReported?.(blockAlso) }]
            );
        } catch (error) {
            console.error('Failed to submit report:', error);
            Alert.alert('Error', 'Could not submit report. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            Report {profileName || 'User'}
                        </Text>
                        <TouchableOpacity onPress={onClose} disabled={submitting}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={styles.subtitle}>
                            Select a reason for your report. All reports are confidential.
                        </Text>

                        {REPORT_REASONS.map((item) => {
                            const selected = selectedReason === item.value;
                            return (
                                <TouchableOpacity
                                    key={item.value}
                                    style={[
                                        styles.reasonRow,
                                        selected && styles.reasonRowSelected,
                                    ]}
                                    onPress={() => setSelectedReason(item.value)}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                                        size={20}
                                        color={selected ? Brand.primary : '#999'}
                                    />
                                    <Text
                                        style={[
                                            styles.reasonLabel,
                                            selected && styles.reasonLabelSelected,
                                        ]}
                                    >
                                        {item.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}

                        <Text style={styles.inputLabel}>Additional details (optional)</Text>
                        <TextInput
                            style={styles.textArea}
                            placeholder="Share any context that can help our safety team..."
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                        />

                        <View style={styles.blockRow}>
                            <View style={{ flex: 1, marginRight: 12 }}>
                                <Text style={styles.blockTitle}>Also block this user</Text>
                                <Text style={styles.blockSubtitle}>
                                    They will no longer be able to view your profile or message you.
                                </Text>
                            </View>
                            <Switch
                                value={blockAlso}
                                onValueChange={setBlockAlso}
                                trackColor={{ false: '#DDD', true: Brand.primary }}
                            />
                        </View>
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={onClose}
                            disabled={submitting}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
                            onPress={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.submitText}>Submit Report</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: '85%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#111',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 14,
    },
    reasonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 8,
        gap: 10,
    },
    reasonRowSelected: {
        borderColor: Brand.primary,
        backgroundColor: Brand.primary + '08',
    },
    reasonLabel: {
        fontSize: 15,
        color: '#333',
        flex: 1,
    },
    reasonLabelSelected: {
        fontWeight: '700',
        color: '#111',
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#333',
        marginTop: 12,
        marginBottom: 6,
    },
    textArea: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 12,
        padding: 12,
        fontSize: 14,
        minHeight: 80,
        backgroundColor: '#FAFAFA',
    },
    blockRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    blockTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111',
    },
    blockSubtitle: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#DDD',
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#555',
    },
    submitBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: '#DC2626',
        alignItems: 'center',
    },
    submitText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#fff',
    },
});
