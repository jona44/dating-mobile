const { withGradleProperties, withProjectBuildGradle } = require('@expo/config-plugins');

/**
 * Forces a specific Kotlin version into android/gradle.properties.
 */
const withKotlinVersionProperty = (config, kotlinVersion = '2.0.20') => {
    return withGradleProperties(config, (config) => {
        config.modResults = config.modResults.filter(
            (item) => !(item.type === 'property' && item.key === 'kotlinVersion')
        );
        config.modResults.push({
            type: 'property',
            key: 'kotlinVersion',
            value: kotlinVersion,
        });
        return config;
    });
};

/**
 * Ensures kotlinVersion is available in rootProject.ext in build.gradle.
 */
const withKotlinVersionGradle = (config, kotlinVersion = '2.0.20') => {
    return withProjectBuildGradle(config, (config) => {
        if (config.modResults.language === 'groovy') {
            let content = config.modResults.contents;
            if (content.includes('kotlinVersion =')) {
                // Update existing
                content = content.replace(
                    /kotlinVersion\s*=\s*['"].*['"]/,
                    `kotlinVersion = "${kotlinVersion}"`
                );
            } else if (content.includes('ext {')) {
                // Add to existing ext block
                content = content.replace(
                    /ext\s*{/,
                    `ext {\n        kotlinVersion = "${kotlinVersion}"`
                );
            } else {
                // Prepend a new ext block or inject it into existing buildscript
                if (content.includes('buildscript {')) {
                    content = content.replace(
                        /buildscript\s*{/,
                        `buildscript {\n    ext {\n        kotlinVersion = "${kotlinVersion}"\n    }`
                    );
                } else {
                    content = `buildscript {\n    ext {\n        kotlinVersion = "${kotlinVersion}"\n    }\n}\n${content}`;
                }
            }
            config.modResults.contents = content;
        }
        return config;
    });
};

module.exports = ({ config }) => {
    const profile = process.env.EAS_BUILD_PROFILE || '';
    let isHivPlus;
    if (profile.includes('hiv')) {
        isHivPlus = true;
    } else if (profile.includes('general') || profile.includes('diversehearts') || profile.includes('lovebyte')) {
        isHivPlus = false;
    } else {
        const APP_VARIANT = process.env.EXPO_PUBLIC_APP_VARIANT || 'hiv_plus';
        isHivPlus = APP_VARIANT === 'hiv_plus';
    }

    const updatedConfig = {
        ...config,
        name: isHivPlus ? 'GetLovePlus' : 'LoveByte',
        slug: isHivPlus ? 'dating-mobile-hiv' : 'dating-mobile',
        scheme: isHivPlus ? 'datingmobilehiv' : 'datingmobile',
        icon: isHivPlus ? './assets/images/hiv-icon.png' : './assets/images/icon.png',
        ios: {
            ...config.ios,
            bundleIdentifier: isHivPlus ? 'com.dating.hivplus' : 'com.dating.diversehearts',
        },
        android: {
            ...config.android,
            package: isHivPlus ? 'com.dating.hivplus' : 'com.dating.diversehearts',
            adaptiveIcon: {
                ...config.android?.adaptiveIcon,
                foregroundImage: isHivPlus
                    ? './assets/images/hiv-icon.png'
                    : (config.android?.adaptiveIcon?.foregroundImage || './assets/images/android-icon-foreground.png'),
            },
        },
        plugins: config.plugins?.map(plugin => {
            if (Array.isArray(plugin) && plugin[0] === 'expo-splash-screen') {
                return [
                    'expo-splash-screen',
                    {
                        ...plugin[1],
                        image: isHivPlus ? './assets/images/hiv-icon.png' : './assets/images/icon.png',
                    },
                ];
            }
            return plugin;
        }),
        web: {
            ...config.web,
            favicon: isHivPlus ? './assets/images/hiv-icon.png' : './assets/images/favicon.png',
        },
        extra: {
            ...config.extra,
            eas: {
                projectId: isHivPlus
                    ? 'e528841f-08ff-44d4-a6cc-a481824af65e'  // @jona44/dating-mobile-hiv
                    : 'a45762fa-ceec-4cae-b307-a679b622635a',  // @jona44/dating-mobile
            },
        },
    };

    return updatedConfig;
};
