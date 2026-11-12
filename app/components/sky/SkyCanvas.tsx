/**
 * Ton Ciel — voûte céleste interactive (Skia).
 *
 * Deux calques dessinés sur le thread UI :
 *  - étoiles faibles : redessinées seulement quand la caméra bouge ;
 *  - étoiles brillantes, horizon, planètes, constellation : animées (scintillement).
 * Gestes : glisser pour regarder autour de soi, pincer pour zoomer, toucher un astre.
 */

import React, { forwardRef, useEffect, useImperativeHandle, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurStyle, Canvas, PaintStyle, Picture, Skia, StrokeCap, useClock } from '@shopify/react-native-skia';
import Animated, {
    Easing, runOnJS, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue,
    withDecay, withDelay, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { useTranslation } from 'react-i18next';
import { colors, typography } from '@/theme';
import {
    LINK_COLORS, altitudeOf, azimuthOf, projectVec, scaleFor,
    type Companion, type LinkTone, type SkyLink, type SkyModel, type Vec3,
} from './sky-model';

const RAD2DEG = 180 / Math.PI;
const FOV_MIN = 45;
const FOV_MAX = 125;
const HIT_RADIUS = 34;
/** Atténuation du ciel sous l'horizon : visible, mais en retrait. */
const UNDERFOOT_DIM = 0.55;
/** Subdivisions d'un trait de constellation (arc de grand cercle). */
const ARC_STEPS = 12;
/** Cosinus de 7° : en dessous de cet écart, deux astres partagent leur étiquette. */
const CLOSE_COS = Math.cos((7 * Math.PI) / 180);
const EMPTY: number[] = [];
const TONES: LinkTone[] = ['fusion', 'harmony', 'tension'];
/** Le regard rejoint d'abord mon astre, puis suit le lien jusqu'au sien. */
const LINK_TURN_MS = 900;
const LINK_DRAW_MS = 2600;

export type SkyCanvasHandle = {
    /** Tourne la caméra vers une direction (degrés). */
    /** `raised` : place la cible dans le tiers haut de l'écran plutôt qu'au centre */
    lookAt: (azimuth: number, altitude: number, duration?: number, raised?: boolean) => void;
};

type Props = {
    model: SkyModel;
    width: number;
    height: number;
    /** Fait onduler les astres pour montrer qu'on peut les toucher */
    hintTaps?: boolean;
    /** Direction initiale du regard (degrés) */
    initialAzimuth?: number;
    initialAltitude?: number;
    /** Avancement du tracé de la constellation, 0 → 1 */
    reveal: SharedValue<number>;
    onTapPlanet: (index: number) => void;
    /** Astre mis en avant : cerclé s'il est à l'écran, sinon une flèche indique où tourner le regard */
    targetIndex?: number | null;
    /** Ciel à deux : astres d'une autre personne superposés à cette voûte */
    companion?: Companion | null;
    /** Lien de synastrie mis en avant : il se trace d'un astre à l'autre et le regard le suit */
    link?: SkyLink | null;
    /** Masque les noms d'astres (quand une carte recouvre le ciel) */
    hideLabels?: boolean;
};

function fillPaint(color: string, blur = 0) {
    const p = Skia.Paint();
    p.setAntiAlias(true);
    p.setColor(Skia.Color(color));
    if (blur > 0) p.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, blur, true));
    return p;
}

function strokePaint(color: string, width: number, blur = 0) {
    const p = fillPaint(color, blur);
    p.setStyle(PaintStyle.Stroke);
    p.setStrokeWidth(width);
    p.setStrokeCap(StrokeCap.Round);
    return p;
}

