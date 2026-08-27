import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph } from "@/components/atoms";
import { VisualOptionCards } from "@/components/organisms";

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
                Start with the simplest multiplication there is, one number times i. Take 3 + 2i,
                multiply it by i, and the answer is -2 + 3i. Plot both points and the second one is
                not further out than the first, it is just facing a different way. So what exactly
                did i do to that point?
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <Block key="imultiply-visual" id="imultiply-visual">
        <VisualOptionCards
            blockId="imultiply-visual"
            cards={[
                {
                    id: "i-turn-prediction",
                    title: "A point on the plane, and a faint copy students drop where they think i times it lands",
                    looks: "Imagine a complex plane with a single teal point sitting out at 3 + 2i, and a faint grey copy of it waiting to be placed. Once students let go of the faint copy, the true answer appears with a curved arrow sweeping from the original point round to it.",
                    manipulate: "Drop the faint copy where they think 3 + 2i lands after being multiplied by i, then watch the real answer arrive",
                    reveals: "Multiplying by i turns a point a quarter turn and leaves its distance from the origin untouched.",
                    targetsMisconception: "Multiplying by i makes a number bigger, not just turns it",
                    paradigm: "prediction",
                    recommended: true,
                },
                {
                    id: "i-turn-four-steps",
                    title: "One point hopping around the plane, marked at each new place, four times back to the start",
                    looks: "Imagine a point sitting on the complex plane with a circle drawn faintly through it. Each time students press it, the point hops a quarter of the way around that circle and leaves a small mark where it was, so after four hops the marks make a square and the point is home again.",
                    manipulate: "Press the point again and again to multiply it by i, watching the marks it leaves behind",
                    reveals: "Four multiplications by i bring a number all the way back, because each one is a quarter turn.",
                    paradigm: "temporal",
                },
                {
                    id: "i-turn-partner",
                    title: "A draggable point and its i times partner, both the same distance from the origin",
                    looks: "Imagine two points joined to the origin by straight lines, one teal and one indigo, with a small square drawn where the two lines meet to show the corner is a right angle. Wherever students take the teal point, the indigo one swings along to stay a quarter turn ahead of it.",
                    manipulate: "Drag the teal point anywhere on the plane and watch where its partner goes",
                    reveals: "The quarter turn happens for every point, not just for tidy ones.",
                    paradigm: "conventional",
                },
            ]}
        />
    </Block>,

    <StackLayout key="layout-imultiply-insight" maxWidth="xl">
        <Block id="imultiply-insight" padding="sm">
            <EditableParagraph id="para-imultiply-insight" blockId="imultiply-insight">
                Every point, multiplied by i, ends up a quarter turn counter clockwise from where it
                started, at exactly the same distance from the origin. Multiplying by i is a turn,
                never a stretch. That raises the obvious question about every other complex number:
                if i turns things, what does a number like 2 + 2i do?
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
