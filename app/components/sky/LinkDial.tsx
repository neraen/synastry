/**
 * Ton Ciel — petit cadran qui montre l'angle entre deux astres :
 * le tour du ciel vu de dessus, mon astre en haut, le sien à l'écart réel.
 */

import React from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors } from '@/theme';
import { LINK_COLORS, type SkyLink } from './sky-model';

export function LinkDial({ link, size = 56 }: { link: SkyLink; size?: number }) {
    const c = size / 2;
    const r = c - 6;
    const tone = LINK_COLORS[link.tone];
    const a = (link.angle * Math.PI) / 180;
    // Mon astre en haut du cadran ; le sien tourne dans le sens des aiguilles.
    const mine = { x: c, y: c - r };
    const theirs = { x: c + r * Math.sin(a), y: c - r * Math.cos(a) };
    const arc = `M ${mine.x} ${mine.y} A ${r} ${r} 0 0 1 ${theirs.x} ${theirs.y}`;

    return (
        <Svg width={size} height={size}>
            <Circle cx={c} cy={c} r={r} stroke={colors.onSurfaceMuted} strokeOpacity={0.35} strokeWidth={1.5} fill="none" />
            <Line x1={c} y1={c} x2={mine.x} y2={mine.y} stroke={tone} strokeOpacity={0.5} strokeWidth={1.5} />
            <Line x1={c} y1={c} x2={theirs.x} y2={theirs.y} stroke={tone} strokeOpacity={0.5} strokeWidth={1.5} />
            <Path d={arc} stroke={tone} strokeWidth={3} strokeLinecap="round" fill="none" />
            <Circle cx={mine.x} cy={mine.y} r={4.5} fill={link.mine.color} />
            <Circle cx={theirs.x} cy={theirs.y} r={4} stroke={colors.sky.companion} strokeWidth={2} fill={colors.sky.zenith} />
        </Svg>
    );
}
