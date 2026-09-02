import { type ReactElement } from "react";
import { Block } from "@/components/templates";
import { StackLayout } from "@/components/layouts";
import { EditableH2, EditableParagraph } from "@/components/atoms";
import { ImaginaryUnit } from "./complexNumberText";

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
];
