/**
 * Shared prose helpers for writing complex numbers in the lesson text.
 *
 * Colour IS identity here: the first number is teal, the second is sky, their
 * product is indigo and the symbol i is violet, exactly as the figures draw
 * them. One edit in lessonPalette.ts restyles the whole lesson.
 */

import { type ReactElement, type ReactNode } from "react";
import {
    PRODUCT_TONE,
    UNIT_TINT,
    UNIT_TONE,
    W_TONE,
    Z_TONE,
} from "./lessonPalette";

/** Which quantity a written number belongs to. */
export type Tone = "z" | "w" | "product";

const toneColor: Record<Tone, string> = {
    z: Z_TONE,
    w: W_TONE,
    product: PRODUCT_TONE,
};

/** The symbol i, wherever it appears on its own in the prose. */
export function ImaginaryUnit(): ReactElement {
    return (
        <span
            style={{
                color: UNIT_TONE,
                backgroundColor: UNIT_TINT,
                fontWeight: 600,
                borderRadius: "0.25rem",
                padding: "0.05em 0.2em",
            }}
        >
            i
        </span>
    );
}

/** A plain number written in the prose, in the colour of whatever it measures. */
export function NumberValue({
    children,
    tone = "product",
}: {
    children: ReactNode;
    tone?: Tone;
}): ReactElement {
    return <span style={{ color: toneColor[tone], fontWeight: 600 }}>{children}</span>;
}

/** A complex number: digits in the number's own colour, i always violet. */
export function ComplexValue({
    x,
    y,
    tone = "product",
}: {
    x: number;
    y: number;
    tone?: Tone;
}): ReactElement {
    const digits =
        y === 0
            ? `${x}`
            : x === 0
                ? `${y === 1 ? "" : y === -1 ? "-" : y}`
                : `${x} ${y < 0 ? "-" : "+"} ${Math.abs(y) === 1 ? "" : Math.abs(y)}`;

    return (
        <>
            <span style={{ color: toneColor[tone], fontWeight: 600 }}>{digits}</span>
            {y !== 0 && <ImaginaryUnit />}
        </>
    );
}
