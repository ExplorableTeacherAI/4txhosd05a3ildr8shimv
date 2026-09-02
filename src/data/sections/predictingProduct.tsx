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
    InteractionHintSequence,
} from "@/components/atoms";
import { Figure, FormulaBlock } from "@/components/molecules";
import { useVar, useSetVar } from "@/stores";
import { clamp, useSpring } from "@/lib/motion";
import { ComplexValue, ImaginaryUnit } from "./complexNumberText";
import {
    choicePropsFromDefinition,
    clozePropsFromDefinition,
    getVariableInfo,
    linkedHighlightPropsFromDefinition,
    numberPropsFromDefinition,
} from "../variables";
import {
    ANSWER_TINT,
    ANSWER_TONE,
    ATTENTION_TONE,
    CORRECT_TONE,
    GRID,
    GUESS_TONE,
    INK,
    INK_QUIET,
    INK_STRUCTURE,
    PRODUCT_TONE,
    W_TONE,
    Z_TONE,
    Z_TINT,
    W_TINT,
} from "./lessonPalette";

// ── Palette: the lesson's own — teal inputs, indigo output, grey guess ───────

const Z_INPUT = Z_TONE;       // z — teal everywhere it appears
const W_INPUT = W_TONE;       // w — sky, its own identity beside z
const OUTPUT = PRODUCT_TONE;  // z w — indigo, the answer that travels out
const GUESS = GUESS_TONE;
const CORRECT = CORRECT_TONE;
const ATTENTION = ATTENTION_TONE;

// ── View constants ───────────────────────────────────────────────────────────

const VIEW_WIDTH = 460;
const VIEW_HEIGHT = 340;
const CX = 160;
const CY = 170;
const UNIT = 15; // pixels per unit — the product needs room to fly out
const REACH = 8.4;
const RAIL_X = 300;
const FACTOR_LIMIT = 2;
const GUESS_LIMIT = 8;

const EASE_150 = { transition: "opacity 150ms ease, stroke-width 150ms ease" } as const;

// ── One formatter per quantity, shared with the prose ────────────────────────

const fmtDistance = (value: number) => value.toFixed(2);
const fmtAngle = (radians: number) => `${Math.round(((radians * 180) / Math.PI + 360) % 360)}°`;

const fmtComplex = (x: number, y: number): string => {
    if (y === 0) return `${x}`;
    const imaginary = Math.abs(y) === 1 ? "i" : `${Math.abs(y)}i`;
    if (x === 0) return y < 0 ? `-${imaginary}` : imaginary;
    return `${x} ${y < 0 ? "-" : "+"} ${imaginary}`;
};

const screenX = (x: number) => CX + x * UNIT;
const screenY = (y: number) => CY - y * UNIT;

const usePredictHighlight = () => {
    const highlight = useVar<string>("predictHighlight", "");
    const setVar = useSetVar();
    return {
        opacity: (id: string) => (highlight && highlight !== id ? 0.35 : 1),
        isActive: (id: string) => highlight === id,
        hoverProps: (id: string) => ({
            onPointerEnter: () => setVar("predictHighlight", id),
            onPointerLeave: () => setVar("predictHighlight", ""),
        }),
    };
};

// ── Reactive prose helpers ───────────────────────────────────────────────────

function PartByPartResult() {
    const zx = useVar<number>("predictZX", 2);
    const zy = useVar<number>("predictZY", 1);
    const wx = useVar<number>("predictWX", 1);
    const wy = useVar<number>("predictWY", 2);
    return <span style={{ color: GUESS, fontWeight: 600 }}>{fmtComplex(zx * wx, zy * wy)}</span>;
}

function TrueProduct() {
    const zx = useVar<number>("predictZX", 2);
    const zy = useVar<number>("predictZY", 1);
    const wx = useVar<number>("predictWX", 1);
    const wy = useVar<number>("predictWY", 2);
    return <ComplexValue x={zx * wx - zy * wy} y={zx * wy + zy * wx} />;
}

// ── The bespoke drawing ──────────────────────────────────────────────────────

