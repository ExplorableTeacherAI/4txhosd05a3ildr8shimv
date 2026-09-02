import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH1, EditableParagraph, InlineTooltip } from "@/components/atoms";
import { ComplexValue } from "./complexNumberText";

export const complexIntroBlocks: ReactElement[] = [
    <StackLayout key="layout-intro-title" maxWidth="xl">
        <Block id="intro-title" padding="md">
            <EditableH1 id="h1-intro-title" blockId="intro-title">
                Multiplying Complex Numbers
            </EditableH1>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-hook" maxWidth="xl">
        <Block id="intro-hook" padding="sm">
            <EditableParagraph id="para-intro-hook" blockId="intro-hook">
                When a game spins a character to face a new direction, something in the code has to
                do the turning. Behind a surprising amount of that work sits a piece of mathematics
                that looks nothing like rotation at first glance: multiplying two{" "}
                <InlineTooltip
                    id="tooltip-intro-complex-number"
                    tooltip="A number with two parts, a real part and an imaginary part, written like 3 + 2i."
                >
                    complex numbers
                </InlineTooltip>
                . Multiply two of them together and the answer lands somewhere on the plane that can
                feel almost arbitrary.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise" maxWidth="xl">
        <Block id="intro-promise" padding="sm">
            <EditableParagraph id="para-intro-promise" blockId="intro-promise">
                It is anything but arbitrary. Every complex product obeys a single rule, and it is a
                rule about distance and direction rather than about digits. If you can plot a point
                like <ComplexValue x={3} y={2} tone="z" /> on the{" "}
                <InlineTooltip
                    id="tooltip-intro-complex-plane"
                    tooltip="The complex plane: the real part is read across, the imaginary part is read up."
                >
                    complex plane
                </InlineTooltip>
                , you already have everything you need to follow it. By the end of this lesson you
                will be able to say exactly what multiplication does to two complex numbers: it
                multiplies their distances from the origin and adds their angles.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
