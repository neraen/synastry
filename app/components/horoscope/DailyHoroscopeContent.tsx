/**
 * Horoscope du jour — contenu seul (sans SafeArea ni ScrollView).
 * Affiché comme premier onglet interne de l'écran Transits (« Aujourd'hui »).
 */
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { GlassCard, GhostButton, FeedbackThumbs } from '@/components/ui';
import { LoaderOrbitTrio } from '@/components/loaders';
import { getDailyHoroscope, DailyHoroscope } from '@/services/astrology';
import { aiDisclaimerText } from '@/constants/legalTexts';
import { colors, spacing, radius, fonts } from '@/theme';

const getSections = (t: (key: string) => string) => [
    { key: 'overview', icon: '✦', label: t('dailyHoroscope.sectionOverview'), color: colors.primary },
    { key: 'love',     icon: '♡', label: t('dailyHoroscope.sectionLove'),     color: colors.accent.pink },
    { key: 'energy',   icon: '⚡', label: t('dailyHoroscope.sectionEnergy'),  color: colors.secondary },
    { key: 'advice',   icon: '◈', label: t('dailyHoroscope.sectionAdvice'),  color: colors.onSurface },
] as const;

function HoroscopeSection({ icon, label, content, color }: {
    icon: string; label: string; content: string; color: string;
}) {
    return (
        <GlassCard opacity="low" radius="xl">
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionIcon, { color }]}>{icon}</Text>
                <Text style={[styles.sectionLabel, { color }]}>{label}</Text>
            </View>
            <Text selectable style={styles.sectionContent}>{content} </Text>
        </GlassCard>
    );
}

