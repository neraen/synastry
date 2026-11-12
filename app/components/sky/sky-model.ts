/**
 * Ton Ciel — astronomie de position + modèle du ciel de naissance.
 *
 * Repère local utilisé partout (vecteurs unitaires) : x = Est, y = Nord, z = Zénith.
 * La caméra regarde vers (azimut, hauteur) ; la projection est stéréographique,
 * comme dans un planétarium (elle conserve la forme des constellations).
 */

import type { TFunction } from 'i18next';

import i18n from '@/i18n';
import { colors } from '@/theme';
import { PLANETS, SIGNS } from '@/components/natal-wheel/astro-content';
import { FIELD_STARS, NAMED_STARS, type CatalogStar } from './star-catalog';

const DEG = Math.PI / 180;
const OBLIQUITY = 23.4393 * DEG;
/** Jusqu'à cette magnitude, une étoile reçoit un halo et scintille. */
const GLOW_MAG = 3.2;
/** Deux astres plus proches que cet écart partagent la même étoile gardienne. */
const GROUP_COS = Math.cos(9 * DEG);

export type Vec3 = [number, number, number];

export const PLANET_KEYS = [
    'Sun', 'Moon', 'Mercury', 'Venus', 'Mars',
    'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto',
] as const;
export type PlanetKey = (typeof PLANET_KEYS)[number];

export type SkyBirth = {
    /** Instant de naissance en UTC */
    utc: Date;
    latitude: number;
    longitude: number;
    /** Longitudes écliptiques (degrés) ; latitude écliptique facultative */
    planets: Record<PlanetKey, { lon: number; lat?: number }>;
};

export type SkyPlanet = {
    index: number;
    key: PlanetKey;
    name: string;
    glyph: string;
    color: string;
    vec: Vec3;
    eclLon: number;
    eclLat: number;
    altitude: number;
    azimuth: number;
    signName: string;
    guardian: SkyStar;
};

export type SkyStar = {
    name: string;
    vec: Vec3;
    mag: number;
    tint: number;
    eclLon: number;
    eclLat: number;
};

/** Sommet de la constellation : une planète ou son étoile gardienne. */
export type ConstellationNode = {
    kind: 'planet' | 'star';
    vec: Vec3;
    eclLon: number;
    eclLat: number;
    color: string;
};

export type SkyModel = {
    planets: SkyPlanet[];
    brightStars: SkyStar[];
    /** Étoiles faibles à plat pour le worklet : x, y, z, rayon, teinte, alpha */
    faintFlat: number[];
    /** Étoiles brillantes à plat : x, y, z, rayon, teinte, phase de scintillement */
    brightFlat: number[];
    /** Planètes à plat : x, y, z */
    planetFlat: number[];
    constellation: ConstellationNode[];
    /** Sommets de la constellation à plat (ligne ouverte) : x, y, z */
    constellationFlat: number[];
    /** Temps sidéral local (degrés) et latitude du lieu : le repère de cette voûte */
    lst: number;
    latitude: number;
};

// ─── Temps ─────────────────────────────────────────────────────────────────────

export function julianDay(utc: Date): number {
    return utc.getTime() / 86400000 + 2440587.5;
}

export function dateFromJulianDay(jd: number): Date {
    return new Date((jd - 2440587.5) * 86400000);
}

/** Temps sidéral local en degrés (même formule que PlanetaryCalculator.php). */
export function localSiderealTime(utc: Date, longitude: number): number {
    const jd = julianDay(utc);
    const t = (jd - 2451545.0) / 36525.0;
    const theta = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
        + 0.000387933 * t * t - (t * t * t) / 38710000.0;
    return (((theta + longitude) % 360) + 360) % 360;
}

// ─── Changements de coordonnées ────────────────────────────────────────────────

/** Écliptique (degrés) → équatorial (radians). */
function eclipticToEquatorial(lon: number, lat: number): { ra: number; dec: number } {
    const l = lon * DEG;
    const b = lat * DEG;
    const dec = Math.asin(Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l));
    const ra = Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY), Math.cos(l));
    return { ra, dec };
}

