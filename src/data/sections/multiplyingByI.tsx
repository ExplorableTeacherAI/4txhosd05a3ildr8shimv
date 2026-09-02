import React, { useRef, useState, type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import {
    EditableH2,
    EditableParagraph,
    InlineClozeChoice,
    InlineClozeInput,
    InlineFeedback,
    InlineLinkedHighlight,
    InlineScrubbleNumber,
    InlineTooltip,
    InlineTrigger,
    InteractionHintSequence,
} from "@/components/atoms";
import { Figure, FormulaBlock } from "@/components/molecules";
import { useVar, useSetVar } from "@/stores";
import { clamp, useSpring } from "@/lib/motion";
import {
    choicePropsFromDefinition,
    clozePropsFromDefinition,
    getVariableInfo,
    linkedHighlightPropsFromDefinition,
    numberPropsFromDefinition,
    scrubVarsFromDefinitions,
} from "../variables";
import { ComplexValue, ImaginaryUnit } from "./complexNumberText";
import {
    GRID,
    GUESS_TONE,
    INK,
    INK_QUIET,
    INK_STRUCTURE,
    PRODUCT_TINT,
    PRODUCT_TONE,
    UNIT_TONE,
    Z_TONE,
    ATTENTION_TONE,
    CORRECT_TONE,
    latexComplex,
    UNIT_TINT,
    FormulaVarConfig,
} from "./lessonPalette";

// ── Palette (ink + one accent per role: input teal, output indigo) ───────────

const SOURCE = Z_TONE;      // z — the input, teal wherever it appears
const PRODUCT = PRODUCT_TONE; // i z — the answer, indigo wherever it appears
const TURN = UNIT_TONE;     // the quarter turn itself, the same violet as i
const GUESS = GUESS_TONE;   // the student's marker: a placeholder, not a quantity
const CORRECT = CORRECT_TONE;
const ATTENTION = ATTENTION_TONE;

// ── View constants (viewBox 460 × 340; square plane + right readout rail) ────

const VIEW_WIDTH = 460;
const VIEW_HEIGHT = 340;
const PLANE_CX = 176;
const PLANE_CY = 172;
const UNIT = 29; // pixels per unit on both axes (equal scale keeps circles round)
const AXIS_REACH = 4.6; // units drawn each way → 133px, well inside the 24px pad
const RAIL_X = 334; // readouts live BESIDE the drawing, never on it
const LIMIT = 4; // draggable points snap to integers within ±4

// ── One formatter per quantity ───────────────────────────────────────────────

const fmtDistance = (v: number) => v.toFixed(2);

const fmtComplex = (x: number, y: number): string => {
    if (y === 0) return `${x}`;
    const imaginary = Math.abs(y) === 1 ? "i" : `${Math.abs(y)}i`;
    if (x === 0) return y < 0 ? `-${imaginary}` : imaginary;
    return `${x} ${y < 0 ? "-" : "+"} ${imaginary}`;
};

const toScreenX = (x: number) => PLANE_CX + x * UNIT;
const toScreenY = (y: number) => PLANE_CY - y * UNIT;

// ── Reactive prose helper: the product, live, in its own colour ──────────────

function ProductOfZAndI() {
    const sourceX = useVar<number>("iTurnSourceX", 3);
    const sourceY = useVar<number>("iTurnSourceY", 2);
    return <ComplexValue x={-sourceY} y={sourceX} />;
}

// ── The bespoke drawing ──────────────────────────────────────────────────────

function MultiplyByIDrawing() {
    const setVar = useSetVar();
    const sourceX = useVar<number>("iTurnSourceX", 3);
    const sourceY = useVar<number>("iTurnSourceY", 2);
    const guessX = useVar<number>("iTurnGuessX", 4);
    const guessY = useVar<number>("iTurnGuessY", -1);
    const revealed = useVar<number>("iTurnRevealed", 0);
    const highlight = useVar<string>("iTurnHighlight", "");

    const [dragging, setDragging] = useState<"source" | "guess" | null>(null);
    const [hovered, setHovered] = useState<"source" | "guess" | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    // The model draws the view: everything below derives from z and the turn.
    const distance = Math.hypot(sourceX, sourceY);
    const sourceAngle = Math.atan2(sourceY, sourceX);
    const productX = -sourceY;
    const productY = sourceX;

    // Nothing teleports: the answer sweeps a quarter turn into place.
    const sweep = useSpring(revealed >= 1 ? 1 : 0, { stiffness: 90, damping: 18 });
    const sweptAngle = sourceAngle + (Math.PI / 2) * sweep;
    const sweptX = distance * Math.cos(sweptAngle);
    const sweptY = distance * Math.sin(sweptAngle);
    const answerVisible = sweep > 0.02;

    const sourceScale = useSpring(dragging === "source" || hovered === "source" ? 1.15 : 1, {
        stiffness: 400,
        damping: 26,
    });
    const guessScale = useSpring(dragging === "guess" || hovered === "guess" ? 1.15 : 1, {
        stiffness: 400,
        damping: 26,
    });

    const dim = (id: string) => (highlight && highlight !== id ? 0.38 : 1);
    const isLit = (id: string) => highlight === id;

    // Pointer → snapped model coordinates (integers keep the arithmetic clean).
    const modelFromEvent = (event: React.PointerEvent): [number, number] => {
        const svg = svgRef.current;
        if (!svg) return [0, 0];
        const rect = svg.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
        const py = ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
        return [
            clamp(Math.round((px - PLANE_CX) / UNIT), -LIMIT, LIMIT),
            clamp(Math.round((PLANE_CY - py) / UNIT), -LIMIT, LIMIT),
        ];
    };

    const handleSourceMove = (event: React.PointerEvent) => {
        if (dragging !== "source") return;
        const [x, y] = modelFromEvent(event);
        if (x === 0 && y === 0) return; // the origin has no direction to turn
        setVar("iTurnSourceX", x);
        setVar("iTurnSourceY", y);
    };

    const handleGuessMove = (event: React.PointerEvent) => {
        if (dragging !== "guess") return;
        const [x, y] = modelFromEvent(event);
        setVar("iTurnGuessX", x);
        setVar("iTurnGuessY", y);
    };

    const guessIsRight = guessX === productX && guessY === productY;
    const ticks = [-4, -3, -2, -1, 1, 2, 3, 4];

    // Arc from z round to the swept answer, drawn only as far as it has swung.
    const radiusPx = distance * UNIT;
    const arcPath = `M ${toScreenX(sourceX)} ${toScreenY(sourceY)} A ${radiusPx} ${radiusPx} 0 0 0 ${toScreenX(sweptX)} ${toScreenY(sweptY)}`;
    const tangentDegrees =
        (Math.atan2(-Math.cos(sweptAngle), -Math.sin(sweptAngle)) * 180) / Math.PI;

    return (
        <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label="Complex plane with a draggable point z and a marker for guessing where i times z lands"
        >
            <defs>
                <filter id="imultiply-handle-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.25" />
                </filter>
            </defs>

            {/* Quiet unit grid — snapping targets, never competing with the ink. */}
            <g>
                {ticks.concat([0]).map((n) => (
                    <g key={`grid-${n}`}>
                        <line
                            x1={toScreenX(n)}
                            y1={toScreenY(-AXIS_REACH)}
                            x2={toScreenX(n)}
                            y2={toScreenY(AXIS_REACH)}
                            stroke={GRID}
                            strokeWidth="1.5"
                        />
                        <line
                            x1={toScreenX(-AXIS_REACH)}
                            y1={toScreenY(n)}
                            x2={toScreenX(AXIS_REACH)}
                            y2={toScreenY(n)}
                            stroke={GRID}
                            strokeWidth="1.5"
                        />
                    </g>
                ))}
            </g>

            {/* Axes and their direct labels. */}
            <g opacity={highlight ? 0.4 : 1} style={{ transition: "opacity 150ms ease-out" }}>
                <line
                    x1={toScreenX(-AXIS_REACH)}
                    y1={PLANE_CY}
                    x2={toScreenX(AXIS_REACH)}
                    y2={PLANE_CY}
                    stroke={INK_QUIET}
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <line
                    x1={PLANE_CX}
                    y1={toScreenY(-AXIS_REACH)}
                    x2={PLANE_CX}
                    y2={toScreenY(AXIS_REACH)}
                    stroke={INK_QUIET}
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                {ticks.map((n) => (
                    <g key={`tick-${n}`}>
                        <line
                            x1={toScreenX(n)}
                            y1={PLANE_CY - 4}
                            x2={toScreenX(n)}
                            y2={PLANE_CY + 4}
                            stroke={INK_QUIET}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <line
                            x1={PLANE_CX - 4}
                            y1={toScreenY(n)}
                            x2={PLANE_CX + 4}
                            y2={toScreenY(n)}
                            stroke={INK_QUIET}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </g>
                ))}
                <text x={toScreenX(AXIS_REACH)} y={PLANE_CY + 18} fill={INK_STRUCTURE} fontSize="11" textAnchor="end">
                    real
                </text>
                <text x={PLANE_CX + 8} y={toScreenY(AXIS_REACH) + 10} fill={INK_STRUCTURE} fontSize="11">
                    imaginary
                </text>
            </g>

            {/* The circle z never leaves — the evidence that distance is untouched. */}
            {answerVisible && (
                <circle
                    cx={PLANE_CX}
                    cy={PLANE_CY}
                    r={radiusPx}
                    fill="none"
                    stroke={INK_QUIET}
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                    opacity={sweep * (highlight ? 0.4 : 1)}
                />
            )}

            {/* The quarter turn itself, drawn as far as it has swung. */}
            {answerVisible && (
                <g opacity={dim("product")} style={{ transition: "opacity 150ms ease-out" }}>
                    <path d={arcPath} fill="none" stroke={TURN} strokeWidth="2.5" strokeLinecap="round" opacity={0.85} />
                    <g transform={`translate(${toScreenX(sweptX)} ${toScreenY(sweptY)}) rotate(${tangentDegrees})`}>
                        <polygon points="0,-4.5 9,0 0,4.5" fill={TURN} opacity={0.85} />
                    </g>
                </g>
            )}

            {/* The student's guess — a placeholder marker, deliberately not a quantity. */}
            <g opacity={dim("guess")} style={{ transition: "opacity 150ms ease-out" }}>
                <g transform={`translate(${toScreenX(guessX)} ${toScreenY(guessY)}) scale(${guessScale})`}>
                    <circle
                        r="11"
                        fill="#FFFFFF"
                        stroke={revealed >= 1 ? (guessIsRight ? CORRECT : ATTENTION) : GUESS}
                        strokeWidth="2"
                        strokeDasharray="3 4"
                        filter="url(#imultiply-handle-shadow)"
                    />
                    <text y="4" fill={INK_STRUCTURE} fontSize="11" textAnchor="middle">
                        ?
                    </text>
                </g>
                <text
                    x={clamp(toScreenX(guessX), 76, 276)}
                    y={Math.min(toScreenY(guessY) + 28, 306)}
                    fill={INK_STRUCTURE}
                    fontSize="11"
                    textAnchor="middle"
                >
                    your guess
                </text>
            </g>

            {/* i·z — the output, in its own colour, appearing only once revealed. */}
            {answerVisible && (
                <g opacity={dim("product") * sweep} style={{ transition: "opacity 150ms ease-out" }}>
                    {isLit("product") && (
                        <line
                            x1={PLANE_CX}
                            y1={PLANE_CY}
                            x2={toScreenX(sweptX)}
                            y2={toScreenY(sweptY)}
                            stroke={PRODUCT}
                            strokeWidth="9"
                            opacity={0.28}
                            strokeLinecap="round"
                        />
                    )}
                    <line
                        x1={PLANE_CX}
                        y1={PLANE_CY}
                        x2={toScreenX(sweptX)}
                        y2={toScreenY(sweptY)}
                        stroke={PRODUCT}
                        strokeWidth={isLit("product") ? 4.5 : 3}
                        strokeLinecap="round"
                        style={{ transition: "stroke-width 150ms ease-out" }}
                    />
                    <circle cx={toScreenX(sweptX)} cy={toScreenY(sweptY)} r={isLit("product") ? 9 : 7} fill={PRODUCT} />
                </g>
            )}

            {/* z — the input the student can move. */}
            <g opacity={dim("source")} style={{ transition: "opacity 150ms ease-out" }}>
                {isLit("source") && (
                    <line
                        x1={PLANE_CX}
                        y1={PLANE_CY}
                        x2={toScreenX(sourceX)}
                        y2={toScreenY(sourceY)}
                        stroke={SOURCE}
                        strokeWidth="9"
                        opacity={0.28}
                        strokeLinecap="round"
                    />
                )}
                <line
                    x1={PLANE_CX}
                    y1={PLANE_CY}
                    x2={toScreenX(sourceX)}
                    y2={toScreenY(sourceY)}
                    stroke={SOURCE}
                    strokeWidth={isLit("source") ? 5 : 3.5}
                    strokeLinecap="round"
                    style={{ transition: "stroke-width 150ms ease-out" }}
                />
                <g transform={`translate(${toScreenX(sourceX)} ${toScreenY(sourceY)}) scale(${sourceScale})`}>
                    <circle r={isLit("source") ? 12 : 10} fill={SOURCE} filter="url(#imultiply-handle-shadow)" />
                </g>
                <text
                    x={clamp(toScreenX(sourceX), 60, 292)}
                    y={toScreenY(sourceY) - 20}
                    fill={SOURCE}
                    fontSize="12"
                    fontWeight="600"
                    textAnchor="middle"
                >
                    z
                </text>
            </g>

            {/* Hit areas last, so they sit above every drawn element. */}
            <circle
                cx={toScreenX(guessX)}
                cy={toScreenY(guessY)}
                r="22"
                fill="transparent"
                style={{ cursor: dragging === "guess" ? "grabbing" : "grab", touchAction: "none" }}
                onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setDragging("guess");
                }}
                onPointerMove={handleGuessMove}
                onPointerUp={() => {
                    setDragging(null);
                    setVar("iTurnRevealed", 1);
                }}
                onPointerCancel={() => setDragging(null)}
                onPointerEnter={() => {
                    setHovered("guess");
                    setVar("iTurnHighlight", "guess");
                }}
                onPointerLeave={() => {
                    setHovered(null);
                    setVar("iTurnHighlight", "");
                }}
            />
            <circle
                cx={toScreenX(sourceX)}
                cy={toScreenY(sourceY)}
                r="22"
                fill="transparent"
                style={{ cursor: dragging === "source" ? "grabbing" : "grab", touchAction: "none" }}
                onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setDragging("source");
                }}
                onPointerMove={handleSourceMove}
                onPointerUp={() => setDragging(null)}
                onPointerCancel={() => setDragging(null)}
                onPointerEnter={() => {
                    setHovered("source");
                    setVar("iTurnHighlight", "source");
                }}
                onPointerLeave={() => {
                    setHovered(null);
                    setVar("iTurnHighlight", "");
                }}
            />

            {/* Readout rail — beside the drawing surface, tabular and stable. */}
            <g fontSize="12" style={{ fontVariantNumeric: "tabular-nums" }}>
                <g opacity={dim("source")} style={{ transition: "opacity 150ms ease-out" }}>
                    <text x={RAIL_X} y={104} fill={SOURCE} fontWeight="600">
                        {`z = ${fmtComplex(sourceX, sourceY)}`}
                    </text>
                    <text x={RAIL_X} y={122} fill={INK} fontSize="11">
                        {`distance ${fmtDistance(distance)}`}
                    </text>
                </g>
                <g opacity={dim("product")} style={{ transition: "opacity 150ms ease-out" }}>
                    <text x={RAIL_X} y={162} fontWeight="600">
                        <tspan fill={revealed >= 1 ? TURN : INK_QUIET}>i</tspan>
                        <tspan fill={revealed >= 1 ? INK : INK_QUIET}> z = </tspan>
                        <tspan fill={revealed >= 1 ? PRODUCT : INK_QUIET}>
                            {revealed >= 1 ? fmtComplex(productX, productY) : "?"}
                        </tspan>
                    </text>
                    {revealed >= 1 && (
                        <text x={RAIL_X} y={180} fill={INK} fontSize="11">
                            {`distance ${fmtDistance(distance)}`}
                        </text>
                    )}
                </g>
                {revealed >= 1 && (
                    <g opacity={dim("guess")} style={{ transition: "opacity 150ms ease-out" }}>
                        <text x={RAIL_X} y={220} fill={INK} fontSize="11">
                            your guess
                        </text>
                        <text x={RAIL_X} y={238} fill={guessIsRight ? CORRECT : ATTENTION} fontSize="12" fontWeight="600">
                            {guessIsRight ? "spot on" : "not there"}
                        </text>
                    </g>
                )}
            </g>
        </svg>
    );
}

