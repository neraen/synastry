import { Redirect } from 'expo-router';

// L'horoscope du jour vit désormais dans l'onglet ☀️ (écran Transits, onglet interne « Aujourd'hui »).
export default function DailyHoroscopeRedirect() {
    return <Redirect href="/(tabs)/transits?tab=today" />;
}
