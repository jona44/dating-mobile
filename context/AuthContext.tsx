import api from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface User {
    id: string;
    display_name: string;
    phone_number: string;
    is_complete: boolean;
    onboarding_step: number;
    profile_picture_url?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (accessToken: string, refreshToken: string, userData: User) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
}

import { authEvents } from '@/services/authEvents';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStoredData();

        // Listen for force logout events (e.g. token refresh failed)
        const handleLogout = () => {
            logout();
        };
        authEvents.on('logout', handleLogout);

        return () => {
            authEvents.off('logout', handleLogout);
        }
    }, []);

    const loadStoredData = async () => {
        try {
            const storedAccessToken = await AsyncStorage.getItem('access_token');
            const storedUser = await AsyncStorage.getItem('user_data');

            if (storedAccessToken && storedUser) {
                setToken(storedAccessToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (e) {
            console.error('Failed to load auth data', e);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (accessToken: string, refreshToken: string, userData: User) => {
        setToken(accessToken);
        setUser(userData);
        await AsyncStorage.setItem('access_token', accessToken);
        await AsyncStorage.setItem('refresh_token', refreshToken);
        await AsyncStorage.setItem('user_data', JSON.stringify(userData));
    };

    const logout = async () => {
        try {
            const refreshToken = await AsyncStorage.getItem('refresh_token');
            if (refreshToken) {
                // We use the imported api directly to send the refresh token to the blacklist
                await api.post('auth/logout/', { refresh: refreshToken });
            }
        } catch (e) {
            console.log('Backend logout failed or token already expired:', e);
        } finally {
            setToken(null);
            setUser(null);
            await AsyncStorage.removeItem('access_token');
            await AsyncStorage.removeItem('refresh_token');
            await AsyncStorage.removeItem('user_data');
        }
    };

    const updateUser = async (data: Partial<User>) => {
        if (!user) return;
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedUser));
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
