/**
 * Carte du ciel — choix de la langue du contenu (FR par défaut, EN sinon).
 * Les fichiers *.en.ts reprennent les mêmes clés que les sources françaises ;
 * à défaut de traduction, on retombe sur le texte français.
 */

import {
    SIGNS, PLANETS, ASPECTS_DEF, HOUSE_MEANINGS,
    type SignDef, type PlanetDef, type AspectDef,
} from './astro-content';
import {
    SIGN_EN, PLANET_EN, HOUSE_MEANINGS_EN, ASPECT_DEF_EN,
    ELEMENT_LABEL_EN, MODALITY_LABEL_EN, RULER_LABEL_EN,
} from './astro-content.en';
import { PLANET_IN_SIGN } from './planet-in-sign';
import { PLANET_IN_SIGN_EN } from './planet-in-sign.en';
import { PLANET_IN_HOUSE } from './planet-in-house';
import { PLANET_IN_HOUSE_EN } from './planet-in-house.en';
import { aspectPairText } from './aspect-pairs';
import { ASPECT_PAIRS_EN } from './aspect-pairs.en';

const SIGNS_EN: SignDef[] = SIGNS.map((s) => ({
    ...s,
    name: SIGN_EN[s.id]?.name ?? s.name,
    desc: SIGN_EN[s.id]?.desc ?? s.desc,
}));

const PLANETS_EN: PlanetDef[] = PLANETS.map((p) => ({
    ...p,
    name: PLANET_EN[p.key]?.name ?? p.name,
    desc: PLANET_EN[p.key]?.desc ?? p.desc,
}));

const ASPECTS_DEF_EN: AspectDef[] = ASPECTS_DEF.map((d) => ({
    ...d,
    name: ASPECT_DEF_EN[d.id]?.name ?? d.name,
    short: ASPECT_DEF_EN[d.id]?.short ?? d.short,
    desc: ASPECT_DEF_EN[d.id]?.desc ?? d.desc,
}));

export const signsFor = (fr: boolean): SignDef[] => (fr ? SIGNS : SIGNS_EN);
export const planetsFor = (fr: boolean): PlanetDef[] => (fr ? PLANETS : PLANETS_EN);
export const aspectsDefFor = (fr: boolean): AspectDef[] => (fr ? ASPECTS_DEF : ASPECTS_DEF_EN);

export const houseMeaning = (index: number, fr: boolean): string =>
    (fr ? HOUSE_MEANINGS[index] : HOUSE_MEANINGS_EN[index] ?? HOUSE_MEANINGS[index]);

export const elementLabel = (element: string, fr: boolean): string =>
    (fr ? element : ELEMENT_LABEL_EN[element] ?? element);

export const modalityLabel = (modality: string, fr: boolean): string =>
    (fr ? modality : MODALITY_LABEL_EN[modality] ?? modality);

export const rulerLabel = (ruler: string, fr: boolean): string =>
    (fr ? ruler : RULER_LABEL_EN[ruler] ?? ruler);

export function planetInSign(planetKey: string, signId: string, fr: boolean): string | undefined {
    if (!fr) {
        const en = PLANET_IN_SIGN_EN[planetKey]?.[signId];
        if (en) return en;
    }
    return PLANET_IN_SIGN[planetKey]?.[signId];
}

export function planetInHouse(planetKey: string, house: number, fr: boolean): string | undefined {
    if (!fr) {
        const en = PLANET_IN_HOUSE_EN[planetKey]?.[house];
        if (en) return en;
    }
    return PLANET_IN_HOUSE[planetKey]?.[house];
}

/** Texte d'un aspect (paire + type) dans la langue voulue, ou null si absent. */
export function aspectPairTextFor(aKey: string, bKey: string, aspectId: string, fr: boolean): string | null {
    if (!fr) {
        const entry = ASPECT_PAIRS_EN[`${aKey}-${bKey}`] ?? ASPECT_PAIRS_EN[`${bKey}-${aKey}`];
        const text = !entry ? undefined
            : aspectId === 'conjunction' ? entry.conjunction
            : aspectId === 'sextile' || aspectId === 'trine' ? entry.soft
            : entry.hard;
        if (text) return text;
    }
    return aspectPairText(aKey, bKey, aspectId);
}
