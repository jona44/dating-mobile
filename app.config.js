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
    const APP_VARIANT = process.env.EXPO_PUBLIC_APP_VARIANT || 'hiv_plus';
    const isHivPlus = APP_VARIANT === 'hiv_plus';

    const updatedConfig = {
        ...config,
        name: isHivPlus ? 'HIV+ Community' : 'Diverse Hearts',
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
                    ? '7fe09bc1-a7be-420c-86ec-f83b7be0b786'  // @kuyasa/dating-mobile-hiv
                    : '30552c1d-40e4-480e-8780-e4558c7882b6',  // @kuyasa/dating-mobile
            },
        },
    };

    return updatedConfig;
};
