import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph, InlineFormula, Table } from "@/components/atoms";
import { ImaginaryUnit } from "./complexNumberText";
import { PRODUCT_TONE, UNIT_TONE, W_TONE, Z_TONE } from "./lessonPalette";

/** One colour map for every formula in the summary: z teal, w sky, i violet. */
const TONES = { z: Z_TONE, w: W_TONE, unit: UNIT_TONE, product: PRODUCT_TONE };

export const complexConclusionBlocks: ReactElement[] = [
    <StackLayout key="layout-wrapup-heading" maxWidth="xl">
        <Block id="wrapup-heading" padding="md">
            <EditableH2 id="h2-wrapup-heading" blockId="wrapup-heading">
                Wrapping Up
            </EditableH2>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-wrapup-summary" maxWidth="xl">
        <Block id="wrapup-summary" padding="sm">
            <EditableParagraph id="para-wrapup-summary" blockId="wrapup-summary">
                So multiplying complex numbers was never really about the digits. Multiply the
                distances from the origin, add the angles, and the product is wherever those two
                instructions leave you. The quarter turn from <ImaginaryUnit /> was just the smallest
                case of that rule, a number one unit out at 90 degrees, adding its turn and
                stretching nothing.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-wrapup-next" maxWidth="xl">
        <Block id="wrapup-next" padding="sm">
            <EditableParagraph id="para-wrapup-next" blockId="wrapup-next">
                Seeing multiplication this way is what makes complex numbers worth having. A single
                multiplication turns and scales a point in one move, which is exactly the operation
                behind rotating graphics, steering signals in electronics, and describing waves that
                shift in phase. Next comes the shorthand for it, writing a complex number by its
                distance and angle instead of its two parts, and the powers and roots that follow
                almost for free.
            </EditableParagraph>
        </Block>
    </StackLayout>,
    <StackLayout key="layout-wrapup-reference-lead" maxWidth="xl">
        <Block id="wrapup-reference-lead" padding="sm">
            <EditableParagraph id="para-wrapup-reference-lead" blockId="wrapup-reference-lead">
                Here is the whole toolkit in one place, written in the usual notation: r for the
                distance from the origin and <InlineFormula latex="\theta" colorMap={{}} /> for the
                direction, which is also called the argument.
            </EditableParagraph>
        </Block>
    </StackLayout>,

    <StackLayout key="layout-wrapup-reference-table" maxWidth="xl">
        <Block id="wrapup-reference-table" padding="sm">
            <Table
                id="table-wrapup-reference"
                columns={[
                    { header: 'Idea', align: 'left', width: 200 },
                    { header: 'Equation', align: 'left' },
                    { header: 'What it says', align: 'left' },
                ]}
                rows={[
                    {
                        cells: [
                            'A complex number',
                            <InlineFormula latex="\clr{z}{z} = a + b\clr{unit}{i}" colorMap={TONES} />,
                            'A real part a across, an imaginary part b up.',
                        ],
                    },
                    {
                        cells: [
                            'Distance, or modulus',
                            <InlineFormula latex="r = |\clr{z}{z}| = \sqrt{a^2 + b^2}" colorMap={TONES} />,
                            'How far the point sits from the origin.',
                        ],
                    },
                    {
                        cells: [
                            'Direction, or argument',
                            <InlineFormula latex="\theta = \arg \clr{z}{z}" colorMap={TONES} />,
                            'The angle the arrow makes with the positive real axis.',
                        ],
                    },
                    {
                        cells: [
                            'Polar form',
                            <InlineFormula latex="\clr{z}{z} = r(\cos\theta + \clr{unit}{i}\sin\theta) = re^{\clr{unit}{i}\theta}" colorMap={TONES} />,
                            'The same number written by its distance and its angle.',
                        ],
                    },
                    {
                        cells: [
                            'Product',
                            <InlineFormula latex="|\clr{z}{z}\clr{w}{w}| = |\clr{z}{z}|\,|\clr{w}{w}| \quad \arg(\clr{z}{z}\clr{w}{w}) = \arg \clr{z}{z} + \arg \clr{w}{w}" colorMap={TONES} />,
                            'The rule of this lesson: distances multiply, angles add.',
                        ],
                        highlight: true,
                        highlightColor: PRODUCT_TONE,
                    },
                    {
                        cells: [
                            'Quotient',
                            <InlineFormula latex="\left|\frac{\clr{z}{z}}{\clr{w}{w}}\right| = \frac{|\clr{z}{z}|}{|\clr{w}{w}|} \quad \arg\frac{\clr{z}{z}}{\clr{w}{w}} = \arg \clr{z}{z} - \arg \clr{w}{w}" colorMap={TONES} />,
                            'Dividing undoes it: distances divide, angles subtract.',
                        ],
                    },
                    {
                        cells: [
                            'Powers, De Moivre',
                            <InlineFormula latex="\clr{z}{z}^n = r^n(\cos n\theta + \clr{unit}{i}\sin n\theta)" colorMap={TONES} />,
                            'Multiplying a number by itself n times: distance to the power n, angle times n.',
                        ],
                    },
                    {
                        cells: [
                            'The quarter turn',
                            <InlineFormula latex="\clr{unit}{i} = e^{\clr{unit}{i}\pi/2} \quad \clr{unit}{i}^2 = -1" colorMap={TONES} />,
                            'One unit out at 90 degrees, so two turns of it face backwards.',
                        ],
                    },
                ]}
                color={PRODUCT_TONE}
                caption="Every line is the same rule seen from a different angle: distance and direction do all the work."
            />
        </Block>
    </StackLayout>,
];