/** Équatorial (radians) → écliptique (degrés). */
function equatorialToEcliptic(ra: number, dec: number): { lon: number; lat: number } {
    const lat = Math.asin(Math.sin(dec) * Math.cos(OBLIQUITY) - Math.cos(dec) * Math.sin(OBLIQUITY) * Math.sin(ra));
    const lon = Math.atan2(Math.sin(ra) * Math.cos(OBLIQUITY) + Math.tan(dec) * Math.sin(OBLIQUITY), Math.cos(ra));
    return { lon: ((lon / DEG) + 360) % 360, lat: lat / DEG };
}

/** Équatorial (radians) → vecteur local Est/Nord/Zénith. */
function equatorialToLocal(ra: number, dec: number, lstDeg: number, latitudeDeg: number): Vec3 {
    const h = lstDeg * DEG - ra;
    const phi = latitudeDeg * DEG;
    return [
        -Math.cos(dec) * Math.sin(h),
        Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(h),
        Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(h),
    ];
}

export function altitudeOf(v: Vec3): number {
    return Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG;
}

/** Azimut en degrés, 0 = Nord, 90 = Est. */
export function azimuthOf(v: Vec3): number {
    return ((Math.atan2(v[0], v[1]) / DEG) + 360) % 360;
}

function dot(a: Vec3, b: Vec3): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

// ─── Projection (utilisable sur le thread UI et côté JS) ───────────────────────

/** Échelle en pixels pour un champ horizontal `fov` (degrés) sur une largeur `width`. */
export function scaleFor(fov: number, width: number): number {
    'worklet';
    return width / 2 / Math.tan((fov * Math.PI) / 720);
}

/**
 * Projette un vecteur local à l'écran. `depth` > -0.5 : devant ou sur les côtés
 * de la caméra ; en dessous, le point est derrière et ne doit pas être dessiné.
 */
export function projectVec(
    x: number, y: number, z: number,
    az: number, alt: number, scale: number, cx: number, cy: number,
): { x: number; y: number; depth: number } {
    'worklet';
    const a = (alt * Math.PI) / 180;
    const zr = (az * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a), cz = Math.cos(zr), sz = Math.sin(zr);
    const depth = x * ca * sz + y * ca * cz + z * sa;
    const px = x * cz - y * sz;
    const py = -x * sa * sz - y * sa * cz + z * ca;
    const k = scale / (1 + Math.max(depth, -0.9));
    return { x: cx + px * k, y: cy - py * k, depth };
}

// ─── Aspect des étoiles ────────────────────────────────────────────────────────

function starRadius(mag: number): number {
    return Math.max(0.55, 2.7 - 0.42 * mag);
}

function starAlpha(mag: number): number {
    return Math.max(0.22, Math.min(1, 1.05 - 0.15 * mag));
}

/** Le catalogue porte les noms français ; ailleurs, la forme internationale est la même sans accents. */
function starName(name: string, language: string): string {
    return language.startsWith('fr') ? name : name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function toSkyStar(s: CatalogStar, lst: number, latitude: number, language: string): SkyStar {
    const ra = s.ra * DEG;
    const dec = s.dec * DEG;
    const ecl = equatorialToEcliptic(ra, dec);
    return {
        name: starName(s.name, language),
        vec: equatorialToLocal(ra, dec, lst, latitude),
        mag: s.mag,
        tint: s.tint,
        eclLon: ecl.lon,
        eclLat: ecl.lat,
    };
}

// ─── Modèle ────────────────────────────────────────────────────────────────────

/** `language` : langue des noms d'astres, de signes et d'étoiles (par défaut celle de l'app). */
export function buildSkyModel(birth: SkyBirth, language: string = i18n.language): SkyModel {
    const lst = localSiderealTime(birth.utc, birth.longitude);

    const brightStars = NAMED_STARS.map((s) => toSkyStar(s, lst, birth.latitude, language));
    const field = FIELD_STARS.map((s) => toSkyStar(s, lst, birth.latitude, language));
    // Calque animé (halo + scintillement) : étoiles nommées et anonymes les plus vives.
    const glowing = [...brightStars, ...field.filter((s) => s.mag <= GLOW_MAG)];
    const faint = field.filter((s) => s.mag > GLOW_MAG);

    const faintFlat: number[] = [];
    for (const s of faint) {
        faintFlat.push(s.vec[0], s.vec[1], s.vec[2], starRadius(s.mag), s.tint, starAlpha(s.mag));
    }
    const brightFlat: number[] = [];
    glowing.forEach((s, i) => {
        brightFlat.push(s.vec[0], s.vec[1], s.vec[2], starRadius(s.mag), s.tint, (i * 2.399) % (Math.PI * 2));
    });

    const placed = placePlanets(birth.planets, lst, birth.latitude, brightStars, i18n.getFixedT(language));

    return { ...placed, brightStars, faintFlat, brightFlat, lst, latitude: birth.latitude };
}

function signName(lon: number, t: TFunction): string {
    const sign = SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];
    return t(`signs.${sign.id[0].toUpperCase()}${sign.id.slice(1)}`, { defaultValue: sign.name });
}