export const SkyCanvas = forwardRef<SkyCanvasHandle, Props>(function SkyCanvas(
    { model, width, height, hintTaps = false, initialAzimuth = 180, initialAltitude = 32, reveal, onTapPlanet, targetIndex = null, companion, link = null, hideLabels }, ref,
) {
    const cx = width / 2;
    const cy = height / 2;

    const az = useSharedValue(initialAzimuth);
    const alt = useSharedValue(initialAltitude);
    const fov = useSharedValue(95);
    const fovStart = useSharedValue(95);
    const hint = useSharedValue(hintTaps);
    useEffect(() => { hint.value = hintTaps; }, [hintTaps, hint]);
    const clock = useClock();

    const paints = useMemo(() => {
        const tints = [colors.sky.starBlue, colors.sky.starWhite, colors.sky.starWarm, colors.sky.starRed];
        return {
            star: tints.map((c) => fillPaint(c)),
            starGlow: tints.map((c) => fillPaint(c, 5)),
            planet: model.planets.map((p) => fillPaint(p.color)),
            planetGlow: model.planets.map((p) => fillPaint(p.color, 12)),
            ripple: strokePaint(colors.sky.hidden, 1.6),
            horizon: strokePaint(colors.sky.horizon, 1.2),
            horizonGlow: strokePaint(colors.sky.horizon, 7, 8),
            guide: strokePaint(colors.sky.hidden, 3),
            line: strokePaint(colors.sky.constellation, 1.6),
            lineGlow: strokePaint(colors.sky.constellation, 5, 6),
            duoLine: strokePaint(colors.sky.companion, 1.4),
            duoLineGlow: strokePaint(colors.sky.companion, 5, 6),
            duoRing: strokePaint(colors.sky.companion, 1.8),
            duoGlow: fillPaint(colors.sky.companion, 10),
            meeting: fillPaint(colors.sky.constellation, 14),
            link: TONES.map((tone) => strokePaint(LINK_COLORS[tone], 2.2)),
            linkGlow: TONES.map((tone) => strokePaint(LINK_COLORS[tone], 8, 7)),
        };
    }, [model]);

    const { t } = useTranslation();
    const target = targetIndex ?? -1;
    const { faintFlat, brightFlat, planetFlat, constellationFlat } = model;

    // Ciel à deux : tableaux à plat pour le worklet (vides en solo).
    const duoPlanetFlat = companion?.planetFlat ?? EMPTY;
    const duoLineFlat = companion?.constellationFlat ?? EMPTY;
    const meetingFlat = useMemo(() => {
        const flat: number[] = [];
        // Seules les conjonctions sont un « point de rencontre » dans le ciel.
        companion?.links.filter((m) => m.aspect === 'conjunction').forEach((m) => {
            flat.push(
                (m.mine.vec[0] + m.theirs.vec[0]) / 2,
                (m.mine.vec[1] + m.theirs.vec[1]) / 2,
                (m.mine.vec[2] + m.theirs.vec[2]) / 2,
            );
        });
        return flat;
    }, [companion]);

    // Lien mis en avant : son tracé avance de 0 à 1.
    const linkFlat = link?.pathFlat ?? EMPTY;
    const linkTone = link ? TONES.indexOf(link.tone) : 0;
    const linkProgress = useSharedValue(0);
    useEffect(() => {
        if (!link) return;
        const start: Vec3 = [link.pathFlat[0], link.pathFlat[1], link.pathFlat[2]];
        const delta = ((azimuthOf(start) - az.value) % 360 + 540) % 360 - 180;
        const easing = Easing.inOut(Easing.cubic);
        az.value = withTiming(az.value + delta, { duration: LINK_TURN_MS, easing });
        alt.value = withTiming(Math.max(-80, Math.min(85, altitudeOf(start))), { duration: LINK_TURN_MS, easing });
        linkProgress.value = 0;
        linkProgress.value = withDelay(LINK_TURN_MS, withTiming(1, { duration: LINK_DRAW_MS, easing }));
    }, [link, az, alt, linkProgress]);

    // Astres en conjonction serrée : on empile leurs noms au lieu de les superposer.
    const labelOffsets = useMemo(() => model.planets.map((p, i) => {
        let stacked = 0;
        for (let j = 0; j < i; j++) {
            const q = model.planets[j].vec;
            if (p.vec[0] * q[0] + p.vec[1] * q[1] + p.vec[2] * q[2] > CLOSE_COS) stacked++;
        }
        return 14 + stacked * 16;
    }), [model]);
    const bounds = useMemo(() => Skia.XYWHRect(0, 0, width, height), [width, height]);

    // ── Calque 1 : étoiles faibles ────────────────────────────────────────────
    const faintPicture = useDerivedValue(() => {
        const s = scaleFor(fov.value, width);
        const a = (alt.value * Math.PI) / 180;
        const zr = (az.value * Math.PI) / 180;
        const ca = Math.cos(a), sa = Math.sin(a), cz = Math.cos(zr), sz = Math.sin(zr);
        const zoom = Math.sqrt(95 / fov.value);

        const recorder = Skia.PictureRecorder();
        const canvas = recorder.beginRecording(bounds);
        for (let i = 0; i < faintFlat.length; i += 6) {
            const x = faintFlat[i], y = faintFlat[i + 1], z = faintFlat[i + 2];
            const depth = x * ca * sz + y * ca * cz + z * sa;
            if (depth < -0.35) continue;
            const k = s / (1 + depth);
            const px = cx + (x * cz - y * sz) * k;
            const py = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
            if (px < -4 || px > width + 4 || py < -4 || py > height + 4) continue;
            const paint = paints.star[faintFlat[i + 4]];
            // Sous l'horizon : le ciel « sous tes pieds », volontairement estompé.
            paint.setAlphaf(faintFlat[i + 5] * (z < 0 ? UNDERFOOT_DIM : 1));
            canvas.drawCircle(px, py, faintFlat[i + 3] * zoom, paint);
        }
        return recorder.finishRecordingAsPicture();
    });

    // ── Calque 2 : étoiles brillantes, horizon, constellation, planètes ───────
    const livePicture = useDerivedValue(() => {
        const t = clock.value / 1000;
        const s = scaleFor(fov.value, width);
        const a = (alt.value * Math.PI) / 180;
        const zr = (az.value * Math.PI) / 180;
        const ca = Math.cos(a), sa = Math.sin(a), cz = Math.cos(zr), sz = Math.sin(zr);
        const zoom = Math.sqrt(95 / fov.value);

        const recorder = Skia.PictureRecorder();
        const canvas = recorder.beginRecording(bounds);

        // Horizon : cercle de hauteur 0, tracé par petits segments visibles.
        let hx = 0, hy = 0, hOk = false;
        for (let d = 0; d <= 360; d += 4) {
            const r = (d * Math.PI) / 180;
            const x = Math.sin(r), y = Math.cos(r);
            const depth = x * ca * sz + y * ca * cz;
            const ok = depth > -0.3;
            const k = s / (1 + Math.max(depth, -0.9));
            const px = cx + (x * cz - y * sz) * k;
            const py = cy - (-x * sa * sz - y * sa * cz) * k;
            if (ok && hOk) {
                paints.horizonGlow.setAlphaf(0.16);
                canvas.drawLine(hx, hy, px, py, paints.horizonGlow);
                paints.horizon.setAlphaf(0.4);
                canvas.drawLine(hx, hy, px, py, paints.horizon);
            }
            hx = px; hy = py; hOk = ok;
        }

        // Étoiles brillantes, avec halo et scintillement.
        for (let i = 0; i < brightFlat.length; i += 6) {
            const x = brightFlat[i], y = brightFlat[i + 1], z = brightFlat[i + 2];
            const depth = x * ca * sz + y * ca * cz + z * sa;
            if (depth < -0.35) continue;
            const k = s / (1 + depth);
            const px = cx + (x * cz - y * sz) * k;
            const py = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
            if (px < -20 || px > width + 20 || py < -20 || py > height + 20) continue;
            const tint = brightFlat[i + 4];
            const twinkle = 0.82 + 0.18 * Math.sin(t * 1.7 + brightFlat[i + 5]);
            const dim = z < 0 ? UNDERFOOT_DIM : 1;
            const r = brightFlat[i + 3] * zoom;
            const glow = paints.starGlow[tint];
            glow.setAlphaf(0.32 * twinkle * dim);
            canvas.drawCircle(px, py, r * 2.6, glow);
            const core = paints.star[tint];
            core.setAlphaf(twinkle * dim);
            canvas.drawCircle(px, py, r, core);
        }

        // Constellation : se trace sommet après sommet, en arcs de grand cercle.
        const segments = constellationFlat.length / 3 - 1;
        const drawn = reveal.value * segments;
        if (drawn > 0) {
            paints.lineGlow.setAlphaf(0.28);
            paints.line.setAlphaf(0.9);
            for (let i = 0; i < segments && i < drawn; i++) {
                const j = i * 3;
                const x1 = constellationFlat[j], y1 = constellationFlat[j + 1], z1 = constellationFlat[j + 2];
                const dx = constellationFlat[j + 3] - x1, dy = constellationFlat[j + 4] - y1, dz = constellationFlat[j + 5] - z1;
                const part = Math.min(1, drawn - i);
                let ax = 0, ay = 0, aOk = false;
                for (let step = 0; step <= ARC_STEPS; step++) {
                    const f = Math.min(part, step / ARC_STEPS);
                    let x = x1 + dx * f, y = y1 + dy * f, z = z1 + dz * f;
                    const n = Math.sqrt(x * x + y * y + z * z) || 1;
                    x /= n; y /= n; z /= n;
                    const depth = x * ca * sz + y * ca * cz + z * sa;
                    const ok = depth > -0.2;
                    const k = s / (1 + Math.max(depth, -0.9));
                    const bx = cx + (x * cz - y * sz) * k;
                    const by = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
                    if (step > 0 && ok && aOk) {
                        canvas.drawLine(ax, ay, bx, by, paints.lineGlow);
                        canvas.drawLine(ax, ay, bx, by, paints.line);
                    }
                    ax = bx; ay = by; aOk = ok;
                    if (f >= part) break;
                }
            }
        }

        // Ciel à deux : la constellation de l'autre, ses astres en anneaux, les rencontres en halo.
        if (duoLineFlat.length > 0) {
            paints.duoLineGlow.setAlphaf(0.22);
            paints.duoLine.setAlphaf(0.75);
            const duoSegments = duoLineFlat.length / 3 - 1;
            for (let i = 0; i < duoSegments; i++) {
                const j = i * 3;
                const x1 = duoLineFlat[j], y1 = duoLineFlat[j + 1], z1 = duoLineFlat[j + 2];
                const dx = duoLineFlat[j + 3] - x1, dy = duoLineFlat[j + 4] - y1, dz = duoLineFlat[j + 5] - z1;
                let ax = 0, ay = 0, aOk = false;
                for (let step = 0; step <= ARC_STEPS; step++) {
                    const f = step / ARC_STEPS;
                    let x = x1 + dx * f, y = y1 + dy * f, z = z1 + dz * f;
                    const n = Math.sqrt(x * x + y * y + z * z) || 1;
                    x /= n; y /= n; z /= n;
                    const depth = x * ca * sz + y * ca * cz + z * sa;
                    const ok = depth > -0.2;
                    const k = s / (1 + Math.max(depth, -0.9));
                    const bx = cx + (x * cz - y * sz) * k;
                    const by = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
                    if (step > 0 && ok && aOk) {
                        canvas.drawLine(ax, ay, bx, by, paints.duoLineGlow);
                        canvas.drawLine(ax, ay, bx, by, paints.duoLine);
                    }
                    ax = bx; ay = by; aOk = ok;
                }
            }
        }
        for (let i = 0; i < meetingFlat.length; i += 3) {
            let x = meetingFlat[i], y = meetingFlat[i + 1], z = meetingFlat[i + 2];
            const n = Math.sqrt(x * x + y * y + z * z) || 1;
            x /= n; y /= n; z /= n;
            const depth = x * ca * sz + y * ca * cz + z * sa;
            if (depth < -0.35) continue;
            const k = s / (1 + depth);
            const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + i);
            paints.meeting.setAlphaf(0.22 + 0.2 * pulse);
            canvas.drawCircle(
                cx + (x * cz - y * sz) * k, cy - (-x * sa * sz - y * sa * cz + z * ca) * k,
                (24 + 8 * pulse) * zoom, paints.meeting,
            );
        }
        for (let i = 0; i < duoPlanetFlat.length; i += 3) {
            const x = duoPlanetFlat[i], y = duoPlanetFlat[i + 1], z = duoPlanetFlat[i + 2];
            const depth = x * ca * sz + y * ca * cz + z * sa;
            if (depth < -0.35) continue;
            const k = s / (1 + depth);
            const px = cx + (x * cz - y * sz) * k;
            const py = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
            paints.duoGlow.setAlphaf(0.4);
            canvas.drawCircle(px, py, 12 * zoom, paints.duoGlow);
            canvas.drawCircle(px, py, 6 * zoom, paints.duoRing);
        }

        // Lien de synastrie : un trait le long de la route des planètes, de mon astre au sien.
        const linkSegments = linkFlat.length / 3 - 1;
        const linkDrawn = linkProgress.value * linkSegments;
        if (linkSegments > 0 && linkDrawn > 0) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
            paints.linkGlow[linkTone].setAlphaf(0.25 + 0.15 * pulse);
            paints.link[linkTone].setAlphaf(0.95);
            let ax = 0, ay = 0, aOk = false;
            for (let i = 0; i <= linkSegments && i <= Math.ceil(linkDrawn); i++) {
                // Le dernier point s'arrête à la pointe du tracé, entre deux échantillons.
                const f = Math.min(i, linkDrawn);
                const j = Math.min(linkSegments - 1, Math.floor(f)) * 3;
                const r = f - j / 3;
                let x = linkFlat[j] + (linkFlat[j + 3] - linkFlat[j]) * r;
                let y = linkFlat[j + 1] + (linkFlat[j + 4] - linkFlat[j + 1]) * r;
                let z = linkFlat[j + 2] + (linkFlat[j + 5] - linkFlat[j + 2]) * r;
                const n = Math.sqrt(x * x + y * y + z * z) || 1;
                x /= n; y /= n; z /= n;
                const depth = x * ca * sz + y * ca * cz + z * sa;
                const ok = depth > -0.2;
                const k = s / (1 + Math.max(depth, -0.9));
                const bx = cx + (x * cz - y * sz) * k;
                const by = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
                if (i > 0 && ok && aOk) {
                    canvas.drawLine(ax, ay, bx, by, paints.linkGlow[linkTone]);
                    canvas.drawLine(ax, ay, bx, by, paints.link[linkTone]);
                }
                ax = bx; ay = by; aOk = ok;
            }
        }

        // Planètes : un astre coloré et, tant qu'aucun n'a été touché, une onde qui s'en échappe.
        for (let i = 0; i < planetFlat.length / 3; i++) {
            const x = planetFlat[i * 3], y = planetFlat[i * 3 + 1], z = planetFlat[i * 3 + 2];
            const depth = x * ca * sz + y * ca * cz + z * sa;
            if (depth < -0.35) continue;
            const k = s / (1 + depth);
            const px = cx + (x * cz - y * sz) * k;
            const py = cy - (-x * sa * sz - y * sa * cz + z * ca) * k;
            if (hint.value && i !== target) {
                const wave = (t * 0.45 + i * 0.37) % 1;
                paints.ripple.setAlphaf(0.6 * (1 - wave));
                canvas.drawCircle(px, py, (8 + 18 * wave) * zoom, paints.ripple);
            }
            paints.planetGlow[i].setAlphaf(0.55);
            canvas.drawCircle(px, py, 15 * zoom, paints.planetGlow[i]);
            canvas.drawCircle(px, py, 5.2 * zoom, paints.planet[i]);
        }

        // Astre visé : un anneau s'il est en vue, sinon un chevron au bord, du côté où regarder.
        if (target >= 0) {
            const x = planetFlat[target * 3], y = planetFlat[target * 3 + 1], z = planetFlat[target * 3 + 2];
            const right = x * cz - y * sz;
            const up = -x * sa * sz - y * sa * cz + z * ca;
            const depth = x * ca * sz + y * ca * cz + z * sa;
            const k = s / (1 + Math.max(depth, -0.9));
            const px = cx + right * k;
            const py = cy - up * k;
            const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
            const inView = depth > -0.3 && px > 34 && px < width - 34 && py > height * 0.13 && py < height * 0.64;
            if (inView) {
                paints.guide.setAlphaf(0.45 + 0.4 * pulse);
                canvas.drawCircle(px, py, (19 + 5 * pulse) * zoom, paints.guide);
            } else {
                const n = Math.sqrt(right * right + up * up) || 1;
                const dx = right / n, dy = -up / n;
                // Le chevron glisse sur une ellipse au-dessus du panneau bas.
                const gx = cx + dx * (width / 2 - 34);
                const gy = height * 0.39 + dy * height * 0.25;
                const reach = 13 + 4 * pulse;
                paints.guide.setAlphaf(0.6 + 0.4 * pulse);
                canvas.drawLine(gx + dx * reach, gy + dy * reach, gx - dx * 7 - dy * 13, gy - dy * 7 + dx * 13, paints.guide);
                canvas.drawLine(gx + dx * reach, gy + dy * reach, gx - dx * 7 + dy * 13, gy - dy * 7 - dx * 13, paints.guide);
            }
        }

        return recorder.finishRecordingAsPicture();
    });

    // Pendant la révélation, la caméra suit la pointe du tracé.
    useAnimatedReaction(() => reveal.value, (r) => {
        if (r <= 0 || r >= 1) return;
        const segments = constellationFlat.length / 3 - 1;
        const pos = r * segments;
        const i = Math.min(segments - 1, Math.floor(pos));
        const f = pos - i;
        const j = i * 3;
        const x = constellationFlat[j] + (constellationFlat[j + 3] - constellationFlat[j]) * f;
        const y = constellationFlat[j + 1] + (constellationFlat[j + 4] - constellationFlat[j + 1]) * f;
        const z = constellationFlat[j + 2] + (constellationFlat[j + 5] - constellationFlat[j + 2]) * f;
        const n = Math.sqrt(x * x + y * y + z * z) || 1;
        const targetAz = Math.atan2(x, y) * RAD2DEG;
        const targetAlt = Math.max(-70, Math.min(70, Math.asin(z / n) * RAD2DEG));
        const delta = ((targetAz - az.value) % 360 + 540) % 360 - 180;
        az.set(az.value + delta * 0.07);
        alt.set(alt.value + (targetAlt - alt.value) * 0.07);
    });

    // Pendant le tracé d'un lien, la caméra suit sa pointe jusqu'à l'astre de l'autre.
    useAnimatedReaction(() => linkProgress.value, (r) => {
        const segments = linkFlat.length / 3 - 1;
        if (segments <= 0 || r <= 0) return;
        const pos = r * segments;
        const i = Math.min(segments - 1, Math.floor(pos));
        const f = pos - i;
        const j = i * 3;
        const x = linkFlat[j] + (linkFlat[j + 3] - linkFlat[j]) * f;
        const y = linkFlat[j + 1] + (linkFlat[j + 4] - linkFlat[j + 1]) * f;
        const z = linkFlat[j + 2] + (linkFlat[j + 5] - linkFlat[j + 2]) * f;
        const n = Math.sqrt(x * x + y * y + z * z) || 1;
        const targetAz = Math.atan2(x, y) * RAD2DEG;
        const targetAlt = Math.max(-80, Math.min(85, Math.asin(z / n) * RAD2DEG));
        const delta = ((targetAz - az.value) % 360 + 540) % 360 - 180;
        az.set(az.value + delta);
        alt.set(targetAlt);
    });

    // ── Caméra ────────────────────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
        lookAt: (azimuth, altitude, duration = 1400, raised = false) => {
            // Chemin le plus court en azimut.
            const delta = ((azimuth - az.value) % 360 + 540) % 360 - 180;
            const easing = Easing.inOut(Easing.cubic);
            // Viser un peu plus bas fait monter l'astre à l'écran, au-dessus de la fiche du bas.
            const lower = raised ? (height * 0.14 * 2 * 180) / (scaleFor(fov.value, width) * Math.PI) : 0;
            az.value = withTiming(az.value + delta, { duration, easing });
            alt.value = withTiming(Math.max(-80, Math.min(85, altitude - lower)), { duration, easing });
        },
    }), [az, alt, fov, width, height]);

    const handleTap = (x: number, y: number, azNow: number, altNow: number, fovNow: number) => {
        const s = scaleFor(fovNow, width);
        let best = -1;
        let bestDist = HIT_RADIUS;
        model.planets.forEach((p, i) => {
            const pt = projectVec(p.vec[0], p.vec[1], p.vec[2], azNow, altNow, s, cx, cy);
            if (pt.depth < -0.35) return;
            const d = Math.hypot(pt.x - x, pt.y - y);
            if (d < bestDist) { bestDist = d; best = i; }
        });
        if (best >= 0) onTapPlanet(best);
    };

    const pan = Gesture.Pan()
        .maxPointers(1)
        .onChange((e) => {
            const s = scaleFor(fov.value, width);
            const perPx = (2 / s) * RAD2DEG;
            const spread = Math.max(0.35, Math.cos((alt.value * Math.PI) / 180));
            az.set(az.value - (e.changeX * perPx) / spread);
            alt.set(Math.max(-80, Math.min(85, alt.value + e.changeY * perPx)));
        })
        .onEnd((e) => {
            const s = scaleFor(fov.value, width);
            const perPx = (2 / s) * RAD2DEG;
            az.set(withDecay({ velocity: -e.velocityX * perPx, deceleration: 0.994 }));
            alt.set(withDecay({ velocity: e.velocityY * perPx, deceleration: 0.994, clamp: [-80, 85] }));
        });
    const pinch = Gesture.Pinch()
        .onStart(() => { fovStart.set(fov.value); })
        .onChange((e) => {
            fov.set(Math.max(FOV_MIN, Math.min(FOV_MAX, fovStart.value / e.scale)));
        });
    const tap = Gesture.Tap().maxDistance(12).onEnd((e) => {
        runOnJS(handleTap)(e.x, e.y, az.value, alt.value, fov.value);
    });
    const gesture = Gesture.Simultaneous(pinch, Gesture.Race(pan, tap));

    return (
        <GestureDetector gesture={gesture}>
            <View style={{ width, height, overflow: 'hidden' }}>
                <Canvas style={StyleSheet.absoluteFill}>
                    <Picture picture={faintPicture} />
                    <Picture picture={livePicture} />
                </Canvas>
                {CARDINALS.map((c) => (
                    <SkyLabel key={c.label} text={c.label === 'O' ? t('sky.west') : c.label} vec={c.vec} az={az} alt={alt} fov={fov}
                        width={width} cx={cx} cy={cy} offsetY={10} muted />
                ))}
                {model.planets.map((p, i) => !hideLabels ? (
                    <SkyLabel key={p.key} text={p.name} vec={p.vec} az={az} alt={alt} fov={fov}
                        width={width} cx={cx} cy={cy} offsetY={labelOffsets[i]} />
                ) : null)}
                {link && companion && !hideLabels && (
                    <SkyLabel key={`duo-${link.theirs.key}`} text={`${link.theirs.name} · ${companion.name}`}
                        vec={link.theirs.vec} az={az} alt={alt} fov={fov}
                        width={width} cx={cx} cy={cy} offsetY={-30} companion />
                )}
            </View>
        </GestureDetector>
    );
});

