import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph } from "@/components/atoms";
import { VisualOptionCards } from "@/components/organisms";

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
                Direction is the other half of the story, and it behaves just as simply once you see
                it. A number sitting at 30 degrees, multiplied by one sitting at 40 degrees, gives a
                product at 70 degrees. Not at 1200 degrees, which is what multiplying the angles
                would give. Each number turns the other by its own angle.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <Block key="angles-visual" id="angles-visual">
        <VisualOptionCards
            blockId="angles-visual"
            cards={[
                {
                    id: "angles-stacked-wedges",
                    title: "Two arrows from the origin and their product arrow, with the angles drawn as wedges that stack",
                    looks: "Imagine two arrows leaving the origin, each with its angle shaded in as a coloured wedge measured up from the positive real axis. The product arrow carries a wedge of its own, and that wedge is exactly the first two laid end to end, growing and shrinking as students swing the arrows.",
                    manipulate: "Swing either arrow around the origin and watch the product's wedge stay equal to the two smaller wedges together",
                    reveals: "The product's angle is the two angles added, which is why it lies beyond both of them rather than between them.",
                    targetsMisconception: "The angles multiply too, instead of adding",
                    paradigm: "conventional",
                    recommended: true,
                },
                {
                    id: "angles-guess-direction",
                    title: "Two arrows with fixed angles, and a faint third arrow students swing to where they think the product points",
                    looks: "Imagine two arrows leaving the origin, one at 30 degrees and one at 40 degrees, with a faint grey arrow that students can swing freely around the origin. When they let go, the true product arrow sweeps into place beside their guess and both angles are read out.",
                    manipulate: "Swing the faint arrow to where they think the product of the two points will face, then release it",
                    reveals: "Angles add, so a product made from two shallow angles still sits at a shallow angle, never at a huge one.",
                    targetsMisconception: "The angles multiply too, instead of adding",
                    paradigm: "prediction",
                },
                {
                    id: "angles-drag-the-answer",
                    title: "A product arrow students turn directly, with one of the two input arrows swinging to keep up",
                    looks: "Imagine three arrows from the origin, two inputs and their product. Here it is the product students take hold of, and as they swing it round, the second input arrow turns with it while the first stays pinned in place, its angle unchanged.",
                    manipulate: "Swing the product arrow to a chosen direction and watch which input arrow has to move to make that happen",
                    reveals: "To send a product to a chosen direction you only need to make up the difference in angle, because the angles simply add.",
                    paradigm: "inversion",
                },
            ]}
        />
    </Block>,

    <StackLayout key="layout-angles-insight" maxWidth="xl">
        <Block id="angles-insight" padding="sm">
            <EditableParagraph id="para-angles-insight" blockId="angles-insight">
                Angles add, they never multiply, and the total simply wraps around once it passes a
                full turn. This also explains the quarter turn from earlier: i sits at 90 degrees,
                one unit from the origin, so multiplying by it adds 90 degrees and changes nothing
                else.
            </EditableParagraph>
        </Block>
    </StackLayout>,
];