function MultiplyByIFigure() {
    const setVar = useSetVar();

    return (
        <Figure
            id="multiply-by-i"
            onReset={() => {
                setVar("iTurnSourceX", 3);
                setVar("iTurnSourceY", 2);
                setVar("iTurnGuessX", 4);
                setVar("iTurnGuessY", -1);
                setVar("iTurnRevealed", 0);
                setVar("iTurnHighlight", "");
            }}
            caption="The teal point is z. Drop the dashed marker where you think i times z lands, and the indigo answer sweeps round on the violet turn. Then drag z itself and try another point."
        >
            <MultiplyByIDrawing />
            <InteractionHintSequence
                hintKey="imultiply-guess-drop"
                steps={[
                    {
                        gesture: "drag",
                        label: "Drag the dashed marker to your guess, then let go",
                        position: { x: "63%", y: "59%" },
                        dragPath: {
                            type: "line",
                            startOffset: { x: 0, y: 0 },
                            endOffset: { x: -28, y: -24 },
                        },
                    },
                ]}
            />
        </Figure>
    );
}


// ── The same multiplication, written as a live formula ───────────────────────

const I_FORMULA_VARS: Record<string, FormulaVarConfig> = {
    ...scrubVarsFromDefinitions(["iTurnSourceX", "iTurnSourceY"]),
};
I_FORMULA_VARS.iTurnSourceY = {
    ...I_FORMULA_VARS.iTurnSourceY,
    // the sign travels with the number, so the formula never reads "+ -2i"
    formatValue: (v: number) => (v < 0 ? `- ${Math.abs(v)}` : `+ ${v}`),
};

