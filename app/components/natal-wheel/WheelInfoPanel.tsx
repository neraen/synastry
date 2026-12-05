/**
 * Carte du ciel — card explicative sous la roue.
 * Contenu statique FR composé : planète + signe + maison. Les aspects sont
 * décrits directement dans leur card de la liste (WheelExplorer).
 * Les chips d'aspects de la card planète sont pressables (→ sélectionne l'aspect).
 */

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { useTranslation } from 'react-i18next';
import { fonts } from '@/theme';
import { ELEMENT_COLOR, WHEEL_T } from './astro-content';
import { SignGlyphIcon } from './sign-glyphs';
import {
    signsFor, planetInSign, planetInHouse, elementLabel, modalityLabel, rulerLabel,
} from './wheel-i18n';
import { formatPos, lonToSign, type Selection, type WheelModel } from './wheel-model';

const Pill = ({ children, borderColor }: { children: React.ReactNode; borderColor?: string }) => (
    <View style={[s.pill, borderColor ? { borderColor } : null]}>
        <Text style={s.pillText}>{children}</Text>
    </View>
);

/** Badge planète pressable → ouvre la card de la planète. */
const PlanetPill = ({
    glyph, name, onPress,
}: {
    glyph: string;
    name: string;
    onPress: () => void;
}) => (
    <Pressable style={s.pill} onPress={onPress} hitSlop={4}>
        <Text style={s.pillText}>{glyph} <Text style={s.pillStrong}>{name}</Text></Text>
    </Pressable>
);

type Props = {
    model: WheelModel;
    selected: Selection;
    onSelect: (sel: Selection) => void;
};

