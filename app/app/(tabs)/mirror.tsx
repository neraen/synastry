import { Redirect } from 'expo-router';

export default function MirrorRedirect() {
    return <Redirect href="/(tabs)/transits?tab=mirror" />;
}