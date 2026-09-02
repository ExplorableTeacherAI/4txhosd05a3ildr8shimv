import React, { useRef, useState, type ReactElement } from "react";
import { Block } from "@/components/templates";
import { SplitLayout, StackLayout } from "@/components/layouts";
import {
    EditableH2,
    EditableParagraph,
    InlineClozeChoice,
    InlineClozeInput,
    InlineFeedback,
    InlineLinkedHighlight,
    InlineScrubbleNumber,
    InlineSpotColor,
    InlineTooltip,
    InlineTrigger,
    InteractionHintSequence,
} from "@/components/atoms";
import { Figure, FormulaBlock } from "@/components/molecules";
import { useVar, useSetVar } from "@/stores";
import { clamp } from "@/lib/motion";
import {
    choicePropsFromDefinition,
    clozePropsFromDefinition,
    getVariableInfo,
    linkedHighlightPropsFromDefinition,
    numberPropsFromDefinition,
    scrubVarsFromDefinitions,
    spotColorPropsFromDefinition,
} from "../variables";
import {
    GRID,
    INK,
    INK_QUIET,
    INK_STRUCTURE,
    PRODUCT_TINT,
    PRODUCT_TONE,
    W_TONE,
    Z_TONE,
    Z_TINT,
    W_TINT,
    FormulaVarConfig,
} from "./lessonPalette";

// ── Palette: ink, one accent for the two inputs, one for the output ──────────

const Z_INPUT = Z_TONE;        // z — teal in the prose, the plane and the ruler
const W_INPUT = W_TONE;        // w — sky, so the two numbers never blur together
const OUTPUT = PRODUCT_TONE;   // z w — the distance that answers back, indigo

// ── Model limits (shared by both views) ──────────────────────────────────────

const MIN_RADIUS = 0.4;
const MAX_RADIUS = 2;

// ── One formatter for every distance, in both views and in the prose ─────────

const fmtDistance = (value: number) => value.toFixed(2);

// ── The shared highlight: prose ↔ plane ↔ ruler, all three directions ────────

const EASE_150 = { transition: "opacity 150ms ease, stroke-width 150ms ease" } as const;

const useLengthsHighlight = () => {
    const highlight = useVar<string>("lengthsHighlight", "");
    const setVar = useSetVar();
    return {
        opacity: (id: string) => (highlight && highlight !== id ? 0.35 : 1),
        isActive: (id: string) => highlight === id,
        hoverProps: (id: string) => ({
            onPointerEnter: () => setVar("lengthsHighlight", id),
            onPointerLeave: () => setVar("lengthsHighlight", ""),
        }),
    };
};

// ── VIEW A: the plane ────────────────────────────────────────────────────────

const PLANE_WIDTH = 340;
const PLANE_HEIGHT = 300;
const PLANE_CX = 168;
const PLANE_CY = 150;
const PLANE_UNIT = 29; // pixels per unit
const PLANE_REACH = 4.3; // units drawn each way → 125px, inside the 24px pad

