import Constants, { ExecutionEnvironment } from 'expo-constants';
import { NativeModules, TurboModuleRegistry } from 'react-native';

export const isAdMobAvailable = (): boolean => {
    if (
        Constants.appOwnership === 'expo' ||
        Constants.executionEnvironment === ExecutionEnvironment.StoreClient
    ) {
        return false;
    }

    try {
        const turboModule = typeof TurboModuleRegistry !== 'undefined' ? TurboModuleRegistry.get('RNGoogleMobileAdsModule') : null;
        const nativeModule = NativeModules.RNGoogleMobileAdsModule;
        return !!(turboModule || nativeModule);
    } catch {
        return false;
    }
};

export const AdService = {
    initialize: async () => {
        if (!isAdMobAvailable()) {
            console.log('Skipping AdMob initialization in Expo Go');
            return;
        }

        try {
            const GoogleAds = require('react-native-google-mobile-ads');
            const mobileAds = GoogleAds.default || GoogleAds;
            const MaxAdContentRating = GoogleAds.MaxAdContentRating;

            if (typeof mobileAds !== 'function') {
                return;
            }

            await mobileAds().setRequestConfiguration({
                maxAdContentRating: MaxAdContentRating?.PG,
                tagForChildDirectedTreatment: false,
                tagForUnderAgeOfConsent: false,
                testDeviceIdentifiers: ['EMULATOR'],
            });

            const adapterStatuses = await mobileAds().initialize();
            console.log('AdMob Initialized', adapterStatuses);
        } catch (error) {
            console.error('AdMob Initialization failed:', error);
        }
    },
};
