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
                Every time a game turns a character to face a new direction, some piece of code has
                to work out that turn. The maths doing the work is usually just multiplying two{" "}
                <InlineTooltip
                    id="tooltip-intro-complex-number"
                    tooltip="A number with two parts, a real part and an imaginary part, written like 3 + 2i."
                >
                    complex numbers
                </InlineTooltip>
                , which looks like plain arithmetic and nothing like turning at all. Multiply two of
                them and the answer lands somewhere on the plane that seems to come out of nowhere.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise" maxWidth="xl">
        <Block id="intro-promise" padding="sm">
            <EditableParagraph id="para-intro-promise" blockId="intro-promise">
                It is anything but arbitrary. Every complex product follows one rule, and the rule
                is about distance and direction rather than digits.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise-start" maxWidth="xl">
        <Block id="intro-promise-start" padding="sm">
            <EditableParagraph id="para-intro-promise-start" blockId="intro-promise-start">
                • You already have what you need: plotting a point like{" "}
                <ComplexValue x={3} y={2} tone="z" /> on the{" "}
                <InlineTooltip
                    id="tooltip-intro-complex-plane"
                    tooltip="The complex plane: the real part is read across, the imaginary part is read up."
                >
                    complex plane
                </InlineTooltip>
                .
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise-distance" maxWidth="xl">
        <Block id="intro-promise-distance" padding="sm">
            <EditableParagraph id="para-intro-promise-distance" blockId="intro-promise-distance">
                • Multiplying two complex numbers multiplies their distances from the origin.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise-angle" maxWidth="xl">
        <Block id="intro-promise-angle" padding="sm">
            <EditableParagraph id="para-intro-promise-angle" blockId="intro-promise-angle">
                • At the same time, it adds their angles.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-intro-promise-payoff" maxWidth="xl">
        <Block id="intro-promise-payoff" padding="sm">
            <EditableParagraph id="para-intro-promise-payoff" blockId="intro-promise-payoff">
                • By the end of this lesson those two moves will let you place any product yourself,
                before working anything out.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
