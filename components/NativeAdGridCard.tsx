import { isAdMobAvailable } from '@/services/AdService';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

const adMobAvailable = isAdMobAvailable();

// Dynamically import Native Ad components
let NativeAdView: any, HeadlineView: any, CallToActionView: any, ImageView: any, TestIds: any;

if (adMobAvailable) {
    try {
        const GoogleAds = require('react-native-google-mobile-ads');
        NativeAdView = GoogleAds.NativeAdView;
        HeadlineView = GoogleAds.HeadlineView;
        CallToActionView = GoogleAds.CallToActionView;
        ImageView = GoogleAds.ImageView;
        TestIds = GoogleAds.TestIds;
    } catch (e) {
        console.warn('Native Ad module not found');
    }
}

const adUnitId = __DEV__
    ? TestIds?.NATIVE || 'ca-app-pub-3940256099942544/2247696110'
    : 'YOUR_NATIVE_AD_ID'; // Replace with actual ID

export const NativeAdGridCard = () => {
    const nativeAdRef = useRef<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const isModuleReady = adMobAvailable && NativeAdView && HeadlineView && ImageView && CallToActionView;

    if (!isModuleReady) {
        return (
            <View style={styles.card}>
                <View style={styles.placeholder}>
                    <Text style={styles.placeholderText}>
                        {!adMobAvailable ? 'Ad' : 'Ad...'}
                    </Text>
                </View>
            </View>
        );
    }

    if (error) return null;

    return (
        <View style={styles.card}>
            <NativeAdView
                ref={nativeAdRef}
                adUnitID={adUnitId}
                onAdLoaded={() => {
                    setLoading(false);
                }}
                onAdFailedToLoad={(err: any) => {
                    console.warn('Native Ad Grid failed to load:', err.message);
                    setError(true);
                }}
                style={styles.adView}
            >
                <View style={styles.contentContainer}>
                    {ImageView && <ImageView style={styles.image} />}

                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.gradient}
                    >
                        <View style={styles.info}>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>AD</Text>
                            </View>

                            {HeadlineView && (
                                <HeadlineView
                                    style={styles.headline}
                                    numberOfLines={1}
                                />
                            )}

                            {CallToActionView && (
                                <CallToActionView
                                    style={styles.cta}
                                    textStyle={styles.ctaText}
                                />
                            )}
                        </View>
                    </LinearGradient>

                    {loading && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="small" color="#FF0080" />
                        </View>
                    )}
                </View>
            </NativeAdView>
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
        backgroundColor: '#fff',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    adView: {
        flex: 1,
    },
    contentContainer: {
        flex: 1,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70%',
        justifyContent: 'flex-end',
        padding: 12,
    },
    info: {
        gap: 6,
    },
    badge: {
        backgroundColor: '#FFD700',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    badgeText: {
        color: '#000',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    headline: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    cta: {
        backgroundColor: '#FF0080',
        paddingVertical: 8,
        borderRadius: 12,
        marginTop: 4,
        alignItems: 'center',
        shadowColor: '#FF0080',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    ctaText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '800',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#eee',
        borderStyle: 'dashed',
        borderRadius: 24,
    },
    placeholderText: {
        color: '#adb5bd',
        fontSize: 14,
        fontWeight: '600',
    },
    loadingOverlay: {
        ...(StyleSheet.absoluteFill as any),
        backgroundColor: 'rgba(255,255,255,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    }
});