function MultiplyByIFormula() {
    const sourceX = useVar<number>("iTurnSourceX", 3);
    const sourceY = useVar<number>("iTurnSourceY", 2);
    return (
        <FormulaBlock
            latex={`\\clr{unit}{i}\\,\\bigl(\\scrub{iTurnSourceX}\\,\\scrub{iTurnSourceY}\\clr{unit}{i}\\bigr) = \\highlight{product}{${latexComplex(-sourceY, sourceX)}}`}
            colorMap={{ unit: UNIT_TONE }}
            variables={I_FORMULA_VARS}
            linkedHighlights={{
                product: { varName: "iTurnHighlight", color: PRODUCT_TONE, bgColor: PRODUCT_TINT },
            }}
        />
    );
}


function ISquaredFormula() {
    return (
        <FormulaBlock
            latex={`\\clr{unit}{i}^2 = \\clr{unit}{i} \\times \\clr{unit}{i} = \\clr{product}{-1}`}
            colorMap={{ unit: UNIT_TONE, product: PRODUCT_TONE }}
        />
    );
}

export const multiplyingByIBlocks: ReactElement[] = [
    <StackLayout key="layout-imultiply-heading" maxWidth="xl">
        <Block id="imultiply-heading" padding="md">
            <EditableH2 id="h2-imultiply-heading" blockId="imultiply-heading">
                Multiplying by i
            </EditableH2>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-setup" maxWidth="xl">
        <Block id="imultiply-setup" padding="sm">
            <EditableParagraph id="para-imultiply-setup" blockId="imultiply-setup">
                Start with the simplest multiplication there is, one number times{" "}
                <InlineTooltip
                    id="tooltip-imultiply-unit"
                    tooltip="The imaginary unit i: the number one unit from the origin, straight up the imaginary axis."
                    color={UNIT_TONE}
                    bgColor={UNIT_TINT}
                >
                    i
                </InlineTooltip>
                . The{" "}
                <InlineLinkedHighlight
                    varName="iTurnHighlight"
                    highlightId="source"
                    id="linked-imultiply-source"
                    {...linkedHighlightPropsFromDefinition(getVariableInfo('iTurnHighlight'))}
                >
                    teal point z
                </InlineLinkedHighlight>{" "}
                sits at{" "}
                <InlineScrubbleNumber
                    varName="iTurnSourceX"
                    {...numberPropsFromDefinition(getVariableInfo('iTurnSourceX'))}
                />
                {" + "}
                <InlineScrubbleNumber
                    varName="iTurnSourceY"
                    {...numberPropsFromDefinition(getVariableInfo('iTurnSourceY'))}
                />
                <ImaginaryUnit />, and the dashed marker beside it is yours: drop it where you think{" "}
                <ProductOfZAndI /> should be, and the answer sweeps in. Does multiplying by{" "}
                <ImaginaryUnit /> push a point further out, or does it do something else entirely?
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-visual" maxWidth="xl">
        <Block id="imultiply-visual" padding="sm" hasVisualization>
            <MultiplyByIFigure />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-insight" maxWidth="xl">
        <Block id="imultiply-insight" padding="sm">
            <EditableParagraph id="para-imultiply-insight" blockId="imultiply-insight">
                Every point multiplied by <ImaginaryUnit /> ends up a quarter turn counter clockwise
                from where it started, at exactly the same distance from the origin. Park z{" "}
                <InlineTrigger varName="iTurnSourceY" value={0} id="trigger-imultiply-real-axis">
                    flat on the real axis
                </InlineTrigger>{" "}
                and its product jumps straight up onto the imaginary one, no further out than
                before. Multiplying by <ImaginaryUnit /> is a turn, never a stretch. So if{" "}
                <ImaginaryUnit /> turns a point by a quarter, what does a number like{" "}
                <ComplexValue x={2} y={2} tone="w" /> do?
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-formula" maxWidth="xl">
        <Block id="imultiply-formula" padding="lg">
            <MultiplyByIFormula />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-squared" maxWidth="xl">
        <Block id="imultiply-squared" padding="sm">
            <EditableParagraph id="para-imultiply-squared" blockId="imultiply-squared">
                This is also where the strangest fact about <ImaginaryUnit /> comes from. Two quarter
                turns make a half turn, so park z at{" "}
                <InlineTrigger varName="iTurnSourceX" value={1} id="trigger-imultiply-one">
                    one
                </InlineTrigger>{" "}
                on the{" "}
                <InlineTrigger varName="iTurnSourceY" value={0} id="trigger-imultiply-axis-again">
                    real axis
                </InlineTrigger>{" "}
                : the figure swings it up to <ImaginaryUnit />, and repeating that same quarter turn
                once more would carry it round to <ComplexValue x={-1} y={0} />. Turning twice
                through a right angle simply leaves you facing backwards.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-squared-formula" maxWidth="xl">
        <Block id="imultiply-squared-formula" padding="lg">
            <ISquaredFormula />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-question-distance" maxWidth="xl">
        <Block id="imultiply-question-distance" padding="md">
            <EditableParagraph id="para-imultiply-question-distance" blockId="imultiply-question-distance">
                A different complex number sits 5 units from the origin. After it is multiplied by{" "}
                <ImaginaryUnit />, its distance from the origin is{" "}
                <InlineFeedback
                    varName="answer_imultiply_distance"
                    correctValue={["5", "five"]}
                    position="terminal"
                    successMessage="— exactly, the turn moves the point around the circle without ever leaving it"
                    failureMessage="— not quite."
                    hint="Watch what happens to the two distances in the readout as the answer sweeps round"
                    reviewBlockId="imultiply-visual"
                    reviewLabel="Back to the plane"
                    visualizationHint={{
                        blockId: "imultiply-visual",
                        hintKey: "imultiply-feedback-distance",
                        label: "Discover it yourself",
                        resetVars: {
                            iTurnSourceX: 3,
                            iTurnSourceY: 2,
                            iTurnGuessX: 4,
                            iTurnGuessY: -1,
                            iTurnRevealed: 0,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Drag the dashed marker anywhere and let go to bring the answer in",
                                position: { x: "63%", y: "59%" },
                                completionVar: "iTurnRevealed",
                                completionValue: 1,
                                completionTolerance: 0.4,
                            },
                            {
                                gesture: "drag",
                                label: "Now drag the teal point z out to 4 on the real axis and compare the two distances",
                                position: { x: "60%", y: "38%" },
                                completionVar: "iTurnSourceX",
                                completionValue: 4,
                                completionTolerance: 0.4,
                            },
                        ],
                    }}
                >
                    <InlineClozeInput
                        varName="answer_imultiply_distance"
                        correctAnswer={["5", "five"]}
                        {...clozePropsFromDefinition(getVariableInfo('answer_imultiply_distance'))}
                    />
                </InlineFeedback>{" "}
                units.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-imultiply-question-product" maxWidth="xl">
        <Block id="imultiply-question-product" padding="md">
            <EditableParagraph id="para-imultiply-question-product" blockId="imultiply-question-product">
                Try one you have not seen on the plane yet. Multiplying <ComplexValue x={4} y={1} tone="z" />{" "}
                by <ImaginaryUnit /> lands the point at{" "}
                <InlineFeedback
                    varName="answer_imultiply_product"
                    correctValue="-1 + 4i"
                    position="terminal"
                    successMessage="— right, the quarter turn sends the 4 across to the imaginary axis and the 1 round to the negative real side"
                    failureMessage="— have another look."
                    hint="A quarter turn swaps the roles of the two parts, and one of them changes sign"
                    reviewBlockId="imultiply-visual"
                    reviewLabel="Back to the plane"
                    visualizationHint={{
                        blockId: "imultiply-visual",
                        hintKey: "imultiply-feedback-product",
                        label: "Try it on the plane",
                        resetVars: {
                            iTurnSourceX: 3,
                            iTurnSourceY: 2,
                            iTurnGuessX: 4,
                            iTurnGuessY: -1,
                            iTurnRevealed: 0,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Drag the teal point z across to 4 on the real axis",
                                position: { x: "60%", y: "50%" },
                                completionVar: "iTurnSourceX",
                                completionValue: 4,
                                completionTolerance: 0.4,
                            },
                            {
                                gesture: "drag",
                                label: "Now lift z up to 4 + 1i and read where the turn takes it",
                                position: { x: "62%", y: "44%" },
                                completionVar: "iTurnSourceY",
                                completionValue: 1,
                                completionTolerance: 0.4,
                            },
                        ],
                    }}
                >
                    <InlineClozeChoice
                        varName="answer_imultiply_product"
                        correctAnswer="-1 + 4i"
                        options={["4 + 4i", "-1 + 4i", "1 + 4i", "-4 + i"]}
                        {...choicePropsFromDefinition(getVariableInfo('answer_imultiply_product'))}
                    />
                </InlineFeedback>.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
