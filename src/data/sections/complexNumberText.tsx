/**
 * Shared prose helpers for writing complex numbers in the lesson text:
 * the digits carry the number colour, the symbol i carries its own violet.
 * Colours come from variables.ts, so one edit there restyles the whole lesson.
 */

import { type ReactElement } from "react";
import { getVariableInfo } from "../variables";

const numberColor = () => getVariableInfo('productValue')?.color ?? "#22c55e";
const unitColor = () => getVariableInfo('imaginaryUnit')?.color ?? "#AC8BF9";
const unitBackground = () =>
    getVariableInfo('imaginaryUnit')?.bgColor ?? "rgba(172, 139, 249, 0.15)";

/** The symbol i, wherever it appears on its own in the prose. */
export function ImaginaryUnit(): ReactElement {
    return (
        <span
            style={{
                color: unitColor(),
                backgroundColor: unitBackground(),
                fontWeight: 600,
                borderRadius: "0.25rem",
                padding: "0.05em 0.2em",
            }}
        >
            i
        </span>
    );
}

/** A plain number written in the prose. */
export function NumberValue({ children }: { children: React.ReactNode }): ReactElement {
    return <span style={{ color: numberColor(), fontWeight: 600 }}>{children}</span>;
}

/** A complex number: green digits, violet i. */
export function ComplexValue({ x, y }: { x: number; y: number }): ReactElement {
    const digits =
        y === 0
            ? `${x}`
            : x === 0
                ? `${y === 1 ? "" : y === -1 ? "-" : y}`
                : `${x} ${y < 0 ? "-" : "+"} ${Math.abs(y) === 1 ? "" : Math.abs(y)}`;

    return (
        <>
            <span style={{ color: numberColor(), fontWeight: 600 }}>{digits}</span>
            {y !== 0 && <ImaginaryUnit />}
        </>
    );
}