type PlacedPlanets = Pick<SkyModel, 'planets' | 'planetFlat' | 'constellation' | 'constellationFlat'>;

/**
 * Place dix astres sur la voûte d'un lieu et d'un instant donnés (temps sidéral
 * `lst`, latitude) et trace la constellation qui les relie à leurs étoiles gardiennes.
 */
function placePlanets(
    positions: Record<PlanetKey, { lon: number; lat?: number }>,
    lst: number,
    latitude: number,
    brightStars: SkyStar[],
    t: TFunction = i18n.t,
): PlacedPlanets {
    // Planètes, triées le long de l'écliptique pour tracer la constellation.
    // La chaîne commence après le plus grand vide, pour ne jamais le traverser.
    const byLon = [...PLANET_KEYS].sort((a, b) => positions[a].lon - positions[b].lon);
    let start = 0;
    let widest = -1;
    byLon.forEach((key, i) => {
        const prev = byLon[(i + byLon.length - 1) % byLon.length];
        const gap = (positions[key].lon - positions[prev].lon + 360) % 360;
        if (gap > widest) { widest = gap; start = i; }
    });
    const sorted = [...byLon.slice(start), ...byLon.slice(0, start)];
    // Astres voisins (moins de GROUP_GAP° d'écart) : un seul groupe, une seule étoile
    // gardienne. Sans cela, un amas de planètes hérisse la figure de traits.
    const placed = sorted.map((key) => {
        const { lon, lat = 0 } = positions[key];
        const eq = eclipticToEquatorial(lon, lat);
        return { key, lon, lat, vec: equatorialToLocal(eq.ra, eq.dec, lst, latitude) };
    });
    const groups: (typeof placed)[] = [];
    placed.forEach((p, i) => {
        const prev = placed[i - 1];
        if (prev && dot(prev.vec, p.vec) > GROUP_COS) groups[groups.length - 1].push(p);
        else groups.push([p]);
    });

    const taken = new Set<string>();
    const byKey = new Map<PlanetKey, SkyPlanet>();
    /** Astre d'où part la branche vers l'étoile gardienne de son groupe */
    const anchors = new Set<PlanetKey>();

    for (const group of groups) {
        const sum: Vec3 = [0, 0, 0];
        group.forEach((p) => { sum[0] += p.vec[0]; sum[1] += p.vec[1]; sum[2] += p.vec[2]; });

        // Étoile gardienne : l'étoile brillante libre la plus proche du groupe, hors de
        // la bande écliptique immédiate pour que la figure prenne du relief.
        let guardian = brightStars[0];
        let best = -Infinity;
        for (const s of brightStars) {
            if (taken.has(s.name) || Math.abs(s.eclLat) < 4) continue;
            const d = dot(sum, s.vec);
            if (d > best) { best = d; guardian = s; }
        }
        taken.add(guardian.name);

        let anchor = group[0];
        group.forEach((p) => { if (dot(p.vec, guardian.vec) > dot(anchor.vec, guardian.vec)) anchor = p; });
        anchors.add(anchor.key);

        for (const { key, lon, lat, vec } of group) {
            const def = PLANETS.find((p) => p.key === key);
            byKey.set(key, {
                index: PLANET_KEYS.indexOf(key),
                key,
                name: t(`planets.${key}`, { defaultValue: def?.name ?? key }),
                glyph: def?.glyph ?? '•',
                color: colors.sky.planets[key],
                vec,
                eclLon: lon,
                eclLat: lat,
                altitude: altitudeOf(vec),
                azimuth: azimuthOf(vec),
                signName: signName(lon, t),
                guardian,
            });
        }
    }

    const planets = PLANET_KEYS.map((k) => byKey.get(k) as SkyPlanet);
    const planetFlat: number[] = [];
    planets.forEach((p) => planetFlat.push(p.vec[0], p.vec[1], p.vec[2]));

    const constellation: ConstellationNode[] = [];
    // La ligne suit les astres le long de l'écliptique ; à chaque groupe, elle fait
    // un aller-retour vers son étoile gardienne (une branche, comme sur une carte du ciel).
    for (const key of sorted) {
        const p = byKey.get(key) as SkyPlanet;
        const node: ConstellationNode = { kind: 'planet', vec: p.vec, eclLon: p.eclLon, eclLat: p.eclLat, color: p.color };
        constellation.push(node);
        if (anchors.has(key)) {
            constellation.push({
                kind: 'star', vec: p.guardian.vec, eclLon: p.guardian.eclLon, eclLat: p.guardian.eclLat,
                color: colors.sky.starWhite,
            });
            constellation.push(node);
        }
    }
    const constellationFlat: number[] = [];
    constellation.forEach((n) => constellationFlat.push(n.vec[0], n.vec[1], n.vec[2]));

    return { planets, planetFlat, constellation, constellationFlat };
}

