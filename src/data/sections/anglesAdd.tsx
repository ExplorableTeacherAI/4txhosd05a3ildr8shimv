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
    InteractionHintSequence,
} from "@/components/atoms";
import { Figure } from "@/components/molecules";
import { useVar, useSetVar } from "@/stores";
import { clamp } from "@/lib/motion";
import { NumberValue } from "./complexNumberText";
import {
    choicePropsFromDefinition,
    clozePropsFromDefinition,
    getVariableInfo,
    linkedHighlightPropsFromDefinition,
    numberPropsFromDefinition,
} from "../variables";

// ── Palette: ink, teal for the two numbers, indigo for their product ─────────

const INK = "#334155";
const INK_STRUCTURE = "#64748B";
const INK_QUIET = "#CBD5E1";
const INPUT = "#62D0AD";
const OUTPUT = "#8E90F5";

// ── View constants ───────────────────────────────────────────────────────────

const VIEW_WIDTH = 460;
const VIEW_HEIGHT = 340;
const CX = 168;
const CY = 172;
const RADIUS = 118; // all three numbers sit one unit out, so angle is the whole story
const WEDGE_Z = 50;
const WEDGE_W = 72;
const WEDGE_PRODUCT = 94;
const RAIL_LEFT = 330;
const RAIL_RIGHT = 436;

const EASE_150 = { transition: "opacity 150ms ease, stroke-width 150ms ease" } as const;

const fmtAngle = (degrees: number) => `${Math.round(degrees)}°`;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const pointAt = (radius: number, degrees: number): [number, number] => [
    CX + radius * Math.cos(toRadians(degrees)),
    CY - radius * Math.sin(toRadians(degrees)),
];

/** A wedge swept counter clockwise from `from` to `to` (screen y is flipped,
 *  so visual counter clockwise is sweep-flag 0). */
const wedgePath = (radius: number, from: number, to: number) => {
    const span = ((to - from) % 360 + 360) % 360;
    if (span < 0.5) return "";
    const [x1, y1] = pointAt(radius, from);
    const [x2, y2] = pointAt(radius, from + span);
    return `M ${CX} ${CY} L ${x1} ${y1} A ${radius} ${radius} 0 ${span > 180 ? 1 : 0} 0 ${x2} ${y2} Z`;
};

const useAnglesHighlight = () => {
    const highlight = useVar<string>("anglesHighlight", "");
    const setVar = useSetVar();
    return {
        opacity: (id: string) => (highlight && highlight !== id ? 0.35 : 1),
        isActive: (id: string) => highlight === id,
        hoverProps: (id: string) => ({
            onPointerEnter: () => setVar("anglesHighlight", id),
            onPointerLeave: () => setVar("anglesHighlight", ""),
        }),
    };
};

// ── Reactive prose helper: the product's direction, live ─────────────────────

function ProductDirection() {
    const z = useVar<number>("anglesZ", 35);
    const w = useVar<number>("anglesW", 48);
    return <NumberValue>{fmtAngle((z + w) % 360)}</NumberValue>;
}

// ── The bespoke drawing ──────────────────────────────────────────────────────

