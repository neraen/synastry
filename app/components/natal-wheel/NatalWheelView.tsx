/**
 * Carte du ciel — vue complète (titre, infos de naissance, roue interactive,
 * légende, card explicative). Rendue comme sous-vue du tab Thème astral,
 * à l'intérieur du ScrollView parent.
 */
import React, { useCallback, useMemo, useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Dimensions,
    type GestureResponderEvent,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { HelpSection } from '@/components/ui';
import { NatalWheel } from './NatalWheel';
import { WheelExplorer } from './WheelExplorer';
import { WheelInfoPanel } from './WheelInfoPanel';
import { WHEEL_T, ASPECTS_DEF } from './astro-content';
import { buildWheelModel, hitTest, type Selection } from './wheel-model';
import type { PlanetPosition } from '@/services/astrology';
import { useAuth } from '@/contexts/AuthContext';
import { fonts, spacing } from '@/theme';

// ─── Aide ─────────────────────────────────────────────────────────────────────

const WHEEL_HELP_FR: HelpSection[] = [{
    key: 'wheel',
    title: 'Carte du ciel',
    items: [
        {
            symbol: '☉', symbolColor: WHEEL_T.gold,
            name: 'Planètes',
            description: "Chaque cercle doré est une planète à sa position exacte de naissance. Touchez-en une pour voir sa signification, son signe, sa maison et ses aspects.",
        },
        {
            symbol: '♈', symbolColor: '#c8bfff',
            name: 'Signes',
            description: "L'anneau extérieur montre les 12 signes du zodiaque. Touchez un secteur pour découvrir le caractère du signe et les planètes qui s'y trouvent.",
        },
        {
            symbol: 'XII', symbolColor: '#a78bfa',
            name: 'Maisons',
            description: "Les 12 secteurs intérieurs sont les maisons, les domaines de vie. Touchez un numéro romain pour explorer le domaine correspondant.",
        },
        {
            symbol: '△', symbolColor: WHEEL_T.aspTrine,
            name: 'Aspects',
            description: "Les lignes colorées au centre relient les planètes en dialogue : doré conjonction, bleu sextile, orange carré, vert trigone, rose opposition.",
        },
        {
            symbol: '⚸', symbolColor: WHEEL_T.gold,
            name: 'Lilith & Nœud Nord',
            description: "Deux points sensibles du thème : Lilith, la part d'ombre instinctive, et le Nœud Nord, la direction d'évolution de votre vie.",
        },
    ],
}, {
    key: 'aspect-types',
    title: 'Les cinq aspects majeurs',
    items: ASPECTS_DEF.map((d) => ({
        symbol: d.glyph,
        symbolColor: d.color,
        name: `${d.name} · ${d.angle}°`,
        description: d.desc,
    })),
}];

const ASPECT_EN: Record<string, { name: string; desc: string }> = {
    conjunction: { name: 'Conjunction', desc: "Two planets side by side merge their energies and can no longer act separately. It is the strongest aspect in a chart: neither good nor bad in itself, it adds up both planets' strengths and flaws." },
    sextile:     { name: 'Sextile',     desc: "Two planets that cooperate easily, as long as you take the first step. It is the aspect of opportunity: an unlocked door that you still have to push." },
    square:      { name: 'Square',      desc: "Two planets in friction, each wanting something different at the same time. The most uncomfortable aspect, and often the most productive: worked with, its tension becomes a powerful drive." },
    trine:       { name: 'Trine',       desc: "Two planets of the same element whose energies flow naturally. It is the gift of the chart: a talent so easy it feels normal, which grows into mastery once you use it on purpose." },
    opposition:  { name: 'Opposition',  desc: "Two planets face to face, two legitimate needs that seem to exclude each other. Often lived through other people, it asks you to hold both sides rather than choose one." },
};

const WHEEL_HELP_EN: HelpSection[] = [{
    key: 'wheel',
    title: 'Birth chart',
    items: [
        {
            symbol: '☉', symbolColor: WHEEL_T.gold,
            name: 'Planets',
            description: "Each gold circle is a planet at its exact position at your birth. Tap one to see its meaning, sign, house and aspects.",
        },
        {
            symbol: '♈', symbolColor: '#c8bfff',
            name: 'Signs',
            description: "The outer ring shows the 12 zodiac signs. Tap a sector to discover the sign's character and the planets placed in it.",
        },
        {
            symbol: 'XII', symbolColor: '#a78bfa',
            name: 'Houses',
            description: "The 12 inner sectors are the houses, the areas of life. Tap a Roman numeral to explore that area.",
        },
        {
            symbol: '△', symbolColor: WHEEL_T.aspTrine,
            name: 'Aspects',
            description: "The colored lines in the center link planets in dialogue: gold conjunction, blue sextile, orange square, green trine, pink opposition.",
        },
        {
            symbol: '⚸', symbolColor: WHEEL_T.gold,
            name: 'Lilith & North Node',
            description: "Two sensitive points of the chart: Lilith, your instinctive shadow side, and the North Node, the direction your life is growing toward.",
        },
    ],
}, {
    key: 'aspect-types',
    title: 'The five major aspects',
    items: ASPECTS_DEF.map((d) => ({
        symbol: d.glyph,
        symbolColor: d.color,
        name: `${ASPECT_EN[d.id]?.name ?? d.name} · ${d.angle}°`,
        description: ASPECT_EN[d.id]?.desc ?? d.desc,
    })),
}];

/** Aide de la carte du ciel dans la langue de l'appareil. */
export const getWheelHelp = (fr: boolean): HelpSection[] => (fr ? WHEEL_HELP_FR : WHEEL_HELP_EN);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTHS_FR = [
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
const MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

/** '1995-02-12' → '12 février 1995' (fr) ou 'February 12, 1995' (en) */
function formatBirthDate(iso: string | undefined, fr: boolean): string | null {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    return fr ? `${d} ${MONTHS_FR[m - 1]} ${y}` : `${MONTHS_EN[m - 1]} ${d}, ${y}`;
}

// ─── View ─────────────────────────────────────────────────────────────────────

type Props = {
    positions: Record<string, PlanetPosition>;
    houseCusps?: number[] | null;
};

export function NatalWheelView({ positions, houseCusps }: Props) {
    const { user } = useAuth();
    const { i18n } = useTranslation();
    const isFr = i18n.language?.startsWith('fr') ?? true;
    const [selected, setSelected] = useState<Selection>({ kind: 'chart' });

    const model = useMemo(
        () => buildWheelModel(positions, houseCusps),
        [positions, houseCusps],
    );

    const handleSelect = useCallback((sel: Selection) => {
        setSelected((prev) => {
            const sameKind = prev?.kind === sel.kind;
            const sameId = ('id' in prev ? prev.id : undefined) === ('id' in sel ? sel.id : undefined);
            return sameKind && sameId ? { kind: 'chart' } : sel;
        });
    }, []);

    // Roue à la largeur du viewport avec padding horizontal
    const chartSize = Math.min(Dimensions.get('window').width - 2 * spacing.xl, 480);

    // Taps résolus géométriquement (le onPress des éléments SVG est
    // inopérant sous la nouvelle architecture RN)
    const handleWheelTap = useCallback((e: GestureResponderEvent) => {
        const { locationX, locationY } = e.nativeEvent;
        const sel = hitTest(locationX, locationY, chartSize, model);
        if (sel) handleSelect(sel);
    }, [model, chartSize, handleSelect]);

    const birthProfile = user?.birthProfile;
    const birthDate = formatBirthDate(birthProfile?.birthDate, isFr);
    const birthTime = birthProfile?.birthTime ? birthProfile.birthTime.slice(0, 5) : null;
    const birthPlace = birthProfile?.birthCity
        ? `${birthProfile.birthCity}${birthProfile.birthCountry ? `, ${birthProfile.birthCountry}` : ''}`
        : null;

    return (
        <View style={s.root}>
            {/* ── Titre ───────────────────────────────────────────────────── */}
            <Text style={s.title}>{isFr ? 'Votre carte du ciel' : 'Your birth chart'}</Text>
            <Text style={s.subtitle}>
                {isFr
                    ? 'Touchez les planètes, signes, maisons ou lignes d’aspect pour explorer leur signification.'
                    : 'Tap the planets, signs, houses or aspect lines to explore their meaning.'}
            </Text>

            {/* ── Infos de naissance ──────────────────────────────────────── */}
            {(birthDate || birthTime || birthPlace) && (
                <View style={s.meta}>
                    {birthDate && (
                        <View style={s.metaItem}>
                            <Feather name="calendar" size={14} color={WHEEL_T.gold} />
                            <Text style={s.metaText}>{birthDate}</Text>
                        </View>
                    )}
                    {birthTime && (
                        <View style={s.metaItem}>
                            <Feather name="clock" size={14} color={WHEEL_T.gold} />
                            <Text style={s.metaText}>{birthTime}</Text>
                        </View>
                    )}
                    {birthPlace && (
                        <View style={s.metaItem}>
                            <Feather name="map-pin" size={14} color={WHEEL_T.gold} />
                            <Text style={s.metaText}>{birthPlace}</Text>
                        </View>
                    )}
                </View>
            )}

            {/* ── Roue ────────────────────────────────────────────────────── */}
            <View style={[s.chartWrap, { width: chartSize, height: chartSize }]}>
                <NatalWheel model={model} selected={selected} />
                <Pressable style={StyleSheet.absoluteFill} onPress={handleWheelTap} />
            </View>

            <WheelExplorer model={model} selected={selected} onSelect={handleSelect} onShow={setSelected} />

            <WheelInfoPanel model={model} selected={selected} onSelect={setSelected} />
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
    root: { paddingHorizontal: spacing.xl },

    title: {
        fontFamily: fonts.display.bold,
        fontSize: 38,
        lineHeight: 46,
        color: '#EFE6FF',
        letterSpacing: -0.5,
        marginBottom: spacing.md,
    },
    subtitle: {
        fontFamily: fonts.body.regular,
        fontSize: 14, lineHeight: 22,
        color: WHEEL_T.text2,
        maxWidth: 320,
        marginBottom: 16,
    },

    // Infos de naissance
    meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    metaItem: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        paddingHorizontal: 12, paddingVertical: 8,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.035)',
        borderWidth: 1, borderColor: WHEEL_T.border,
    },
    metaText: { color: WHEEL_T.text, fontSize: 12.5, fontFamily: fonts.body.semiBold },

    // Roue
    chartWrap: {
        alignSelf: 'center',
        marginVertical: 10,
    },
});