// ─── Ciel à deux ───────────────────────────────────────────────────────────────

const SLOW: PlanetKey[] = ['Uranus', 'Neptune', 'Pluto'];

export type AspectKind = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';
/** fusion : côte à côte ; harmony : angle qui coule ; tension : angle à travailler. */
export type LinkTone = 'fusion' | 'harmony' | 'tension';

/** Angle exact, orbe toléré (les mêmes orbes que la compatibilité, côté serveur, resserrés d'un cran). */
const ASPECTS: { kind: AspectKind; angle: number; orb: number; tone: LinkTone }[] = [
    { kind: 'conjunction', angle: 0, orb: 8, tone: 'fusion' },
    { kind: 'opposition', angle: 180, orb: 7, tone: 'tension' },
    { kind: 'trine', angle: 120, orb: 7, tone: 'harmony' },
    { kind: 'square', angle: 90, orb: 6, tone: 'tension' },
    { kind: 'sextile', angle: 60, orb: 5, tone: 'harmony' },
];

/** Poids d'un astre dans une relation : les astres personnels comptent le plus. */
const LINK_WEIGHT: Record<PlanetKey, number> = {
    Sun: 1, Moon: 1, Venus: 0.95, Mars: 0.9, Mercury: 0.75,
    Jupiter: 0.55, Saturn: 0.55, Uranus: 0.35, Neptune: 0.35, Pluto: 0.35,
};

export const LINK_COLORS: Record<LinkTone, string> = {
    fusion: colors.sky.constellation,
    harmony: colors.sky.harmony,
    tension: colors.sky.tension,
};

/** Lien de synastrie : un de mes astres et un des siens forment un angle remarquable. */
export type SkyLink = {
    mine: SkyPlanet;
    theirs: SkyPlanet;
    aspect: AspectKind;
    tone: LinkTone;
    /** Écart réel le long de la route des planètes, en degrés (0 à 180) */
    angle: number;
    /** Écart à l'angle exact, en degrés */
    orb: number;
    /** Chemin d'un astre à l'autre le long de l'écliptique, à plat : x, y, z */
    pathFlat: number[];
};

/** Les astres d'une autre personne, replacés sur MA voûte de naissance. */
export type Companion = PlacedPlanets & {
    name: string;
    links: SkyLink[];
};

const MAX_LINKS = 6;
/** Un même astre ne porte pas plus de deux liens : la liste reste variée. */
const MAX_PER_PLANET = 2;
const PATH_STEPS = 48;

