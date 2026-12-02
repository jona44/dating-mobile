/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export type AppVariant = 'hiv_plus' | 'general';
export const APP_VARIANT: AppVariant = (process.env.EXPO_PUBLIC_APP_VARIANT as AppVariant) || 'hiv_plus';

export const Brand = {
  appName: APP_VARIANT === 'hiv_plus' ? 'GetLovePlus' : 'LoveByte',
  primary: APP_VARIANT === 'hiv_plus' ? '#FF0080' : '#4F46E5', // Pink vs Indigo
  secondary: APP_VARIANT === 'hiv_plus' ? '#7928CA' : '#0D9488', // Purple vs Deep Teal
  gradient: APP_VARIANT === 'hiv_plus' ? ['#FF0080', '#7928CA'] as const : ['#4F46E5', '#0D9488'] as const,
  safetyEmail: APP_VARIANT === 'hiv_plus' ? 'safety@getloveplus.com' : 'safety@lovebyte.app',
  supportEmail: APP_VARIANT === 'hiv_plus' ? 'support@getloveplus.online' : 'support@lovebyte.online',
  dataDeletionUrl: 'https://lovebyte.online/data-deletion/',
};

export const Images = {
  logo: APP_VARIANT === 'hiv_plus' ? require('../assets/images/hiv-logo.png') : require('../assets/images/logo.png'),
  icon: APP_VARIANT === 'hiv_plus' ? require('../assets/images/hiv-icon.png') : require('../assets/images/icon.png'),
};

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: Brand.primary,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: Brand.primary,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