const planeX = (x: number) => PLANE_CX + x * PLANE_UNIT;
const planeY = (y: number) => PLANE_CY - y * PLANE_UNIT;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function PlaneDrawing() {
    const setVar = useSetVar();
    const zRadius = useVar<number>("lengthsZRadius", 1.6);
    const zAngle = useVar<number>("lengthsZAngle", 25);
    const wRadius = useVar<number>("lengthsWRadius", 1.5);
    const wAngle = useVar<number>("lengthsWAngle", 55);
    const { opacity, isActive, hoverProps } = useLengthsHighlight();

    const [dragging, setDragging] = useState<"z" | "w" | null>(null);
    const draggingRef = useRef<"z" | "w" | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    // The model draws the view: the product is never hand-placed.
    const productRadius = zRadius * wRadius;
    const productAngle = zAngle + wAngle;

    const point = (radius: number, angleDegrees: number): [number, number] => [
        radius * Math.cos(toRadians(angleDegrees)),
        radius * Math.sin(toRadians(angleDegrees)),
    ];

    const [zx, zy] = point(zRadius, zAngle);
    const [wx, wy] = point(wRadius, wAngle);
    const [px, py] = point(productRadius, productAngle);

    const handleMove = (event: React.PointerEvent) => {
        const which = draggingRef.current;
        const svg = svgRef.current;
        if (!which || !svg) return;
        const rect = svg.getBoundingClientRect();
        const x = (((event.clientX - rect.left) / rect.width) * PLANE_WIDTH - PLANE_CX) / PLANE_UNIT;
        const y = (PLANE_CY - ((event.clientY - rect.top) / rect.height) * PLANE_HEIGHT) / PLANE_UNIT;
        const radius = clamp(Math.hypot(x, y), MIN_RADIUS, MAX_RADIUS);
        const angle = (Math.atan2(y, x) * 180) / Math.PI;
        setVar(which === "z" ? "lengthsZRadius" : "lengthsWRadius", Math.round(radius * 10) / 10);
        setVar(which === "z" ? "lengthsZAngle" : "lengthsWAngle", Math.round((angle + 360) % 360));
    };

    const startDrag = (which: "z" | "w") => (event: React.PointerEvent) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        draggingRef.current = which;
        setDragging(which);
    };
    const endDrag = () => {
        draggingRef.current = null;
        setDragging(null);
    };

    const ticks = [-4, -3, -2, -1, 1, 2, 3, 4];

    const ray = (
        id: string,
        x: number,
        y: number,
        radius: number,
        color: string,
        label: string,
    ) => (
        <g opacity={opacity(id)} style={EASE_150}>
            {/* the ring this number never leaves — the ruler's tag, drawn round */}
            <circle
                cx={PLANE_CX}
                cy={PLANE_CY}
                r={radius * PLANE_UNIT}
                fill="none"
                stroke={color}
                strokeWidth={isActive(id) ? 2 : 1.5}
                strokeDasharray="3 5"
                opacity={isActive(id) ? 0.85 : 0.3}
            />
            {isActive(id) && (
                <line
                    x1={PLANE_CX}
                    y1={PLANE_CY}
                    x2={planeX(x)}
                    y2={planeY(y)}
                    stroke={color}
                    strokeWidth="9"
                    opacity={0.28}
                    strokeLinecap="round"
                />
            )}
            <line
                x1={PLANE_CX}
                y1={PLANE_CY}
                x2={planeX(x)}
                y2={planeY(y)}
                stroke={color}
                strokeWidth={isActive(id) ? 5 : 3}
                strokeLinecap="round"
                style={EASE_150}
            />
            <text
                x={clamp(planeX(x), 46, 300)}
                y={clamp(planeY(y) - 18, 38, 286)}
                fill={color}
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
            >
                {label}
            </text>
        </g>
    );

    return (
        <svg
            ref={svgRef}
            viewBox={`0 0 ${PLANE_WIDTH} ${PLANE_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label="Complex plane with two draggable numbers and their product"
        >
            <defs>
                <filter id="lengths-handle-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.25" />
                </filter>
            </defs>

            {/* Quiet grid and axes. */}
            <g opacity={opacity("axes")} style={EASE_150}>
                {ticks.concat([0]).map((n) => (
                    <g key={`grid-${n}`}>
                        <line x1={planeX(n)} y1={planeY(-PLANE_REACH)} x2={planeX(n)} y2={planeY(PLANE_REACH)} stroke={GRID} strokeWidth="1.5" />
                        <line x1={planeX(-PLANE_REACH)} y1={planeY(n)} x2={planeX(PLANE_REACH)} y2={planeY(n)} stroke={GRID} strokeWidth="1.5" />
                    </g>
                ))}
                <line x1={planeX(-PLANE_REACH)} y1={PLANE_CY} x2={planeX(PLANE_REACH)} y2={PLANE_CY} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                <line x1={PLANE_CX} y1={planeY(-PLANE_REACH)} x2={PLANE_CX} y2={planeY(PLANE_REACH)} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                <text x={planeX(PLANE_REACH)} y={PLANE_CY + 18} fill={INK_STRUCTURE} fontSize="11" textAnchor="end">
                    real
                </text>
            </g>

            {ray("product", px, py, productRadius, OUTPUT, "z w")}
            {ray("z", zx, zy, zRadius, Z_INPUT, "z")}
            {ray("w", wx, wy, wRadius, W_INPUT, "w")}

            {/* The product point — derived, so deliberately not grabbable. */}
            <g opacity={opacity("product")} style={EASE_150}>
                <circle
                    cx={planeX(px)}
                    cy={planeY(py)}
                    r={isActive("product") ? 9 : 7}
                    fill={OUTPUT}
                    {...hoverProps("product")}
                />
            </g>

            {/* The two draggable numbers. */}
            {([
                ["z", zx, zy, Z_INPUT] as const,
                ["w", wx, wy, W_INPUT] as const,
            ]).map(([id, x, y, tone]) => (
                <g key={`handle-${id}`} opacity={opacity(id)} style={EASE_150}>
                    <circle cx={planeX(x)} cy={planeY(y)} r={dragging === id ? 11 : 9.5} fill={tone} filter="url(#lengths-handle-shadow)" />
                    <circle
                        cx={planeX(x)}
                        cy={planeY(y)}
                        r="22"
                        fill="transparent"
                        style={{ cursor: dragging === id ? "grabbing" : "grab", touchAction: "none" }}
                        onPointerDown={startDrag(id)}
                        onPointerMove={handleMove}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        {...hoverProps(id)}
                    />
                </g>
            ))}
        </svg>
    );
}

// ── VIEW B: the ruler (the same three distances, laid out straight) ──────────

const RULER_WIDTH = 220;
const RULER_HEIGHT = 300;
const RULER_X = 96;
const RULER_TOP = 46; // value MAX_PRODUCT + a little headroom
const RULER_BOTTOM = 272; // value 0
const RULER_MAX = 4.2;
const RULER_SCALE = (RULER_BOTTOM - RULER_TOP) / RULER_MAX;

const rulerY = (value: number) => RULER_BOTTOM - value * RULER_SCALE;

/** Labels never overlap: nudge tags apart while their connectors stay true. */
const spreadLabels = (entries: { id: string; y: number }[]) => {
    const sorted = [...entries].sort((a, b) => a.y - b.y);
    const spaced: Record<string, number> = {};
    let previous = -Infinity;
    for (const entry of sorted) {
        const y = Math.max(entry.y, previous + 18);
        spaced[entry.id] = y;
        previous = y;
    }
    const overflow = (spaced[sorted[sorted.length - 1].id] ?? 0) - RULER_BOTTOM;
    if (overflow > 0) {
        for (const entry of sorted) spaced[entry.id] -= overflow;
    }
    return spaced;
};

function RulerDrawing() {
    const setVar = useSetVar();
    const zRadius = useVar<number>("lengthsZRadius", 1.6);
    const wRadius = useVar<number>("lengthsWRadius", 1.5);
    const { opacity, isActive, hoverProps } = useLengthsHighlight();

    const [dragging, setDragging] = useState<"z" | "w" | null>(null);
    const draggingRef = useRef<"z" | "w" | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const productRadius = zRadius * wRadius;

    const handleMove = (event: React.PointerEvent) => {
        const which = draggingRef.current;
        const svg = svgRef.current;
        if (!which || !svg) return;
        const rect = svg.getBoundingClientRect();
        const y = ((event.clientY - rect.top) / rect.height) * RULER_HEIGHT;
        const value = clamp((RULER_BOTTOM - y) / RULER_SCALE, MIN_RADIUS, MAX_RADIUS);
        setVar(which === "z" ? "lengthsZRadius" : "lengthsWRadius", Math.round(value * 10) / 10);
    };

    const startDrag = (which: "z" | "w") => (event: React.PointerEvent) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        draggingRef.current = which;
        setDragging(which);
    };
    const endDrag = () => {
        draggingRef.current = null;
        setDragging(null);
    };

    const labelY = spreadLabels([
        { id: "z", y: rulerY(zRadius) },
        { id: "w", y: rulerY(wRadius) },
        { id: "product", y: rulerY(productRadius) },
    ]);

    const tag = (
        id: string,
        value: number,
        color: string,
        text: string,
        draggable: boolean,
    ) => {
        const trueY = rulerY(value);
        const textY = labelY[id];
        return (
            <g key={`tag-${id}`} opacity={opacity(id)} style={EASE_150}>
                <line
                    x1={RULER_X - 7}
                    y1={trueY}
                    x2={RULER_X + 7}
                    y2={trueY}
                    stroke={color}
                    strokeWidth={isActive(id) ? 5 : 3.5}
                    strokeLinecap="round"
                    style={EASE_150}
                />
                <line x1={RULER_X + 7} y1={trueY} x2={100} y2={textY - 4} stroke={color} strokeWidth="1.5" opacity={0.5} />
                <text x={104} y={textY} fill={color} fontSize="12" fontWeight={id === "product" ? 700 : 600} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {text}
                </text>
                {draggable && (
                    <>
                        <circle cx={RULER_X} cy={trueY} r={dragging === id ? 9 : 7.5} fill={color} filter="url(#lengths-ruler-shadow)" />
                        <rect
                            x={RULER_X - 22}
                            y={trueY - 16}
                            width="118"
                            height="32"
                            fill="transparent"
                            style={{ cursor: dragging === id ? "grabbing" : "grab", touchAction: "none" }}
                            onPointerDown={startDrag(id as "z" | "w")}
                            onPointerMove={handleMove}
                            onPointerUp={endDrag}
                            onPointerCancel={endDrag}
                            {...hoverProps(id)}
                        />
                    </>
                )}
                {!draggable && (
                    <circle cx={RULER_X} cy={trueY} r="6" fill={color} {...hoverProps(id)} style={{ touchAction: "none" }} />
                )}
            </g>
        );
    };

    return (
        <svg
            ref={svgRef}
            viewBox={`0 0 ${RULER_WIDTH} ${RULER_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label="A ruler showing how far each number and their product sit from the origin"
        >
            <defs>
                <filter id="lengths-ruler-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.25" />
                </filter>
            </defs>

            <text x="24" y="30" fill={INK_STRUCTURE} fontSize="11">
                distance from origin
            </text>

            {/* The scale itself. */}
            <g opacity={opacity("axes")} style={EASE_150}>
            <line x1={RULER_X} y1={RULER_TOP} x2={RULER_X} y2={RULER_BOTTOM} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
            {[0, 1, 2, 3, 4].map((n) => (
                <g key={`rule-${n}`}>
                    <line x1={RULER_X - 6} y1={rulerY(n)} x2={RULER_X} y2={rulerY(n)} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                    <text x={RULER_X - 12} y={rulerY(n) + 4} fill={INK} fontSize="11" textAnchor="end" style={{ fontVariantNumeric: "tabular-nums" }}>
                        {n}
                    </text>
                </g>
            ))}
            {/* The 1 mark, where multiplying stops shrinking and starts growing. */}
            <line x1={RULER_X} y1={rulerY(1)} x2={196} y2={rulerY(1)} stroke={INK_QUIET} strokeWidth="1.5" strokeDasharray="3 5" />
            </g>

            {tag("product", productRadius, OUTPUT, `zw  ${fmtDistance(productRadius)}`, false)}
            {tag("z", zRadius, Z_INPUT, `z  ${fmtDistance(zRadius)}`, true)}
            {tag("w", wRadius, W_INPUT, `w  ${fmtDistance(wRadius)}`, true)}
        </svg>
    );
}

// ── Figure shells ────────────────────────────────────────────────────────────

const resetLengths = (setVar: (name: string, value: number | string) => void) => () => {
    setVar("lengthsZRadius", 1.6);
    setVar("lengthsZAngle", 25);
    setVar("lengthsWRadius", 1.5);
    setVar("lengthsWAngle", 55);
    setVar("lengthsHighlight", "");
};

function LengthsPlaneFigure() {
    const setVar = useSetVar();
    return (
        <Figure
            id="lengths-plane"
            onReset={resetLengths(setVar)}
            caption="Drag the teal number z or the sky number w in towards the origin or out towards the edge. The indigo point is their product."
        >
            <PlaneDrawing />
            <InteractionHintSequence
                hintKey="lengths-plane-drag"
                steps={[
                    {
                        gesture: "drag",
                        label: "Drag the teal z or the sky w in or out",
                        position: { x: "58%", y: "43%" },
                        dragPath: { type: "line", startOffset: { x: -18, y: 12 }, endOffset: { x: 18, y: -12 } },
                    },
                ]}
            />
        </Figure>
    );
}

function LengthsRulerFigure() {
    const setVar = useSetVar();
    return (
        <Figure
            id="lengths-ruler"
            onReset={resetLengths(setVar)}
            caption="The same three distances, laid out straight. Drag the teal or sky tag up or down and the plane follows."
        >
            <RulerDrawing />
            <InteractionHintSequence
                hintKey="lengths-ruler-drag"
                steps={[
                    {
                        gesture: "drag-vertical",
                        label: "Drag the teal or sky tag up the ruler",
                        position: { x: "44%", y: "62%" },
                        dragPath: { type: "line", startOffset: { x: 0, y: 16 }, endOffset: { x: 0, y: -16 } },
                    },
                ]}
            />
        </Figure>
    );
}


// ── The same rule, written as a live formula ─────────────────────────────────

const LENGTHS_FORMULA_VARS: Record<string, FormulaVarConfig> = (() => {
    const vars: Record<string, FormulaVarConfig> = scrubVarsFromDefinitions(["lengthsZRadius", "lengthsWRadius"]);
    for (const name of ["lengthsZRadius", "lengthsWRadius"]) {
        vars[name] = { ...vars[name], formatValue: fmtDistance };
    }
    return vars;
})();

function LengthsFormula() {
    const zRadius = useVar<number>("lengthsZRadius", 1.6);
    const wRadius = useVar<number>("lengthsWRadius", 1.5);
    return (
        <FormulaBlock
            latex={`\\bigl|\\clr{z}{z}\\,\\clr{w}{w}\\bigr| = \\scrub{lengthsZRadius} \\times \\scrub{lengthsWRadius} = \\highlight{product}{${fmtDistance(zRadius * wRadius)}}`}
            colorMap={{ z: Z_INPUT, w: W_INPUT }}
            variables={LENGTHS_FORMULA_VARS}
            linkedHighlights={{
                product: { varName: "lengthsHighlight", color: OUTPUT, bgColor: PRODUCT_TINT },
            }}
        />
    );
}

export const lengthsMultiplyBlocks: ReactElement[] = [
    <StackLayout key="layout-lengths-heading" maxWidth="xl">
        <Block id="lengths-heading" padding="md">
            <EditableH2 id="h2-lengths-heading" blockId="lengths-heading">
                Lengths Multiply
            </EditableH2>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-lengths-setup" maxWidth="xl">
        <Block id="lengths-setup" padding="sm">
            <EditableParagraph id="para-lengths-setup" blockId="lengths-setup">
                A complex number carries two pieces of information, its{" "}
                <InlineTooltip
                    id="tooltip-lengths-modulus"
                    tooltip="Its modulus: how far the point sits from the origin, written with bars as |z|."
                >
                    distance from the origin
                </InlineTooltip>{" "}
                and its direction. Distance is the half that behaves most simply. With{" "}
                <InlineLinkedHighlight
                    varName="lengthsHighlight"
                    highlightId="z"
                    id="linked-lengths-z"
                    color={Z_INPUT}
                    bgColor={Z_TINT}
                >
                    z
                </InlineLinkedHighlight>{" "}
                sitting{" "}
                <InlineScrubbleNumber
                    varName="lengthsZRadius"
                    {...numberPropsFromDefinition(getVariableInfo('lengthsZRadius'))}
                    formatValue={fmtDistance}
                />{" "}
                units out and{" "}
                <InlineLinkedHighlight
                    varName="lengthsHighlight"
                    highlightId="w"
                    id="linked-lengths-w"
                    color={W_INPUT}
                    bgColor={W_TINT}
                >
                    w
                </InlineLinkedHighlight>{" "}
                sitting{" "}
                <InlineScrubbleNumber
                    varName="lengthsWRadius"
                    {...numberPropsFromDefinition(getVariableInfo('lengthsWRadius'))}
                    formatValue={fmtDistance}
                />
                , drag either one around the plane and watch the tag for{" "}
                <InlineLinkedHighlight
                    varName="lengthsHighlight"
                    highlightId="product"
                    id="linked-lengths-product"
                    {...linkedHighlightPropsFromDefinition(getVariableInfo('lengthsHighlight'))}
                >
                    their product
                </InlineLinkedHighlight>{" "}
                climb the ruler beside it.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <SplitLayout key="layout-lengths-visual" ratio="3:2" gap="lg" align="start">
        <Block id="lengths-visual" padding="sm" hasVisualization>
            <LengthsPlaneFigure />
        </Block>
        <Block id="lengths-ruler-view" padding="sm" hasVisualization>
            <LengthsRulerFigure />
        </Block>
    </SplitLayout>,

    <StackLayout key="layout-lengths-formula" maxWidth="xl">
        <Block id="lengths-formula" padding="lg">
            <LengthsFormula />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-lengths-insight" maxWidth="xl">
        <Block id="lengths-insight" padding="sm">
            <EditableParagraph id="para-lengths-insight" blockId="lengths-insight">
                The distance of a product is the two distances multiplied, never an average, so it
                has no reason to land between them. Pull one number inside the dashed line at 1 and
                the product tag drops below both of them. Park{" "}
                <InlineSpotColor varName="lengthsWRadius" {...spotColorPropsFromDefinition(getVariableInfo('lengthsWRadius'))}>
                    w
                </InlineSpotColor>{" "}
                <InlineTrigger varName="lengthsWRadius" value={1} id="trigger-lengths-unit">
                    exactly one unit out
                </InlineTrigger>{" "}
                and the product tag settles exactly onto the one for{" "}
                <InlineSpotColor varName="lengthsZRadius" {...spotColorPropsFromDefinition(getVariableInfo('lengthsZRadius'))}>
                    z
                </InlineSpotColor>, because multiplying a distance by one changes nothing.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-lengths-question-shrink" maxWidth="xl">
        <Block id="lengths-question-shrink" padding="md">
            <EditableParagraph id="para-lengths-question-shrink" blockId="lengths-question-shrink">
                One number sits 3 units from the origin and another sits 0.5 units out. Their product
                sits, in units from the origin, at{" "}
                <InlineFeedback
                    varName="answer_lengths_shrink"
                    correctValue={["1.5", "1,5", "3/2"]}
                    position="terminal"
                    successMessage="— yes, and notice it ends up closer in than the number it started from, because 0.5 shrinks whatever it multiplies"
                    failureMessage="— not that one."
                    hint="Multiply the two distances rather than combining them any other way"
                    reviewBlockId="lengths-ruler-view"
                    reviewLabel="Back to the ruler"
                    visualizationHint={{
                        blockId: "lengths-visual",
                        hintKey: "lengths-feedback-shrink",
                        label: "Discover it yourself",
                        resetVars: {
                            lengthsZRadius: 1.6,
                            lengthsZAngle: 25,
                            lengthsWRadius: 1.5,
                            lengthsWAngle: 55,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Drag the number z out to the far edge, 2.00 units from the origin",
                                position: { x: "58%", y: "43%" },
                                completionVar: "lengthsZRadius",
                                completionValue: 2,
                                completionTolerance: 0.15,
                            },
                            {
                                gesture: "drag",
                                label: "Now pull w in to 0.50 and watch the product tag drop below both",
                                position: { x: "52%", y: "40%" },
                                completionVar: "lengthsWRadius",
                                completionValue: 0.5,
                                completionTolerance: 0.15,
                            },
                        ],
                    }}
                >
                    <InlineClozeInput
                        varName="answer_lengths_shrink"
                        correctAnswer={["1.5", "1,5", "3/2"]}
                        {...clozePropsFromDefinition(getVariableInfo('answer_lengths_shrink'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-lengths-question-grow" maxWidth="xl">
        <Block id="lengths-question-grow" padding="md">
            <EditableParagraph id="para-lengths-question-grow" blockId="lengths-question-grow">
                Two numbers each sit 3 units from the origin. Their product sits{" "}
                <InlineFeedback
                    varName="answer_lengths_grow"
                    correctValue="further out, at 9 units"
                    position="terminal"
                    successMessage="— exactly, three times three, so the product leaves both of them far behind"
                    failureMessage="— have another go."
                    hint="The two distances are multiplied together, not added and not averaged"
                    reviewBlockId="lengths-ruler-view"
                    reviewLabel="Back to the ruler"
                    visualizationHint={{
                        blockId: "lengths-visual",
                        hintKey: "lengths-feedback-grow",
                        label: "Try it on the plane",
                        resetVars: {
                            lengthsZRadius: 1.6,
                            lengthsZAngle: 25,
                            lengthsWRadius: 1.5,
                            lengthsWAngle: 55,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Drag z out to 2.00 units from the origin",
                                position: { x: "58%", y: "43%" },
                                completionVar: "lengthsZRadius",
                                completionValue: 2,
                                completionTolerance: 0.15,
                            },
                            {
                                gesture: "drag",
                                label: "Now take w out to 2.00 as well and read the product tag",
                                position: { x: "52%", y: "36%" },
                                completionVar: "lengthsWRadius",
                                completionValue: 2,
                                completionTolerance: 0.15,
                            },
                        ],
                    }}
                >
                    <InlineClozeChoice
                        varName="answer_lengths_grow"
                        correctAnswer="further out, at 9 units"
                        options={[
                            "between them, at 3 units",
                            "closer in, at 1.5 units",
                            "further out, at 6 units",
                            "further out, at 9 units",
                        ]}
                        {...choicePropsFromDefinition(getVariableInfo('answer_lengths_grow'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
