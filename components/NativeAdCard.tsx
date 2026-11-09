import { isAdMobAvailable } from '@/services/AdService';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, Platform, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = CARD_WIDTH * 1.4;

const adMobAvailable = isAdMobAvailable();

// Dynamically import Native Ad components
let NativeAdView: any, HeadlineView: any, TaglineView: any, AdvertiserView: any, CallToActionView: any, ImageView: any, IconView: any, TestIds: any;

if (adMobAvailable) {
    try {
        const GoogleAds = require('react-native-google-mobile-ads');
        NativeAdView = GoogleAds.NativeAdView;
        HeadlineView = GoogleAds.HeadlineView;
        TaglineView = GoogleAds.TaglineView;
        AdvertiserView = GoogleAds.AdvertiserView;
        CallToActionView = GoogleAds.CallToActionView;
        ImageView = GoogleAds.ImageView;
        IconView = GoogleAds.IconView;
        TestIds = GoogleAds.TestIds;
    } catch (e) {
        console.warn('Native Ad module not found');
    }
}

const adUnitId = __DEV__
    ? (Platform.OS === 'ios' ? TestIds?.NATIVE : TestIds?.NATIVE) || 'ca-app-pub-3940256099942544/2247696110'
    : Platform.select({
        ios: 'YOUR_IOS_NATIVE_ID',
        android: 'YOUR_ANDROID_NATIVE_ID',
    }) || 'ca-app-pub-3940256099942544/2247696110';

export const NativeAdCard = () => {
    const nativeAdRef = useRef<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Final safety check: If any of the required structural views are missing, move to placeholder
    const isModuleReady = adMobAvailable && NativeAdView && HeadlineView && ImageView && CallToActionView;

    if (!isModuleReady) {
        if (__DEV__) {
            return (
                <View style={styles.cardContainer}>
                    <View style={[styles.card, { backgroundColor: '#f9f9f9', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#eee', borderStyle: 'dashed' }]}>
                        <Text style={{ color: '#999', fontSize: 12 }}>{!adMobAvailable ? 'Ad (Expo Go Placeholder)' : 'Ad (Native Module Loading...)'}</Text>
                    </View>
                </View>
            );
        }
        return null;
    }

    if (error) return null;

    return (
        <View style={styles.cardContainer}>
            <NativeAdView
                ref={nativeAdRef}
                adUnitID={adUnitId}
                onAdLoaded={() => {
                    console.log('Native Ad Loaded successfully');
                    setLoading(false);
                }}
                onAdFailedToLoad={(err: any) => {
                    console.warn('Native Ad failed to load:', err.message);
                    setError(true);
                }}
                style={styles.card}
            >
                <View style={styles.contentContainer}>
                    {/* The main Ad Image */}
                    {ImageView && <ImageView style={styles.cardImage} />}

                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.85)']}
                        style={styles.cardGradient}
                    >
                        <View style={styles.infoContainer}>
                            <View style={styles.headerRow}>
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>SPONSORED</Text>
                                </View>
                                {loading && <ActivityIndicator size="small" color="#fff" />}
                            </View>

                            {HeadlineView && (
                                <HeadlineView
                                    style={styles.nameText}
                                    numberOfLines={1}
                                />
                            )}

                            <View style={styles.secondaryInfo}>
                                {AdvertiserView && <AdvertiserView style={styles.advertiserText} />}
                                {TaglineView && <TaglineView style={styles.taglineText} numberOfLines={2} />}
                            </View>

                            {CallToActionView && (
                                <CallToActionView
                                    style={styles.ctaButton}
                                    textStyle={styles.ctaText}
                                    buttonAndroidStyle={{
                                        backgroundColor: '#FF0080',
                                        borderRadius: 15,
                                    }}
                                />
                            )}
                        </View>
                    </LinearGradient>
                </View>
            </NativeAdView>
        </View>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        marginBottom: 30,
        alignItems: 'center',
    },
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 25,
        overflow: 'hidden',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
    },
    contentContainer: {
        flex: 1,
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    cardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '55%',
        justifyContent: 'flex-end',
        padding: 20,
    },
    infoContainer: {
        gap: 8,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    badge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1,
    },
    nameText: {
        fontSize: 28,
        fontWeight: '700',
        color: '#fff',
    },
    secondaryInfo: {
        gap: 2,
    },
    advertiserText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.9)',
    },
    taglineText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
    },
    ctaButton: {
        marginTop: 10,
        height: 45,
        width: '100%',
        backgroundColor: '#FF0080',
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ctaText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