export function DailyHoroscopeContent() {
    const { t, i18n } = useTranslation();
    const { isAuthenticated, user } = useAuth();

    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string>();
    const [horoscope, setHoroscope] = useState<DailyHoroscope | null>(null);

    const loadHoroscope = useCallback(async (refresh = false) => {
        try {
            setError(undefined);
            const response = await getDailyHoroscope(refresh);
            if (response.success && response.horoscope) {
                setHoroscope(response.horoscope);
            } else {
                setError(response.error || t('dailyHoroscope.loadError'));
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : t('dailyHoroscope.unknownError'));
        }
    }, [t]);

    useEffect(() => {
        if (isAuthenticated && user?.hasBirthProfile) {
            loadHoroscope().finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [isAuthenticated, user, loadHoroscope]);

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadHoroscope(true);
        setIsRefreshing(false);
    }, [loadHoroscope]);

    const dateLocale = i18n.language?.startsWith('fr') ? 'fr-FR' : 'en-US';
    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString(dateLocale, {
            weekday: 'long', day: 'numeric', month: 'long',
        });

    const SECTIONS = getSections(t);
    const showContent = horoscope && !isRefreshing && !isLoading;

    return (
        <View>
            {/* Hero */}
            <View style={styles.hero}>
                <View style={styles.badge}>
                    <View style={styles.badgeDot} />
                    <Text style={styles.badgeText}>{t('dailyHoroscope.badge')}</Text>
                </View>
                {horoscope ? (
                    <>
                        <Text style={styles.heroTitle}>{horoscope.title}</Text>
                        <Text style={styles.heroDate}>{formatDate(horoscope.date)}</Text>
                    </>
                ) : (
                    <Text style={styles.heroTitle}>{t('dailyHoroscope.defaultTitle')}</Text>
                )}
            </View>

            {isLoading && (
                <View style={styles.loaderWrap}>
                    <LoaderOrbitTrio size={200} label={t('dailyHoroscope.loadingText')} />
                    <Text style={styles.loaderHint}>{t('dailyHoroscope.loaderHint')}</Text>
                </View>
            )}

            {error && !isLoading && (
                <View style={styles.sectionPad}>
                    <GlassCard opacity="low" radius="xl">
                        <Text style={styles.errorText}>{error}</Text>
                        <View style={{ marginTop: spacing.lg }}>
                            <GhostButton label={t('dailyHoroscope.retry')} onPress={() => loadHoroscope()} />
                        </View>
                    </GlassCard>
                </View>
            )}

            {isRefreshing && (
                <View style={styles.refreshingRow}>
                    <ActivityIndicator color={colors.primary} size="small" />
                    <Text style={styles.refreshingText}>{t('dailyHoroscope.refreshing')}</Text>
                </View>
            )}

            {showContent && (
                <>
                    <View style={styles.sectionsContainer}>
                        {SECTIONS.map((s) => {
                            const content = horoscope[s.key];
                            if (!content) return null;
                            return (
                                <HoroscopeSection
                                    key={s.key}
                                    icon={s.icon}
                                    label={s.label}
                                    content={content}
                                    color={s.color}
                                />
                            );
                        })}
                    </View>

                    <View style={styles.feedbackSection}>
                        <FeedbackThumbs
                            contentType="horoscope"
                            contentRef={horoscope.date}
                            label={t('dailyHoroscope.feedbackLabel')}
                        />
                    </View>

                    <View style={styles.actionsSection}>
                        <GhostButton
                            label={horoscope.cached ? t('dailyHoroscope.refreshBtn') : t('dailyHoroscope.refreshBtnSimple')}
                            onPress={handleRefresh}
                            disabled={isRefreshing}
                        />
                        {horoscope.cached && (
                            <Text style={styles.cachedText}>{t('dailyHoroscope.generatedToday')}</Text>
                        )}
                    </View>
                </>
            )}

            <View style={styles.disclaimer}>
                <Text style={styles.disclaimerText}>{aiDisclaimerText}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    hero: {
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl,
        paddingBottom: spacing.xxxl,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.sm,
        backgroundColor: colors.surfaceContainerHigh,
        borderRadius: radius.full,
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        marginBottom: spacing.xl,
    },
    badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
    badgeText: {
        fontFamily: fonts.body.semiBold,
        fontSize: 10,
        letterSpacing: 1.5,
        color: colors.onSurfaceMuted,
        textTransform: 'uppercase',
    },
    heroTitle: {
        fontFamily: fonts.display.bold,
        fontSize: 40,
        lineHeight: 48,
        color: colors.onSurface,
        letterSpacing: -0.5,
        marginBottom: spacing.md,
    },
    heroDate: {
        fontFamily: fonts.body.regular,
        fontSize: 15,
        color: colors.onSurfaceMuted,
        textTransform: 'capitalize',
    },

    loaderWrap: {
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.xl,
        gap: spacing.lg,
    },
    loaderHint: {
        fontFamily: fonts.body.regular,
        fontSize: 13,
        lineHeight: 20,
        color: colors.onSurfaceMuted,
        textAlign: 'center',
        maxWidth: 300,
    },

    sectionPad: { paddingHorizontal: spacing.xl },

    sectionsContainer: {
        paddingHorizontal: spacing.xl,
        gap: spacing.lg,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    sectionIcon: { fontSize: 16, lineHeight: 20 },
    sectionLabel: {
        fontFamily: fonts.body.semiBold,
        fontSize: 11,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
    },
    sectionContent: {
        fontFamily: fonts.body.regular,
        fontSize: 15,
        lineHeight: 24,
        color: colors.onSurface,
    },

    feedbackSection: {
        paddingHorizontal: spacing.xl,
        marginTop: spacing.xl,
        alignItems: 'flex-start',
    },

    actionsSection: {
        paddingHorizontal: spacing.xl,
        marginTop: spacing.xxl,
        alignItems: 'center',
        gap: spacing.md,
    },
    cachedText: {
        fontFamily: fonts.body.regular,
        fontSize: 12,
        color: colors.onSurfaceMuted,
    },

    disclaimer: {
        paddingHorizontal: spacing.xl,
        marginTop: spacing.xxl,
    },
    disclaimerText: {
        fontFamily: fonts.body.regular,
        fontSize: 11,
        lineHeight: 18,
        color: `${colors.onSurfaceMuted}80`,
        fontStyle: 'italic',
        textAlign: 'center',
    },

    refreshingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.md,
        paddingVertical: spacing.xl,
    },
    refreshingText: {
        fontFamily: fonts.body.regular,
        fontSize: 14,
        color: colors.onSurfaceMuted,
    },
    errorText: {
        fontFamily: fonts.body.regular,
        fontSize: 14,
        color: colors.error,
        textAlign: 'center',
        lineHeight: 20,
    },
});