function PredictDrawing() {
    const setVar = useSetVar();
    const zx = useVar<number>("predictZX", 2);
    const zy = useVar<number>("predictZY", 1);
    const wx = useVar<number>("predictWX", 1);
    const wy = useVar<number>("predictWY", 2);
    const guessX = useVar<number>("predictGuessX", 3);
    const guessY = useVar<number>("predictGuessY", 3);
    const revealed = useVar<number>("predictRevealed", 0);
    const { opacity, isActive, hoverProps } = usePredictHighlight();

    const [dragging, setDragging] = useState<"z" | "w" | "guess" | null>(null);
    const draggingRef = useRef<"z" | "w" | "guess" | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    // The model draws the view.
    const productX = zx * wx - zy * wy;
    const productY = zx * wy + zy * wx;
    const zDistance = Math.hypot(zx, zy);
    const wDistance = Math.hypot(wx, wy);
    const productDistance = zDistance * wDistance;
    const zAngle = Math.atan2(zy, zx);
    const wAngle = ((Math.atan2(wy, wx) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

    // Stretch first, then turn — one spring, two halves.
    const travel = useSpring(revealed >= 1 ? 1 : 0, { stiffness: 70, damping: 18 });
    const stretch = clamp(travel / 0.5, 0, 1);
    const turn = clamp((travel - 0.5) / 0.5, 0, 1);
    const liveDistance = zDistance + (productDistance - zDistance) * stretch;
    const liveAngle = zAngle + wAngle * turn;
    const travelling = travel > 0.02;

    const [stretchEndX, stretchEndY] = [
        liveDistance * Math.cos(zAngle),
        liveDistance * Math.sin(zAngle),
    ];
    const liveX = liveDistance * Math.cos(liveAngle);
    const liveY = liveDistance * Math.sin(liveAngle);

    const modelFromEvent = (event: React.PointerEvent, limit: number): [number, number] => {
        const svg = svgRef.current;
        if (!svg) return [0, 0];
        const rect = svg.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
        const py = ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
        return [
            clamp(Math.round((px - CX) / UNIT), -limit, limit),
            clamp(Math.round((CY - py) / UNIT), -limit, limit),
        ];
    };

    const handleMove = (event: React.PointerEvent) => {
        const which = draggingRef.current;
        if (!which) return;
        if (which === "guess") {
            const [x, y] = modelFromEvent(event, GUESS_LIMIT);
            setVar("predictGuessX", x);
            setVar("predictGuessY", y);
            return;
        }
        const [x, y] = modelFromEvent(event, FACTOR_LIMIT);
        if (x === 0 && y === 0) return; // a factor of zero has nothing to say
        setVar(which === "z" ? "predictZX" : "predictWX", x);
        setVar(which === "z" ? "predictZY" : "predictWY", y);
    };

    const startDrag = (which: "z" | "w" | "guess") => (event: React.PointerEvent) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        draggingRef.current = which;
        setDragging(which);
    };
    const endDrag = (which: "z" | "w" | "guess") => () => {
        draggingRef.current = null;
        setDragging(null);
        if (which === "guess") setVar("predictRevealed", 1);
    };

    const guessIsRight = guessX === productX && guessY === productY;
    const turnRadius = productDistance * UNIT;
    const turnPath = `M ${screenX(stretchEndX)} ${screenY(stretchEndY)} A ${turnRadius} ${turnRadius} 0 ${wAngle * turn > Math.PI ? 1 : 0} 0 ${screenX(liveX)} ${screenY(liveY)}`;

    const factor = (id: string, x: number, y: number, label: string, tone: string) => (
        <g key={`factor-${id}`} opacity={opacity(id)} style={EASE_150}>
            {isActive(id) && (
                <line x1={CX} y1={CY} x2={screenX(x)} y2={screenY(y)} stroke={tone} strokeWidth="9" opacity={0.28} strokeLinecap="round" />
            )}
            <line
                x1={CX}
                y1={CY}
                x2={screenX(x)}
                y2={screenY(y)}
                stroke={tone}
                strokeWidth={isActive(id) ? 5 : 3}
                strokeLinecap="round"
                style={EASE_150}
            />
            <circle cx={screenX(x)} cy={screenY(y)} r={dragging === id ? 10 : 8.5} fill={tone} filter="url(#predict-handle-shadow)" />
            <text x={screenX(x) + 16} y={screenY(y) - 12} fill={tone} fontSize="12" fontWeight="600" textAnchor="middle">
                {label}
            </text>
            <circle
                cx={screenX(x)}
                cy={screenY(y)}
                r="20"
                fill="transparent"
                style={{ cursor: dragging === id ? "grabbing" : "grab", touchAction: "none" }}
                onPointerDown={startDrag(id as "z" | "w")}
                onPointerMove={handleMove}
                onPointerUp={endDrag(id as "z" | "w")}
                onPointerCancel={endDrag(id as "z" | "w")}
                {...hoverProps(id)}
            />
        </g>
    );

    return (
        <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            className="block w-full"
            role="img"
            aria-label="Complex plane with two draggable numbers, a marker for guessing their product, and the product itself"
        >
            <defs>
                <filter id="predict-handle-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.25" />
                </filter>
            </defs>

            {/* Quiet structure. */}
            <g opacity={opacity("axes")} style={EASE_150}>
                {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((n) => (
                    <g key={`grid-${n}`}>
                        <line x1={screenX(n)} y1={screenY(-REACH)} x2={screenX(n)} y2={screenY(REACH)} stroke={GRID} strokeWidth="1.5" />
                        <line x1={screenX(-REACH)} y1={screenY(n)} x2={screenX(REACH)} y2={screenY(n)} stroke={GRID} strokeWidth="1.5" />
                    </g>
                ))}
                <line x1={screenX(-REACH)} y1={CY} x2={screenX(REACH)} y2={CY} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                <line x1={CX} y1={screenY(-REACH)} x2={CX} y2={screenY(REACH)} stroke={INK_QUIET} strokeWidth="2" strokeLinecap="round" />
                {[4, 8].map((n) => (
                    <g key={`tick-${n}`} fill={INK_STRUCTURE} fontSize="11">
                        <text x={screenX(n)} y={CY + 16} textAnchor="middle">{n}</text>
                        <text x={CX - 8} y={screenY(n) + 4} textAnchor="end">{`${n}i`}</text>
                    </g>
                ))}
            </g>

            {/* The journey: stretch out along z's own line, then turn by w's angle. */}
            {travelling && (
                <g opacity={opacity("product")} style={EASE_150}>
                    <line
                        x1={screenX(zx)}
                        y1={screenY(zy)}
                        x2={screenX(stretchEndX)}
                        y2={screenY(stretchEndY)}
                        stroke={OUTPUT}
                        strokeWidth="2"
                        strokeDasharray="4 5"
                        strokeLinecap="round"
                        opacity={0.8}
                    />
                    {turn > 0.01 && <path d={turnPath} fill="none" stroke={OUTPUT} strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" opacity={0.8} />}
                </g>
            )}

            {/* The student's guess. */}
            <g opacity={opacity("guess")} style={EASE_150}>
                <circle
                    cx={screenX(guessX)}
                    cy={screenY(guessY)}
                    r={dragging === "guess" ? 11 : 10}
                    fill="#FFFFFF"
                    stroke={revealed >= 1 ? (guessIsRight ? CORRECT : ATTENTION) : GUESS}
                    strokeWidth="2"
                    strokeDasharray="3 4"
                    filter="url(#predict-handle-shadow)"
                />
                <text x={screenX(guessX)} y={screenY(guessY) + 4} fill={INK_STRUCTURE} fontSize="11" textAnchor="middle">
                    ?
                </text>
                <circle
                    cx={screenX(guessX)}
                    cy={screenY(guessY)}
                    r="20"
                    fill="transparent"
                    style={{ cursor: dragging === "guess" ? "grabbing" : "grab", touchAction: "none" }}
                    onPointerDown={startDrag("guess")}
                    onPointerMove={handleMove}
                    onPointerUp={endDrag("guess")}
                    onPointerCancel={endDrag("guess")}
                    {...hoverProps("guess")}
                />
            </g>

            {/* The product itself, arriving at the end of the journey. */}
            {travelling && (
                <g opacity={opacity("product") * Math.min(1, travel * 2)} style={EASE_150} {...hoverProps("product")}>
                    <line x1={CX} y1={CY} x2={screenX(liveX)} y2={screenY(liveY)} stroke={OUTPUT} strokeWidth={isActive("product") ? 4.5 : 3} strokeLinecap="round" style={EASE_150} />
                    <circle cx={screenX(liveX)} cy={screenY(liveY)} r={isActive("product") ? 9 : 7.5} fill={OUTPUT} />
                    <text x={clamp(screenX(liveX) + 18, 40, 284)} y={clamp(screenY(liveY) - 12, 40, 300)} fill={OUTPUT} fontSize="12" fontWeight="600" textAnchor="middle">
                        z w
                    </text>
                </g>
            )}

            {factor("z", zx, zy, "z", Z_INPUT)}
            {factor("w", wx, wy, "w", W_INPUT)}

            {/* Readout rail — the two halves of the rule, beside the drawing. */}
            <g fontSize="12" style={{ fontVariantNumeric: "tabular-nums" }}>
                <g opacity={opacity("z")} style={EASE_150}>
                    <text x={RAIL_X} y={80} fill={Z_INPUT} fontWeight="600">{`z = ${fmtComplex(zx, zy)}`}</text>
                    <text x={RAIL_X} y={98} fill={INK} fontSize="11">{`${fmtDistance(zDistance)} at ${fmtAngle(zAngle)}`}</text>
                </g>
                <g opacity={opacity("w")} style={EASE_150}>
                    <text x={RAIL_X} y={128} fill={W_INPUT} fontWeight="600">{`w = ${fmtComplex(wx, wy)}`}</text>
                    <text x={RAIL_X} y={146} fill={INK} fontSize="11">{`${fmtDistance(wDistance)} at ${fmtAngle(wAngle)}`}</text>
                </g>
                <g opacity={opacity("product")} style={EASE_150}>
                    <text x={RAIL_X} y={182} fill={revealed >= 1 ? OUTPUT : INK_QUIET} fontWeight="700">
                        {revealed >= 1 ? `z w = ${fmtComplex(productX, productY)}` : "z w = ?"}
                    </text>
                    {revealed >= 1 && (
                        <text x={RAIL_X} y={200} fill={INK} fontSize="11">
                            {`${fmtDistance(productDistance)} at ${fmtAngle(zAngle + wAngle)}`}
                        </text>
                    )}
                </g>
                {revealed >= 1 && (
                    <g opacity={opacity("guess")} style={EASE_150}>
                        <text x={RAIL_X} y={236} fill={INK} fontSize="11">your guess</text>
                        <text x={RAIL_X} y={254} fill={guessIsRight ? CORRECT : ATTENTION} fontWeight="600">
                            {guessIsRight ? "spot on" : "not there"}
                        </text>
                    </g>
                )}
            </g>
        </svg>
    );
}

function PredictFigure() {
    const setVar = useSetVar();
    return (
        <Figure
            id="predict-product"
            onReset={() => {
                setVar("predictZX", 2);
                setVar("predictZY", 1);
                setVar("predictWX", 1);
                setVar("predictWY", 2);
                setVar("predictGuessX", 3);
                setVar("predictGuessY", 3);
                setVar("predictRevealed", 0);
                setVar("predictHighlight", "");
            }}
            caption="Drop the dashed marker where you think z times w lands. The product then travels out along z's own line and turns by w's angle."
        >
            <PredictDrawing />
            <InteractionHintSequence
                hintKey="predict-drop-guess"
                steps={[
                    {
                        gesture: "drag",
                        label: "Drag the dashed marker to your guess, then let go",
                        position: { x: "45%", y: "37%" },
                        dragPath: { type: "line", startOffset: { x: 6, y: 10 }, endOffset: { x: -22, y: -18 } },
                    },
                ]}
            />
        </Figure>
    );
}


// ── The rule itself, with the two operations left for the student ────────────

function ProductRuleFormula() {
    return (
        <FormulaBlock
            latex={`\\bigl|\\clr{z}{z}\\,\\clr{w}{w}\\bigr| = \\bigl|\\clr{z}{z}\\bigr| \\choice{answer_rule_distance} \\bigl|\\clr{w}{w}\\bigr| \\qquad \\textcolor{${OUTPUT}}{\\theta_{zw}} = \\clr{z}{\\theta_z} \\choice{answer_rule_angle} \\clr{w}{\\theta_w}`}
            colorMap={{ z: Z_INPUT, w: W_INPUT }}
            clozeChoices={{
                answer_rule_distance: {
                    correctAnswer: "×",
                    options: ["+", "−", "×", "÷"],
                    placeholder: "?",
                    color: ANSWER_TONE,
                    bgColor: ANSWER_TINT,
                },
                answer_rule_angle: {
                    correctAnswer: "+",
                    options: ["+", "−", "×", "÷"],
                    placeholder: "?",
                    color: ANSWER_TONE,
                    bgColor: ANSWER_TINT,
                },
            }}
        />
    );
}

export const predictingProductBlocks: ReactElement[] = [
    <StackLayout key="layout-predict-heading" maxWidth="xl">
        <Block id="predict-heading" padding="md">
            <EditableH2 id="h2-predict-heading" blockId="predict-heading">
                Predicting the Product
            </EditableH2>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-setup" maxWidth="xl">
        <Block id="predict-setup" padding="sm">
            <EditableParagraph id="para-predict-setup" blockId="predict-setup">
                Both halves of the rule act at once, and that is where products get surprising. Take{" "}
                <InlineLinkedHighlight
                    varName="predictHighlight"
                    highlightId="z"
                    id="linked-predict-z"
                    color={Z_INPUT}
                    bgColor={Z_TINT}
                >
                    z
                </InlineLinkedHighlight>{" "}
                ={" "}
                <InlineScrubbleNumber varName="predictZX" {...numberPropsFromDefinition(getVariableInfo('predictZX'))} />
                {" + "}
                <InlineScrubbleNumber varName="predictZY" {...numberPropsFromDefinition(getVariableInfo('predictZY'))} />
                <ImaginaryUnit /> and{" "}
                <InlineLinkedHighlight
                    varName="predictHighlight"
                    highlightId="w"
                    id="linked-predict-w"
                    color={W_INPUT}
                    bgColor={W_TINT}
                >
                    w
                </InlineLinkedHighlight>{" "}
                ={" "}
                <InlineScrubbleNumber varName="predictWX" {...numberPropsFromDefinition(getVariableInfo('predictWX'))} />
                {" + "}
                <InlineScrubbleNumber varName="predictWY" {...numberPropsFromDefinition(getVariableInfo('predictWY'))} />
                <ImaginaryUnit />.{" "}
                <InlineTooltip
                    id="tooltip-predict-part-by-part"
                    tooltip="Multiplying real with real and imaginary with imaginary. It feels natural, and it is the most common mistake here."
                >
                    Handling the parts separately
                </InlineTooltip>{" "}
                would give <PartByPartResult />, sitting comfortably near both, while{" "}
                <InlineLinkedHighlight
                    varName="predictHighlight"
                    highlightId="product"
                    id="linked-predict-product"
                    {...linkedHighlightPropsFromDefinition(getVariableInfo('predictHighlight'))}
                >
                    the true product
                </InlineLinkedHighlight>{" "}
                is <TrueProduct />. Drop the dashed marker where you think it lands, then watch the
                stretch and the turn arrive one after the other.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-visual" maxWidth="xl">
        <Block id="predict-visual" padding="sm" hasVisualization>
            <PredictFigure />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-rule-formula" maxWidth="xl">
        <Block id="predict-rule-formula" padding="lg">
            <ProductRuleFormula />
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-insight" maxWidth="xl">
        <Block id="predict-insight" padding="sm">
            <EditableParagraph id="para-predict-insight" blockId="predict-insight">
                Distances multiply and angles add, together, in one step, which is why a product
                usually lands nowhere near either number that made it. Treating the parts separately
                misses both halves at the same time. Read the distance and the direction off the
                plane, though, and you can place a product before you calculate anything.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-question-square" maxWidth="xl">
        <Block id="predict-question-square" padding="md">
            <EditableParagraph id="para-predict-question-square" blockId="predict-question-square">
                Multiplying <ComplexValue x={2} y={1} tone="z" /> by itself gives{" "}
                <InlineFeedback
                    varName="answer_predict_square"
                    correctValue="3 + 4i"
                    position="terminal"
                    successMessage="— yes, the distance goes from 2.24 to 5.00 and the angle doubles from 27° to 53°"
                    failureMessage="— that is what multiplying the parts separately would give."
                    hint="Squaring squares the distance and doubles the angle, which pulls the point round as well as out"
                    reviewBlockId="predict-visual"
                    reviewLabel="Back to the plane"
                    visualizationHint={{
                        blockId: "predict-visual",
                        hintKey: "predict-feedback-square",
                        label: "Discover it yourself",
                        resetVars: {
                            predictZX: 2,
                            predictZY: 1,
                            predictWX: 1,
                            predictWY: 2,
                            predictGuessX: 3,
                            predictGuessY: 3,
                            predictRevealed: 0,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Drag w on top of z, so both numbers are 2 + i",
                                position: { x: "39%", y: "40%" },
                                completionVar: "predictWX",
                                completionValue: 2,
                                completionTolerance: 0.4,
                            },
                            {
                                gesture: "drag",
                                label: "Bring w down to 1 on the imaginary side, then drop the marker and read the answer",
                                position: { x: "42%", y: "44%" },
                                completionVar: "predictWY",
                                completionValue: 1,
                                completionTolerance: 0.4,
                            },
                        ],
                    }}
                >
                    <InlineClozeChoice
                        varName="answer_predict_square"
                        correctAnswer="3 + 4i"
                        options={["4 + i", "3 + 4i", "4 + 2i", "2 + 2i"]}
                        {...choicePropsFromDefinition(getVariableInfo('answer_predict_square'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-predict-question-angle" maxWidth="xl">
        <Block id="predict-question-angle" padding="md">
            <EditableParagraph id="para-predict-question-angle" blockId="predict-question-angle">
                One number sits 3 units from the origin pointing at 50°, and another sits 2 units out
                at 70°. Their product sits 6 units from the origin, pointing, in degrees, at{" "}
                <InlineFeedback
                    varName="answer_predict_angle"
                    correctValue={["120", "120°", "120 degrees"]}
                    position="terminal"
                    successMessage="— exactly, 3 times 2 for the distance and 50 plus 70 for the direction"
                    failureMessage="— not quite."
                    hint="The distances were multiplied to reach 6, so treat the angles the other way"
                    reviewBlockId="predict-visual"
                    reviewLabel="Back to the plane"
                    visualizationHint={{
                        blockId: "predict-visual",
                        hintKey: "predict-feedback-angle",
                        label: "See it on the plane",
                        resetVars: {
                            predictZX: 2,
                            predictZY: 1,
                            predictWX: 1,
                            predictWY: 2,
                            predictGuessX: 3,
                            predictGuessY: 3,
                            predictRevealed: 0,
                        },
                        steps: [
                            {
                                gesture: "drag",
                                label: "Lift z up to 2 + 2i, which points at 45°",
                                position: { x: "39%", y: "40%" },
                                completionVar: "predictZY",
                                completionValue: 2,
                                completionTolerance: 0.4,
                            },
                            {
                                gesture: "drag",
                                label: "Move w onto the imaginary axis at 2i, pointing at 90°, and check the angles in the panel",
                                position: { x: "36%", y: "36%" },
                                completionVar: "predictWX",
                                completionValue: 0,
                                completionTolerance: 0.4,
                            },
                        ],
                    }}
                >
                    <InlineClozeInput
                        varName="answer_predict_angle"
                        correctAnswer={["120", "120°", "120 degrees"]}
                        {...clozePropsFromDefinition(getVariableInfo('answer_predict_angle'))}
                    />
                </InlineFeedback>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