export function buildCompanion(
    model: SkyModel,
    name: string,
    positions: Record<PlanetKey, { lon: number; lat?: number }>,
): Companion {
    const placed = placePlanets(positions, model.lst, model.latitude, model.brightStars);

    const candidates: (SkyLink & { score: number })[] = [];
    for (const mine of model.planets) {
        for (const theirs of placed.planets) {
            // Deux planètes lentes forment le même angle chez tous les gens du même âge : sans intérêt.
            if (SLOW.includes(mine.key) && SLOW.includes(theirs.key)) continue;
            // Écart signé le plus court, de mon astre vers le sien, le long de l'écliptique.
            const delta = ((theirs.eclLon - mine.eclLon + 540) % 360) - 180;
            const angle = Math.abs(delta);
            const aspect = ASPECTS.find((a) => Math.abs(angle - a.angle) <= a.orb);
            if (!aspect) continue;
            const orb = Math.abs(angle - aspect.angle);

            const pathFlat: number[] = [];
            for (let i = 0; i <= PATH_STEPS; i++) {
                const f = i / PATH_STEPS;
                const eq = eclipticToEquatorial(
                    mine.eclLon + delta * f, mine.eclLat + (theirs.eclLat - mine.eclLat) * f,
                );
                pathFlat.push(...equatorialToLocal(eq.ra, eq.dec, model.lst, model.latitude));
            }
            candidates.push({
                mine, theirs, aspect: aspect.kind, tone: aspect.tone, angle, orb, pathFlat,
                score: (1 - (orb / aspect.orb) * 0.6) * LINK_WEIGHT[mine.key] * LINK_WEIGHT[theirs.key],
            });
        }
    }
    candidates.sort((a, b) => b.score - a.score);

    const links: SkyLink[] = [];
    const uses = new Map<string, number>();
    for (const { score: _score, ...link } of candidates) {
        const mineKey = `m${link.mine.key}`;
        const theirsKey = `t${link.theirs.key}`;
        if ((uses.get(mineKey) ?? 0) >= MAX_PER_PLANET || (uses.get(theirsKey) ?? 0) >= MAX_PER_PLANET) continue;
        uses.set(mineKey, (uses.get(mineKey) ?? 0) + 1);
        uses.set(theirsKey, (uses.get(theirsKey) ?? 0) + 1);
        links.push(link);
        if (links.length === MAX_LINKS) break;
    }

    return { ...placed, name, links };
}

/** Astres féminins en français (« ta Lune », « sa Vénus »). */
const FEMININE: PlanetKey[] = ['Moon', 'Venus'];

/** « Ta Vénus et son Mars » */
export function linkLabel(link: SkyLink): string {
    return i18n.t('sky.meeting', {
        your: i18n.t(FEMININE.includes(link.mine.key) ? 'sky.yourF' : 'sky.yourM'),
        mine: link.mine.name,
        their: i18n.t(FEMININE.includes(link.theirs.key) ? 'sky.theirF' : 'sky.theirM'),
        theirs: link.theirs.name,
    });
}

/** « Accord · Trigone » : ce que ça donne d'abord, le nom de l'angle ensuite. */
export function linkMeta(link: SkyLink): string {
    return i18n.t('sky.linkMeta', { tone: i18n.t(`sky.tone.${link.tone}`), aspect: i18n.t(`sky.aspect.${link.aspect}`) });
}

/** Ce que l'angle veut dire, en clair : la géométrie d'abord, puis ce qu'elle relie. */
export function linkSentences(link: SkyLink): { geometry: string; meaning: string } {
    return {
        geometry: Math.round(link.angle) === 0
            ? i18n.t('sky.linkGeometryExact')
            : i18n.t(`sky.linkGeometry.${link.aspect}`, { angle: Math.round(link.angle) }),
        meaning: i18n.t(`sky.linkMeaning.${link.aspect}`, {
            a: i18n.t(`sky.themeYour.${link.mine.key}`),
            b: i18n.t(`sky.themeTheir.${link.theirs.key}`),
        }),
    };
}

