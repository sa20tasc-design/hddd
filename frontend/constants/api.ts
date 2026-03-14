import Constants from 'expo-constants';

const backendUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export const API_URL = `${backendUrl}/api`;
