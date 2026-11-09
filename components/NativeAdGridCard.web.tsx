import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const NativeAdGridCard = () => {
    return (
        <View style={styles.card}>
            <View style={styles.placeholder}>
                <Text style={styles.placeholderText}>
                    Ad
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        margin: 8,
        height: 250,
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#eee',
        borderStyle: 'dashed',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#adb5bd',
        fontSize: 14,
        fontWeight: '600',
    },
});
