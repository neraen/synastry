import { useEffect, useRef } from 'react';
import * as Device from 'expo-device';
import type * as NotificationsModule from 'expo-notifications';
import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { PUSH_TOKEN_KEY, registerPushToken } from '@/services/pushNotifications';
import { useAuth } from '@/contexts/AuthContext';


// Depuis SDK 55, le simple import d'expo-notifications lève une erreur dans
// Expo Go Android (push retiré). On ne charge donc le module qu'en dehors de ce cas.
const isAndroidExpoGo =
    Platform.OS === 'android' && isRunningInExpoGo();

const Notifications: typeof NotificationsModule | null = isAndroidExpoGo
    ? null
    : // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('expo-notifications');

// Configure how notifications behave when the app is in the foreground.
Notifications?.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: true,
    }),
});

/**
 * Initializes push notifications:
 * - Requests permission on physical devices
 * - Sends/refreshes the Expo push token to the backend
 * - Handles deep-link navigation when a notification is tapped
 */
export function useNotifications() {
    const { isAuthenticated } = useAuth();
    const router = useRouter();
    const notificationListener = useRef<NotificationsModule.EventSubscription | null>(null);
    const responseListener    = useRef<NotificationsModule.EventSubscription | null>(null);

    useEffect(() => {
        if (!isAuthenticated || !Notifications) return;

        registerForPushNotifications(Notifications);

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            console.log('[Push] Notification received:', notification.request.content.title);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            const data = response.notification.request.content.data as Record<string, string> | undefined;
            handleNotificationNavigation(data, router);
        });

        return () => {
            notificationListener.current?.remove();
            responseListener.current?.remove();
        };
    }, [isAuthenticated]);
}

async function registerForPushNotifications(Notifications: typeof NotificationsModule): Promise<void> {
    if (!Device.isDevice) {
        console.log('[Push] Skipping: not a physical device');
        return;
    }

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'Lunestia',
            importance: Notifications.AndroidImportance.DEFAULT,
        });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.log('[Push] Permission not granted');
        return;
    }

    try {
        const projectId = Constants.expoConfig?.extra?.eas?.projectId;
        const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
        const token = tokenData.data;

        // Always sent: the backend upserts, which also moves the token to the
        // current account when another user signs in on this device.
        const platform: 'ios' | 'android' = Platform.OS === 'ios' ? 'ios' : 'android';
        await registerPushToken(token, platform);

        await SecureStore.setItemAsync(PUSH_TOKEN_KEY, token);
        console.log('[Push] Token registered:', token.slice(0, 40) + '...');
    } catch (error) {
        console.error('[Push] Failed to register token:', error);
    }
}

function handleNotificationNavigation(
    data: Record<string, string> | undefined,
    router: ReturnType<typeof useRouter>
): void {
    if (!data?.screen) return;

    switch (data.screen) {
        case 'transits':
            router.push('/(tabs)/transits?tab=timeline');
            break;
        case 'horoscope':
            // Rappel quotidien : l'horoscope du jour (onglet ☀️), pas le portrait natal
            router.push('/(tabs)/transits?tab=today');
            break;
        case 'compatibility':
            router.push('/(tabs)/compatibility');
            break;
        default:
            router.push('/(tabs)');
    }
}
