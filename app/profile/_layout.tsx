import { Stack } from 'expo-router';

export default function ProfileLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="settings" options={{ presentation: 'card' }} />
            <Stack.Screen name="safety" options={{ presentation: 'card' }} />
            <Stack.Screen name="help" options={{ presentation: 'card' }} />
        </Stack>
    );
}