/** Les liens comptés par famille, avec leur libellé (« 2 points à travailler ») ; les familles absentes sont omises. */
export function toneCounts(links: SkyLink[]): { tone: LinkTone; label: string }[] {
    return (['harmony', 'tension', 'fusion'] as LinkTone[])
        .map((tone) => ({ tone, count: links.filter((l) => l.tone === tone).length }))
        .filter(({ count }) => count > 0)
        .map(({ tone, count }) => ({ tone, label: i18n.t(`sky.toneCount.${tone}`, { count }) }));
}

/** « 3 accords · 2 points à travailler · 1 fusion » */
export function linksSummary(links: SkyLink[]): string {
    return toneCounts(links).map(({ label }) => label).join(' · ');
}

// ─── Faits du ciel ─────────────────────────────────────────────────────────────

const NAKED_EYE: PlanetKey[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

/** 'day' : Soleil levé ; 'twilight' : moins de 6° sous l'horizon ; 'night' au-delà. */
export function skyLight(model: SkyModel): 'day' | 'twilight' | 'night' {
    const sun = model.planets[0].altitude;
    return sun >= 0 ? 'day' : sun >= -6 ? 'twilight' : 'night';
}

/** Phase de la Lune à la naissance : nom et part éclairée (0 à 100). */
export function moonPhase(model: SkyModel): { name: string; percent: number } {
    const elongation = (((model.planets[1].eclLon - model.planets[0].eclLon) % 360) + 360) % 360;
    const names = i18n.t('sky.phases', { returnObjects: true }) as string[];
    return {
        name: names[Math.round(elongation / 45) % 8],
        percent: Math.round(((1 - Math.cos(elongation * DEG)) / 2) * 100),
    };
}

/** « Nuit · Lune gibbeuse croissante · 6 astres au-dessus de l'horizon » */
export function skySummary(model: SkyModel): string {
    const count = model.planets.filter((p) => p.altitude > 0).length;
    return i18n.t(count === 0 ? 'sky.summaryNone' : 'sky.summary', {
        light: i18n.t(`sky.light.${skyLight(model)}`),
        phase: moonPhase(model).name,
        count,
    });
}

/** Ce que l'astre représente, coloré par son signe. */
export function meaningSentence(p: SkyPlanet): string {
    const sign = SIGNS[Math.floor((((p.eclLon % 360) + 360) % 360) / 30)];
    const style = i18n.t(`sky.signStyle.${sign.id}`);
    const line = i18n.t(FEMININE.includes(p.key) ? 'sky.signLineF' : 'sky.signLineM', { sign: p.signName, style });
    return `${i18n.t(`sky.meaning.${p.key}`)} ${line}`;
}

/** Un fait d'observation sur l'astre ce jour-là (vide si rien de notable). */
export function planetFact(model: SkyModel, p: SkyPlanet): string {
    const light = skyLight(model);
    if (p.key === 'Sun') return i18n.t(`sky.sunFact.${light}`);
    if (p.key === 'Moon') {
        const phase = moonPhase(model);
        return i18n.t('sky.moonFact', { phase: phase.name, percent: phase.percent });
    }
    if (!NAKED_EYE.includes(p.key)) return i18n.t('sky.factTelescope');
    if (p.altitude <= 0) return '';
    return i18n.t(light === 'night' ? 'sky.factVisible' : 'sky.factDaylight');
}

// ─── Phrases ───────────────────────────────────────────────────────────────────

export function directionLabel(azimuth: number): string {
    const directions = i18n.t('sky.directions', { returnObjects: true }) as string[];
    return directions[Math.round(azimuth / 45) % 8];
}

/** Où se trouvait l'astre dans le ciel à la naissance, en une phrase. */
export function whereSentence(p: SkyPlanet): string {
    const dir = directionLabel(p.azimuth);
    const alt = Math.round(Math.abs(p.altitude));
    if (p.altitude >= 60) return i18n.t('sky.whereOverhead', { alt });
    if (p.altitude >= 8) return i18n.t('sky.whereSky', { dir, alt });
    if (p.altitude >= 0) return i18n.t('sky.whereHorizon', { dir });
    if (p.altitude >= -8) return i18n.t('sky.whereJustBelow', { dir });
    return i18n.t('sky.whereBelow', { dir, alt });
}
