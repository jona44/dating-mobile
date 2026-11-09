import { Brand, Images } from '@/constants/theme';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LandingScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ImageBackground
                source={require('@/assets/images/landing-bg.png')}
                style={styles.background}
            >
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.gradient}
                >
                    <View style={styles.content}>
                        <View style={styles.logoContainer}>
                            <Image
                                source={Images.logo}
                                style={styles.logo}
                                contentFit="contain"
                            />
                        </View>
                        <Text style={styles.title}>{Brand.appName}</Text>
                        <Text style={styles.subtitle}>Find your perfect match in a world of connections.</Text>

                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={styles.button}
                                onPress={() => router.push('/login')}
                            >
                                <Text style={styles.buttonText}>Get Started</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={() => router.push('/login')}
                            >
                                <Text style={styles.secondaryButtonText}>Log In</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        flex: 1,
        resizeMode: 'cover',
    },
    gradient: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: 30,
    },
    content: {
        marginBottom: 40,
    },
    logoContainer: {
        alignSelf: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 30,
        padding: 20,
        marginBottom: 30,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    logo: {
        width: 80,
        height: 80,
    },
    title: {
        fontSize: 48,
        fontWeight: '800',
        color: '#fff',
        marginBottom: 10,
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 40,
        lineHeight: 24,
    },
    buttonContainer: {
        gap: 15,
    },
    button: {
        backgroundColor: '#fff',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    buttonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },
    secondaryButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});
