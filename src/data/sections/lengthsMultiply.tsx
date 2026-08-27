import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph } from "@/components/atoms";
import { VisualOptionCards } from "@/components/organisms";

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
                A complex number carries two pieces of information, its distance from the origin and
                its direction. Distance is the half that behaves most simply. Two numbers sitting
                two units out give a product four units out, further than either of them, and pushing
                one of them to three units sends the product out to six.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <Block key="lengths-visual" id="lengths-visual">
        <VisualOptionCards
            blockId="lengths-visual"
            cards={[
                {
                    id: "lengths-ruler-pair",
                    title: "Two points on the plane with their product, and a ruler beside it marking all three distances",
                    looks: "Imagine a complex plane with two draggable points and a third point, their product, drawn in a stronger colour. Beside the plane is an upright ruler starting at the origin, with a small tag sliding along it for each of the three distances, so students can see the product's tag climb far above the other two.",
                    manipulate: "Drag either point in towards the origin or out towards the edge and watch the product's tag move on the ruler",
                    reveals: "The product's distance is the two distances multiplied, so it races away far faster than either point moves.",
                    targetsMisconception: "The product must sit somewhere between the two original points",
                    paradigm: "comparison",
                    recommended: true,
                    secondView: {
                        shows: "A distance ruler with one sliding tag per point, showing each distance from the origin",
                        role: "complementary",
                        syncedBy: "the two point positions, plus a shared hover highlight linking each tag to its point",
                    },
                },
                {
                    id: "lengths-target-ring",
                    title: "A shaded ring on the plane that the product has to be steered into",
                    looks: "Imagine a complex plane with a faint shaded ring drawn some way out from the origin, two draggable points, and their product marked as a bright dot. The ring glows softly when the product dot finally sits inside it.",
                    manipulate: "Drag the two points until their product lands inside the ring, with several different pairs of distances",
                    reveals: "Many different pairs hit the same ring, as long as their distances multiply to the same amount.",
                    paradigm: "goal",
                },
                {
                    id: "lengths-shrinking-guess",
                    title: "Two points, one of them very close to the origin, with a faint copy students place as their guess",
                    looks: "Imagine a complex plane with one point far out and one sitting well inside the circle of radius one, plus a faint grey copy waiting to be placed. When students release their guess, the true product appears alongside it and a short line shows the gap between guess and answer.",
                    manipulate: "Place the faint copy where they think the product of a far point and a very close point will sit",
                    reveals: "A number closer than one unit to the origin shrinks whatever it multiplies, pulling the product inwards instead of outwards.",
                    targetsMisconception: "The product must sit somewhere between the two original points",
                    paradigm: "prediction",
                },
            ]}
        />
    </Block>,

    <StackLayout key="layout-lengths-insight" maxWidth="xl">
        <Block id="lengths-insight" padding="sm">
            <EditableParagraph id="para-lengths-insight" blockId="lengths-insight">
                The distance of a product is the product of the distances. That is not an average, so
                a product has no reason to sit between the two numbers that made it. Anything closer
                than one unit to the origin shrinks whatever it multiplies, which is how products
                collapse inwards as easily as they fly outwards.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