export function WheelInfoPanel({ model, selected, onSelect }: Props) {
    const { i18n } = useTranslation();
    const fr = i18n.language?.startsWith('fr') ?? true;

    /* Défaut / résumé du thème */
    if (!selected || selected.kind === 'chart') {
        const sun = model.planets.find((p) => p.key === 'Sun');
        const moon = model.planets.find((p) => p.key === 'Moon');
        const ascSign = lonToSign(model.ascLon, fr).sign;
        return (
            <View style={s.info}>
                <Text style={s.kicker}>{fr ? 'Explore' : 'Explore'}</Text>
                <Text style={s.title}>{fr ? 'Touche un élément' : 'Tap an element'}</Text>
                <Text style={s.sub}>
                    {fr
                        ? 'Planètes, signes, maisons ou lignes d’aspect : touche pour voir le détail.'
                        : 'Planets, signs, houses or aspect lines: tap to see the details.'}
                </Text>
                <View style={s.pillRow}>
                    {sun && (
                        <Pressable style={s.pill} onPress={() => onSelect({ kind: 'planet', id: 'Sun' })}>
                            <Text style={s.pillText}>☉ {fr ? 'Soleil' : 'Sun'} · <Text style={s.pillStrong}>{sun.sign.name}</Text></Text>
                        </Pressable>
                    )}
                    {moon && (
                        <Pressable style={s.pill} onPress={() => onSelect({ kind: 'planet', id: 'Moon' })}>
                            <Text style={s.pillText}>☽ {fr ? 'Lune' : 'Moon'} · <Text style={s.pillStrong}>{moon.sign.name}</Text></Text>
                        </Pressable>
                    )}
                    <Pressable style={s.pill} onPress={() => onSelect({ kind: 'planet', id: 'Ascendant' })}>
                        <Text style={s.pillText}>AC · <Text style={s.pillStrong}>{ascSign.name}</Text></Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    /* Planète ou point (Lilith, Nœud Nord) */
    if (selected.kind === 'planet') {
        const p = model.planets.find((x) => x.key === selected.id);
        if (!p) return null;
        const isAsc = p.key === 'Ascendant';
        const house = model.houses[p.houseNum - 1];
        const myAspects = p.isPoint
            ? []
            : model.aspects.filter((a) => a.a === p.key || a.b === p.key);

        return (
            <View style={s.info}>
                <View style={s.head}>
                    <View style={s.glyphBox}>
                        <Text style={[s.glyphTxt, p.glyph.length > 1 && s.glyphTxtSmall, { color: WHEEL_T.gold }]}>
                            {p.glyph}
                        </Text>
                    </View>
                    <View style={s.meta}>
                        <Text style={s.kicker}>{isAsc ? 'Angle' : p.isPoint ? 'Point' : fr ? 'Planète' : 'Planet'}</Text>
                        <Text style={s.title}>{p.name}</Text>
                        <Text style={s.sub}>
                            {formatPos(p.lon, fr)} · {isAsc
                                ? (fr ? 'Pointe de la maison I' : 'Cusp of the 1st house')
                                : `${fr ? 'Maison' : 'House'} ${house.roman}`}
                        </Text>
                    </View>
                </View>
                <Text style={s.body}>{p.desc}</Text>
                <Text style={s.bodyDetail}>
                    <Text style={s.bodyStrong}>{fr ? `En ${p.sign.name} : ` : `In ${p.sign.name}: `}</Text>
                    {planetInSign(p.key, p.sign.id, fr) ?? p.sign.desc}
                </Text>
                {!isAsc && (
                    <Text style={s.bodyDetail}>
                        <Text style={s.bodyStrong}>{fr ? `Maison ${house.roman} : ` : `House ${house.roman}: `}</Text>
                        {planetInHouse(p.key, p.houseNum, fr) ?? house.desc}
                    </Text>
                )}
                {myAspects.length > 0 && (
                    <View style={s.pillRow}>
                        {myAspects.slice(0, 5).map((a) => {
                            const otherName = a.a === p.key ? a.bName : a.aName;
                            const otherGlyph = a.a === p.key ? a.bGlyph : a.aGlyph;
                            const id = `${a.a}-${a.b}`;
                            return (
                                <Pressable
                                    key={id}
                                    style={[s.pill, { borderColor: a.def.color }]}
                                    onPress={() => onSelect({ kind: 'aspect', id, aspect: a })}
                                >
                                    <Text style={[s.pillText, { color: a.def.color }]}>{a.def.glyph} </Text>
                                    <Text style={s.pillText}>{otherGlyph} {otherName}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                )}
            </View>
        );
    }

    /* Signe */
    if (selected.kind === 'sign') {
        const sg = signsFor(fr).find((x) => x.id === selected.id);
        if (!sg) return null;
        const planetsInSign = model.planets.filter((p) => p.sign.id === sg.id);
        return (
            <View style={s.info}>
                <View style={s.head}>
                    <View style={[s.glyphBox, s.glyphBoxNeutral]}>
                        <SignGlyphIcon id={sg.id} size={26} color={ELEMENT_COLOR[sg.element]} />
                    </View>
                    <View style={s.meta}>
                        <Text style={s.kicker}>{fr ? 'Signe' : 'Sign'}</Text>
                        <Text style={s.title}>{sg.name}</Text>
                        <Text style={s.sub}>
                            {elementLabel(sg.element, fr)} · {modalityLabel(sg.modality, fr)} · {fr ? 'Régi par' : 'Ruled by'} {rulerLabel(sg.ruler, fr)}
                        </Text>
                    </View>
                </View>
                <Text style={s.body}>{sg.desc}</Text>
                <View style={s.pillRow}>
                    {planetsInSign.length > 0 ? (
                        planetsInSign.map((p) => (
                            <PlanetPill
                                key={p.key}
                                glyph={p.glyph}
                                name={p.name}
                                onPress={() => onSelect({ kind: 'planet', id: p.key })}
                            />
                        ))
                    ) : (
                        <Pill>{fr ? 'Aucune planète personnelle' : 'No personal planet'}</Pill>
                    )}
                </View>
            </View>
        );
    }

    /* Maison */
    if (selected.kind === 'house') {
        const h = model.houses.find((x) => x.num === selected.id);
        if (!h) return null;
        const planetsHere = model.planets.filter((p) => p.houseNum === h.num);
        const cuspSign = lonToSign(h.cusp, fr);
        return (
            <View style={s.info}>
                <View style={s.head}>
                    <View style={s.glyphBox}>
                        <Text style={[s.glyphTxt, s.glyphRoman]}>{h.roman}</Text>
                    </View>
                    <View style={s.meta}>
                        <Text style={s.kicker}>{fr ? 'Maison' : 'House'}</Text>
                        <Text style={s.title}>{fr ? 'Maison' : 'House'} {h.num}</Text>
                        <Text style={s.sub}>
                            {fr ? 'Cuspide en' : 'Cusp in'} {cuspSign.sign.name} {Math.floor(cuspSign.degInSign)}°
                        </Text>
                    </View>
                </View>
                <Text style={s.body}>{h.desc}</Text>
                {planetsHere.length > 0 && (
                    <View style={s.pillRow}>
                        {planetsHere.map((p) => (
                            <PlanetPill
                                key={p.key}
                                glyph={p.glyph}
                                name={p.name}
                                onPress={() => onSelect({ kind: 'planet', id: p.key })}
                            />
                        ))}
                    </View>
                )}
            </View>
        );
    }

    /* Aspect : la description s'affiche dans la card dépliée de la liste
       (WheelExplorer), pas de panneau en bas. */
    return null;
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
    info: {
        marginTop: 8,
        padding: 18,
        paddingBottom: 20,
        borderRadius: 22,
        backgroundColor: WHEEL_T.card,
        borderWidth: 1,
        borderColor: WHEEL_T.borderStrong,
        minHeight: 150,
    },
    head: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    glyphBox: {
        width: 52, height: 52, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(229,194,102,0.10)',
        borderWidth: 1,
        borderColor: 'rgba(229,194,102,0.20)',
    },
    glyphBoxNeutral: {
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderColor: 'rgba(255,255,255,0.10)',
    },
    glyphTxt: { fontSize: 28, color: WHEEL_T.gold },
    glyphTxtSmall: { fontSize: 19, fontFamily: fonts.body.bold },
    glyphRoman: { fontFamily: fonts.display.regular, fontSize: 24 },
    meta: { flex: 1, marginLeft: 14 },
    kicker: {
        fontSize: 11, letterSpacing: 1.6,
        color: WHEEL_T.text3, marginBottom: 4,
        fontFamily: fonts.body.semiBold, textTransform: 'uppercase',
    },
    title: {
        fontFamily: fonts.display.regular,
        fontSize: 26, color: WHEEL_T.text, lineHeight: 30,
    },
    sub: {
        fontSize: 13, color: WHEEL_T.text2, marginTop: 4,
        fontFamily: fonts.body.regular,
    },
    body: {
        fontSize: 14.5, lineHeight: 22, color: WHEEL_T.text2,
        fontFamily: fonts.body.regular,
    },
    bodyDetail: {
        fontSize: 13.5, lineHeight: 20, color: WHEEL_T.text2,
        fontFamily: fonts.body.regular,
        marginTop: 10,
    },
    bodyStrong: {
        color: WHEEL_T.text,
        fontFamily: fonts.body.semiBold,
    },
    pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
    pill: {
        flexDirection: 'row',
        paddingHorizontal: 10, paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1,
        borderColor: WHEEL_T.border,
    },
    pillText: {
        fontSize: 11.5, color: WHEEL_T.text2,
        fontFamily: fonts.body.regular,
    },
    pillStrong: { color: WHEEL_T.text, fontFamily: fonts.body.semiBold },
});
