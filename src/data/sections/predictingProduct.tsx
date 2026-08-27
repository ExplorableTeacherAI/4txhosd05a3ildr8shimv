import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph } from "@/components/atoms";
import { VisualOptionCards } from "@/components/organisms";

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
                Both halves of the rule act at the same time, and that is where products get
                surprising. Take 2 + 2i and 1 + 3i. Handling the real and imaginary parts separately
                would give 2 + 6i, a point sitting comfortably near both of them. The true product is
                -4 + 8i, much further out and turned well past either factor.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <Block key="predict-visual" id="predict-visual">
        <VisualOptionCards
            blockId="predict-visual"
            cards={[
                {
                    id: "predict-drop-the-guess",
                    title: "Two points on the plane and a faint copy students drop where they think the product lands",
                    looks: "Imagine a complex plane holding two teal points and a faint grey copy waiting to be placed anywhere. When students release it, the true product appears, and two thin guides grow out from the first point, one stretching it outwards and one curving it round to the answer.",
                    manipulate: "Drop the faint copy where they think the product of the two points sits, then watch the stretch and the turn arrive one after the other",
                    reveals: "The product is reached by stretching and then turning, which is why guessing part by part lands nowhere near it.",
                    targetsMisconception: "Multiplying means multiplying the parts separately",
                    paradigm: "prediction",
                    recommended: true,
                },
                {
                    id: "predict-build-in-two-moves",
                    title: "A copy of one point that students first pull outwards, then swing round, to build the product themselves",
                    looks: "Imagine two points on the complex plane, with a working copy of the first sitting on top of it. The copy can be pulled straight out along its own line from the origin and swung around that origin, and a faint outline shows where the product must end up.",
                    manipulate: "Pull the copy out to the right distance, then swing it round to the right angle, until it settles onto the outline",
                    reveals: "Every product is one stretch followed by one turn, and both moves are needed to arrive at the right point.",
                    paradigm: "constructivist",
                },
                {
                    id: "predict-hit-the-star",
                    title: "A marked target on the plane with two points students adjust until their product reaches it",
                    looks: "Imagine a complex plane with a small star marked out beyond both points, two draggable points, and their product shown as a bright dot that trails a faint line behind it as it moves. The star lights up when the product dot reaches it.",
                    manipulate: "Drag the two points until their product dot lands on the star, then find a second pair that also reaches it",
                    reveals: "Landing on a target means getting the distances to multiply and the angles to add correctly at the same time.",
                    paradigm: "goal",
                },
            ]}
        />
    </Block>,

    <StackLayout key="layout-predict-insight" maxWidth="xl">
        <Block id="predict-insight" padding="sm">
            <EditableParagraph id="para-predict-insight" blockId="predict-insight">
                Distances multiply and angles add, together, in one step. That is why a product
                usually lands nowhere near either of the numbers that made it, and why treating the
                parts separately goes wrong so quickly. Read the distance and the direction off the
                plane and you can place a product before you calculate anything.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
