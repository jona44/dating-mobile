import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function OnboardingGender() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/onboarding/step1');
    }, []);

    return null;
}
