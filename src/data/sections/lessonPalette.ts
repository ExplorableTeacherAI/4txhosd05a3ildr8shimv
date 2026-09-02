/**
 * One colour language for the whole lesson.
 *
 * Every quantity carries the SAME hue in the prose, in the equations and in the
 * figures, so a colour is always an identity and never decoration.
 *
 *   z        teal    the first number the student moves
 *   w        sky     the second number the student moves
 *   z w      indigo  their product, the quantity that answers back
 *   i        violet  the imaginary unit and the quarter turn it performs
 *   guess    slate   the student's placeholder marker, deliberately not a quantity
 *   answer   rose    the student's own typed or chosen answers
 */

export const Z_TONE = "#62D0AD";        // soft teal
export const W_TONE = "#62CCF9";        // soft sky
export const PRODUCT_TONE = "#8E90F5";  // soft indigo
export const UNIT_TONE = "#AC8BF9";     // soft violet
export const GUESS_TONE = "#94A3B8";    // soft slate
export const ANSWER_TONE = "#DB5A9D";   // muted rose

/** Faint fills of the same hues, for highlight backgrounds. */
export const Z_TINT = "rgba(98, 208, 173, 0.2)";
export const W_TINT = "rgba(98, 204, 249, 0.2)";
export const PRODUCT_TINT = "rgba(142, 144, 245, 0.2)";
export const UNIT_TINT = "rgba(172, 139, 249, 0.15)";
export const ANSWER_TINT = "rgba(219, 90, 157, 0.15)";

/** Shared ink, used by every figure in the lesson. */
export const INK = "#334155";
export const INK_STRUCTURE = "#64748B";
export const INK_QUIET = "#CBD5E1";
export const GRID = "#F1F5F9";

/** Semantic feedback tones, used only for right/wrong marks. */
export const CORRECT_TONE = "#22c55e";
export const ATTENTION_TONE = "#F7B23B";

/** LaTeX for a complex number, ASCII only. */
export const latexComplex = (x: number, y: number): string => {
    if (y === 0) return `${x}`;
    const imaginary = Math.abs(y) === 1 ? "i" : `${Math.abs(y)}i`;
    if (x === 0) return y < 0 ? `-${imaginary}` : imaginary;
    return `${x} ${y < 0 ? "-" : "+"} ${imaginary}`;
};

/** Per-variable config accepted by FormulaBlock's `variables` prop. */
export type FormulaVarConfig = {
    min?: number;
    max?: number;
    step?: number;
    color?: string;
    formatValue?: (value: number) => string;
};