function AnglesDrawing() {
    const setVar = useSetVar();
    const zAngle = useVar<number>("anglesZ", 35);
    const wAngle = useVar<number>("anglesW", 48);
    const { opacity, isActive, hoverProps } = useAnglesHighlight();

    const [dragging, setDragging] = useState<"z" | "w" | null>(null);
    const draggingRef = useRef<"z" | "w" | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const rawSum = zAngle + wAngle;
    const productAngle = rawSum % 360;
    const wrapped = rawSum >= 360;

    const [zx, zy] = pointAt(RADIUS, zAngle);
    const [wx, wy] = pointAt(RADIUS, wAngle);
    const [px, py] = pointAt(RADIUS, productAngle);

    const handleMove = (event: React.PointerEvent) => {
        const which = draggingRef.current;
        const svg = svgRef.current;
        if (!which || !svg) return;
        const rect = svg.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH - CX;
        const y = CY - ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
        const degrees = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
        setVar(which === "z" ? "anglesZ" : "anglesW", degrees);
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

    const arrow = (id: string, x: number, y: number, degrees: number, color: string, label: string) => (
        <g opacity={opacity(id)} style={EASE_150} {...hoverProps(id)}>
            {isActive(id) && (
                <line x1={CX} y1={CY} x2={x} y2={y} stroke={color} strokeWidth="10" opacity={0.28} strokeLinecap="round" />
            )}
            <line
                x1={CX}
                y1={CY}
                x2={x}
                y2={y}
                stroke={color}
                strokeWidth={isActive(id) ? 5 : 3.2}
                strokeLinecap="round"
                style={EASE_150}
            />
            <g transform={`translate(${x} ${y}) rotate(${-degrees})`}>
                <polygon points="0,-5 11,0 0,5" fill={color} />
            </g>
            <text
                x={clamp(x + 20 * Math.cos(toRadians(degrees)), 40, 300)}
                y={clamp(y - 20 * Math.sin(toRadians(degrees)) + 4, 40, 300)}
                fill={color}
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
            >
                {label}
            </text>
        </g>
    );

    const wedgeLabel = (id: string, radius: number, from: number, span: number, color: string) => {
        if (span < 12) return null;
        const [lx, ly] = pointAt(radius * 0.72, from + span / 2);
        return (
            <text
                x={lx}
                y={ly + 4}
                fill={color}
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
                opacity={opacity(id)}
                style={{ fontVariantNumeric: "tabular-nums", ...EASE_150 }}
            >
                {fmtAngle(span)}
            </text>
        );
    };

    return (
        <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label="Two arrows from the origin with their angles shaded, and the product arrow at the summed angle"
        >
            <defs>
                <filter id="angles-handle-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.25" />
                </filter>
            </defs>

            {/* Quiet structure: the unit circle and the axis angles are measured from. */}
            <g opacity={opacity("axes")} style={EASE_150}>
                <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke={INK_QUIET} strokeWidth="1.5" strokeDasharray="4 6" />
                <line x1={CX - RADIUS - 12} y1={CY} x2={CX + RADIUS + 12} y2={CY} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                <line x1={CX} y1={CY - RADIUS - 12} x2={CX} y2={CY + RADIUS + 12} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                <text x={CX + RADIUS + 12} y={CY + 18} fill={INK_STRUCTURE} fontSize="11" textAnchor="end">
                    0°
                </text>
            </g>

            {/* The wedges: z from the axis, w stacked straight on top of it, and
                the product spanning both. */}
            <g opacity={opacity("product")} style={EASE_150} {...hoverProps("product")}>
                <path d={wedgePath(WEDGE_PRODUCT, 0, productAngle)} fill={OUTPUT} fillOpacity={isActive("product") ? 0.32 : 0.14} style={EASE_150} />
            </g>
            <g opacity={opacity("z")} style={EASE_150} {...hoverProps("z")}>
                <path d={wedgePath(WEDGE_Z, 0, zAngle)} fill={INPUT} fillOpacity={isActive("z") ? 0.38 : 0.18} style={EASE_150} />
            </g>
            <g opacity={opacity("w")} style={EASE_150} {...hoverProps("w")}>
                <path d={wedgePath(WEDGE_W, zAngle, zAngle + wAngle)} fill={INPUT} fillOpacity={isActive("w") ? 0.38 : 0.18} style={EASE_150} />
            </g>

            {wedgeLabel("z", WEDGE_Z, 0, zAngle, INPUT)}
            {wedgeLabel("w", WEDGE_W, zAngle, wAngle, INPUT)}
            {wedgeLabel("product", WEDGE_PRODUCT, 0, productAngle, OUTPUT)}

            {arrow("product", px, py, productAngle, OUTPUT, "z w")}
            {arrow("z", zx, zy, zAngle, INPUT, "z")}
            {arrow("w", wx, wy, wAngle, INPUT, "w")}

            {/* Draggable tips — the only grabbable things on the drawing. */}
            {([
                ["z", zx, zy] as const,
                ["w", wx, wy] as const,
            ]).map(([id, x, y]) => (
                <g key={`tip-${id}`} opacity={opacity(id)} style={EASE_150}>
                    <circle cx={x} cy={y} r={dragging === id ? 11 : 9.5} fill={INPUT} filter="url(#angles-handle-shadow)" />
                    <circle
                        cx={x}
                        cy={y}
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

            {/* Readout rail — the sum, written out as a sum. */}
            <g fontSize="12" style={{ fontVariantNumeric: "tabular-nums" }}>
                <g opacity={opacity("z")} style={EASE_150}>
                    <text x={RAIL_LEFT} y={112} fill={INPUT} fontWeight="600">z</text>
                    <text x={RAIL_RIGHT} y={112} fill={INPUT} fontWeight="600" textAnchor="end">{fmtAngle(zAngle)}</text>
                </g>
                <g opacity={opacity("w")} style={EASE_150}>
                    <text x={RAIL_LEFT} y={136} fill={INPUT} fontWeight="600">+ w</text>
                    <text x={RAIL_RIGHT} y={136} fill={INPUT} fontWeight="600" textAnchor="end">{fmtAngle(wAngle)}</text>
                </g>
                <line x1={RAIL_LEFT} y1={148} x2={RAIL_RIGHT} y2={148} stroke={INK_QUIET} strokeWidth="1.5" opacity={opacity("axes")} />
                <g opacity={opacity("product")} style={EASE_150}>
                    <text x={RAIL_LEFT} y={170} fill={OUTPUT} fontWeight="700">z w</text>
                    <text x={RAIL_RIGHT} y={170} fill={OUTPUT} fontWeight="700" textAnchor="end">{fmtAngle(rawSum)}</text>
                    {wrapped && (
                        <>
                            <text x={RAIL_LEFT} y={192} fill={INK} fontSize="11">same as</text>
                            <text x={RAIL_RIGHT} y={192} fill={OUTPUT} fontWeight="600" textAnchor="end">{fmtAngle(productAngle)}</text>
                        </>
                    )}
                </g>
            </g>
        </svg>
    );
}

function AnglesFigure() {
    const setVar = useSetVar();
    return (
        <Figure
            id="angles-add"
            onReset={() => {
                setVar("anglesZ", 35);
                setVar("anglesW", 48);
                setVar("anglesHighlight", "");
            }}
            caption="All three numbers sit one unit out, so only direction can change. Swing either teal arrow and watch its shaded wedge stack into the indigo one."
        >
            <AnglesDrawing />
            <InteractionHintSequence
                hintKey="angles-swing-arrow"
                steps={[
                    {
                        gesture: "drag-circular",
                        label: "Swing a teal arrow around the origin",
                        position: { x: "58%", y: "31%" },
                        dragPath: { type: "arc", startAngle: -35, endAngle: -95, radius: 34 },
                    },
                ]}
            />
        </Figure>
    );
}

export const anglesAddBlocks: ReactElement[] = [
    <StackLayout key="layout-angles-heading" maxWidth="xl">
        <Block id="angles-heading" padding="md">
            <EditableH2 id="h2-angles-heading" blockId="angles-heading">
                Angles Add
            </EditableH2>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-angles-setup" maxWidth="xl">
        <Block id="angles-setup" padding="sm">
            <EditableParagraph id="para-angles-setup" blockId="angles-setup">
                Direction is the other half of the story, and it behaves just as simply. With z
                pointing at{" "}
                <InlineScrubbleNumber
                    varName="anglesZ"
                    {...numberPropsFromDefinition(getVariableInfo('anglesZ'))}
                    formatValue={fmtAngle}
                />{" "}
                and w at{" "}
                <InlineScrubbleNumber
                    varName="anglesW"
                    {...numberPropsFromDefinition(getVariableInfo('anglesW'))}
                    formatValue={fmtAngle}
                />
                ,{" "}
                <InlineLinkedHighlight
                    varName="anglesHighlight"
                    highlightId="product"
                    {...linkedHighlightPropsFromDefinition(getVariableInfo('anglesHighlight'))}
                >
                    their product
                </InlineLinkedHighlight>{" "}
                swings round to <ProductDirection />, nowhere near the 1680° that multiplying the
                angles would give. Swing either teal arrow and watch the two shaded wedges stack.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-angles-visual" maxWidth="xl">
        <Block id="angles-visual" padding="sm" hasVisualization>
            <AnglesFigure />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-angles-insight" maxWidth="xl">
        <Block id="angles-insight" padding="sm">
            <EditableParagraph id="para-angles-insight" blockId="angles-insight">
                Angles add, they never multiply, and the total wraps around once it passes a full
                turn. Push the two arrows round until the sum climbs past 360° and the product
                reappears from the other side, one whole turn behind. This is also the quarter turn
                from earlier: i points at 90°, so multiplying by it adds 90° and touches nothing
                else.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-angles-question-sum" maxWidth="xl">
        <Block id="angles-question-sum" padding="md">
            <EditableParagraph id="para-angles-question-sum" blockId="angles-question-sum">
                A number pointing at 20° is multiplied by one pointing at 30°. In degrees, the
                product points at{" "}
                <InlineFeedback
                    varName="answer_angles_sum"
                    correctValue={["50", "50°", "50 degrees"]}
                    position="terminal"
                    successMessage="— exactly, the second wedge simply carries on from where the first one ended"
                    failureMessage="— not that one."
                    hint="Stack the second angle on top of the first rather than combining them any other way"
                    reviewBlockId="angles-visual"
                    reviewLabel="Back to the wedges"
                    visualizationHint={{
                        blockId: "angles-visual",
                        hintKey: "angles-feedback-sum",
                        label: "Discover it yourself",
                        resetVars: { anglesZ: 35, anglesW: 48 },
                        steps: [
                            {
                                gesture: "drag-circular",
                                label: "Swing the arrow z down until it points at 20°",
                                position: { x: "58%", y: "36%" },
                                dragPath: { type: "arc", startAngle: -35, endAngle: -20, radius: 34 },
                                completionVar: "anglesZ",
                                completionValue: 20,
                                completionTolerance: 4,
                            },
                            {
                                gesture: "drag-circular",
                                label: "Now bring w to 30° and read the sum in the panel",
                                position: { x: "56%", y: "30%" },
                                dragPath: { type: "arc", startAngle: -48, endAngle: -30, radius: 34 },
                                completionVar: "anglesW",
                                completionValue: 30,
                                completionTolerance: 4,
                            },
                        ],
                    }}
                >
                    <InlineClozeInput
                        varName="answer_angles_sum"
                        correctAnswer={["50", "50°", "50 degrees"]}
                        {...clozePropsFromDefinition(getVariableInfo('answer_angles_sum'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-angles-question-wrap" maxWidth="xl">
        <Block id="angles-question-wrap" padding="md">
            <EditableParagraph id="para-angles-question-wrap" blockId="angles-question-wrap">
                Here is a trickier one. Two numbers both point at 200°, so their product points at{" "}
                <InlineFeedback
                    varName="answer_angles_wrap"
                    correctValue="40°"
                    position="terminal"
                    successMessage="— right, 400° is a full turn plus 40°, and a full turn leaves you facing exactly where you started"
                    failureMessage="— close, but think about what a full turn does."
                    hint="Add the two angles first, then take off a whole turn of 360°"
                    reviewBlockId="angles-visual"
                    reviewLabel="Back to the wedges"
                    visualizationHint={{
                        blockId: "angles-visual",
                        hintKey: "angles-feedback-wrap",
                        label: "Try it on the circle",
                        resetVars: { anglesZ: 35, anglesW: 48 },
                        steps: [
                            {
                                gesture: "drag-circular",
                                label: "Swing z round past the left side until it points at 200°",
                                position: { x: "36%", y: "56%" },
                                dragPath: { type: "arc", startAngle: -35, endAngle: -200, radius: 34 },
                                completionVar: "anglesZ",
                                completionValue: 200,
                                completionTolerance: 6,
                            },
                            {
                                gesture: "drag-circular",
                                label: "Take w round to 200° as well and watch the product come back round",
                                position: { x: "36%", y: "60%" },
                                dragPath: { type: "arc", startAngle: -48, endAngle: -200, radius: 34 },
                                completionVar: "anglesW",
                                completionValue: 200,
                                completionTolerance: 6,
                            },
                        ],
                    }}
                >
                    <InlineClozeChoice
                        varName="answer_angles_wrap"
                        correctAnswer="40°"
                        options={["400°", "40°", "100°", "0°"]}
                        {...choicePropsFromDefinition(getVariableInfo('answer_angles_wrap'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