const CARDINALS: { label: string; vec: Vec3 }[] = [
    { label: 'N', vec: [0, 1, 0] },
    { label: 'E', vec: [1, 0, 0] },
    { label: 'S', vec: [0, -1, 0] },
    { label: 'O', vec: [-1, 0, 0] },
];

const LABEL_WIDTH = 168;

/** Étiquette texte accrochée à un point du ciel (suit la caméra). */
function SkyLabel({ text, vec, az, alt, fov, width, cx, cy, offsetY, muted, companion }: {
    text: string; vec: Vec3;
    az: SharedValue<number>; alt: SharedValue<number>; fov: SharedValue<number>;
    width: number; cx: number; cy: number; offsetY: number; muted?: boolean; companion?: boolean;
}) {
    const [x, y, z] = vec;
    const style = useAnimatedStyle(() => {
        const p = projectVec(x, y, z, az.value, alt.value, scaleFor(fov.value, width), cx, cy);
        return {
            opacity: p.depth > -0.2 ? 1 : 0,
            transform: [{ translateX: p.x - LABEL_WIDTH / 2 }, { translateY: p.y + offsetY }],
        };
    });
    return (
        <Animated.Text pointerEvents="none" numberOfLines={1}
            style={[styles.label, muted ? styles.labelMuted : null, companion ? styles.labelCompanion : null, style]}>
            {text}
        </Animated.Text>
    );
}

const styles = StyleSheet.create({
    label: {
        ...typography.labelSm,
        position: 'absolute',
        left: 0,
        top: 0,
        width: LABEL_WIDTH,
        textAlign: 'center',
        color: colors.onSurface,
    },
    labelMuted: {
        color: colors.onSurfaceMuted,
    },
    labelCompanion: {
        color: colors.sky.companion,
    },
});
