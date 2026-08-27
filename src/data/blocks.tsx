import { type ReactElement } from "react";

// Initialize variables and their colors from this file's variable definitions
import { useVariableStore, initializeVariableColors } from "@/stores";
import { getDefaultValues, variableDefinitions } from "./variables";
useVariableStore.getState().initialize(getDefaultValues());
initializeVariableColors(variableDefinitions);

import { complexIntroBlocks } from "./sections/complexIntro";
import { multiplyingByIBlocks } from "./sections/multiplyingByI";
import { lengthsMultiplyBlocks } from "./sections/lengthsMultiply";
import { anglesAddBlocks } from "./sections/anglesAdd";
import { predictingProductBlocks } from "./sections/predictingProduct";
import { complexConclusionBlocks } from "./sections/complexConclusion";

export const blocks: ReactElement[] = [
    ...complexIntroBlocks,
    ...multiplyingByIBlocks,
    ...lengthsMultiplyBlocks,
    ...anglesAddBlocks,
    ...predictingProductBlocks,
    ...complexConclusionBlocks,
];
