import { Platform } from 'react-native';
import api from './api';

export interface ProfilePhoto {
    id: string;
    image: string; // url
    image_url?: string;
    order: number;
    created_at: string;
}

export interface Profile {
    id: string;
    display_name: string;
    bio: string;
    age: number;
    gender: string;
    profile_picture_url: string;
    city: string;
    residence_country?: string;
    nationality: string;
    height: number;
    ethnicity: string;
    education_level?: string;
    employment_status?: string;
    children_status?: string;
    children_count?: number;
    hobbies?: string;
    smoking?: string;
    drinking?: string;
    birth_date?: string;
    treatment_status?: string;
    diagnosis_year?: number;
    support_seeking?: boolean;
    disclosure_comfort?: string;
    is_verified: boolean;
    is_complete: boolean;
    profile_completeness?: number;
    onboarding_step: number;
    location?: string;
    distance?: string;
    photos?: ProfilePhoto[];
    matches_count?: number;
}

export const profileService = {
    getDiscoveryProfiles: async () => {
        const response = await api.get<Profile[]>('profiles/discovery/');
        return response.data;
    },

    getMyProfile: async () => {
        const response = await api.get<Profile>('profiles/me/');
        return response.data;
    },

    getProfile: async (id: string) => {
        const response = await api.get<Profile>(`profiles/${id}/`);
        return response.data;
    },

    updateProfile: async (data: Partial<Profile>) => {
        const response = await api.patch<Profile>('profiles/me/', data);
        return response.data;
    },

    likeProfile: async (id: string) => {
        const response = await api.post('likes/', { to_profile_id: id });
        return response.data;
    },

    dislikeProfile: async (id: string) => {
        const response = await api.post('skips/', { to_profile_id: id });
        return response.data;
    },

    updateOnboarding: async (step: number, data: any) => {
        const response = await api.patch<Profile>(`profiles/me/`, {
            ...data,
            onboarding_step: step
        });
        return response.data;
    },

    uploadProfilePicture: async (uri: string) => {
        const formData = new FormData();
        let filename = uri.split('/').pop() || 'photo.jpg';

        if (Platform.OS === 'web') {
            const response = await fetch(uri);
            const blob = await response.blob();
            // Ensure filename has an extension on Web
            if (!filename.includes('.')) {
                const extension = blob.type.split('/')[1] || 'jpg';
                filename = `${filename}.${extension}`;
            }
            formData.append('profile_picture', blob, filename);
        } else {
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image/jpeg`;
            formData.append('profile_picture', {
                uri,
                name: filename,
                type,
            } as any);
        }

        const response = await api.patch<Profile>(`profiles/me/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    addAdditionalPhoto: async (uri: string) => {
        const formData = new FormData();
        let filename = uri.split('/').pop() || 'photo.jpg';

        if (Platform.OS === 'web') {
            const response = await fetch(uri);
            const blob = await response.blob();
            // Ensure filename has an extension on Web
            if (!filename.includes('.')) {
                const extension = blob.type.split('/')[1] || 'jpg';
                filename = `${filename}.${extension}`;
            }
            formData.append('image', blob, filename);
        } else {
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image/jpeg`;
            formData.append('image', {
                uri,
                name: filename,
                type,
            } as any);
        }

        const response = await api.post(`profile-photos/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    deletePhoto: async (photoId: string) => {
        await api.delete(`profile-photos/${photoId}/`);
    },

    getPreferences: async () => {
        const response = await api.get<Preference>('preferences/me/');
        return response.data;
    },

    updatePreferences: async (id: string, data: Partial<Preference>) => {
        const response = await api.patch<Preference>(`preferences/${id}/`, data);
        return response.data;
    },

    getGeographicMetadata: async () => {
        const response = await api.get('meta/geographic/');
        return response.data;
    },

    reportUser: async (data: {
        reported_profile_id: string;
        reason: ReportReason;
        description?: string;
        block_also?: boolean;
    }) => {
        const response = await api.post('reports/', data);
        return response.data;
    },

    blockUser: async (profileId: string) => {
        const response = await api.post('blocks/', { blocked_profile_id: profileId });
        return response.data;
    },
};

export type ReportReason =
    | 'child_safety'
    | 'underage'
    | 'harassment'
    | 'inappropriate'
    | 'spam'
    | 'scam'
    | 'other';

export interface Preference {
    id: string;
    min_age: number;
    max_age: number;
    interested_in: 'male' | 'female' | 'all';
    pref_city: string;
    pref_residence_country: string;
    pref_max_children: number | null;
    pref_nationality: string;
    pref_ethnicity: string;
    show_me: boolean;
}
