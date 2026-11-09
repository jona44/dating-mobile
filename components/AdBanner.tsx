import { isAdMobAvailable } from '@/services/AdService';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

// Dynamically import to prevent crash in Expo Go
let BannerAd: any;
let BannerAdSize: any;
let TestIds: any;

const adMobAvailable = isAdMobAvailable();

if (adMobAvailable) {
    try {
        const GoogleAds = require('react-native-google-mobile-ads');
        BannerAd = GoogleAds.BannerAd;
        BannerAdSize = GoogleAds.BannerAdSize;
        TestIds = GoogleAds.TestIds;
    } catch (e) {
        console.warn('Google Ads module not found. Ads will be disabled.');
    }
}

interface AdBannerProps {
    size?: string;
}

// Fallback Test IDs if TestIds is not available
const FALLBACK_BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';

// Use Test IDs for development or fallback
const getAdUnitId = () => {
    if (!TestIds) return FALLBACK_BANNER_ID;

    return __DEV__
        ? TestIds.BANNER
        : Platform.select({
            ios: 'YOUR_IOS_ADMOB_BANNER_ID', // Replace with Real ID
            android: 'YOUR_ANDROID_ADMOB_BANNER_ID', // Replace with Real ID
        }) || TestIds.BANNER;
};

export const AdBanner: React.FC<AdBannerProps> = ({ size }) => {
    const [error, setError] = useState(false);

    // If we're in Expo Go or module failed to load, don't render anything or render a placeholder in dev
    if (!adMobAvailable || !BannerAd) {
        return null;
    }

    if (error) return null;

    return (
        <View style={styles.container}>
            <BannerAd
                unitId={getAdUnitId()}
                size={size || BannerAdSize?.ANCHORED_ADAPTIVE_BANNER}
                requestOptions={{
                    requestNonPersonalizedAdsOnly: true,
                }}
                onAdFailedToLoad={(err: any) => {
                    console.warn('Ad failed to load (expected in some dev environments):', err.message);
                    setError(true);
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        marginVertical: 10,
    },
});
