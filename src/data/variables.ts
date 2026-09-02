/**
 * Variables Configuration
 * =======================
 * 
 * CENTRAL PLACE TO DEFINE ALL SHARED VARIABLES
 * 
 * This file defines all variables that can be shared across sections.
 * AI agents should read this file to understand what variables are available.
 * 
 * USAGE:
 * 1. Define variables here with their default values and metadata
 * 2. Use them in any section with: const x = useVar('variableName', defaultValue)
 * 3. Update them with: setVar('variableName', newValue)
 */

import { type VarValue } from '@/stores';

/**
 * Variable definition with metadata
 */
export interface VariableDefinition {
    /** Default value */
    defaultValue: VarValue;
    /** Human-readable label */
    label?: string;
    /** Description for AI agents */
    description?: string;
    /** Variable type hint */
    type?: 'number' | 'text' | 'boolean' | 'select' | 'array' | 'object' | 'spotColor' | 'linkedHighlight';
    /** Unit (e.g., 'Hz', '°', 'm/s') - for numbers */
    unit?: string;
    /** Minimum value (for number sliders) */
    min?: number;
    /** Maximum value (for number sliders) */
    max?: number;
    /** Step increment (for number sliders) */
    step?: number;
    /** Display color for InlineScrubbleNumber / InlineSpotColor (e.g. '#D81B60') */
    color?: string;
    /** Options for 'select' type variables */
    options?: string[];
    /** Placeholder text for text inputs */
    placeholder?: string;
    /**
     * Correct answer for cloze input validation.
     * Accepts a single string, pipe-separated alternates (e.g. "first | 1 | 1st"),
     * or an array of accepted answers (e.g. ["first", "1", "1st"]).
     */
    correctAnswer?: string | string[];
    /** Whether cloze matching is case sensitive */
    caseSensitive?: boolean;
    /** Background color for inline components */
    bgColor?: string;
    /** Schema hint for object types (for AI agents) */
    schema?: string;
}

/**
 * =====================================================
 * 🎯 DEFINE YOUR VARIABLES HERE
 * =====================================================
 * 
 * SUPPORTED TYPES:
 * 
 * 1. NUMBER (slider):
 *    { defaultValue: 5, type: 'number', min: 0, max: 10, step: 1 }
 * 
 * 2. TEXT (free text):
 *    { defaultValue: 'Hello', type: 'text', placeholder: 'Enter text...' }
 * 
 * 3. SELECT (dropdown):
 *    { defaultValue: 'sine', type: 'select', options: ['sine', 'cosine', 'tangent'] }
 * 
 * 4. BOOLEAN (toggle):
 *    { defaultValue: true, type: 'boolean' }
 * 
 * 5. ARRAY (list of numbers):
 *    { defaultValue: [1, 2, 3], type: 'array' }
 * 
 * 6. OBJECT (complex data):
 *    { defaultValue: { x: 5, y: 10 }, type: 'object', schema: '{ x: number, y: number }' }
 */
export const variableDefinitions: Record<string, VariableDefinition> = {
    // ========================================
    // ADD YOUR VARIABLES HERE
    // ========================================

    // ─────────────────────────────────────────
    // SECTION: Multiplying by i
    // ─────────────────────────────────────────
    productValue: {
        defaultValue: 0,
        type: 'number',
        label: 'Product value colour',
        description: 'Colour identity for the digits of a product written in the prose',
        min: -99,
        max: 99,
        step: 1,
        color: '#8E90F5',
    },
    imaginaryUnit: {
        defaultValue: 'i',
        type: 'text',
        label: 'The imaginary unit i',
        description: 'Colour identity for the symbol i wherever it appears in the prose',
        color: '#AC8BF9',
        bgColor: 'rgba(172, 139, 249, 0.15)',
    },
    iTurnSourceX: {
        defaultValue: 3,
        type: 'number',
        label: 'Real part of z',
        description: 'Real part of the starting complex number z on the plane',
        min: -4,
        max: 4,
        step: 1,
        color: '#62D0AD',
    },
    iTurnSourceY: {
        defaultValue: 2,
        type: 'number',
        label: 'Imaginary part of z',
        description: 'Imaginary part of the starting complex number z on the plane',
        min: -4,
        max: 4,
        step: 1,
        color: '#62D0AD',
    },
    iTurnGuessX: {
        defaultValue: 4,
        type: 'number',
        label: 'Guess real part',
        description: 'Real part of the position where the student drops their guess for i times z',
        min: -4,
        max: 4,
        step: 1,
        color: '#94A3B8',
    },
    iTurnGuessY: {
        defaultValue: -1,
        type: 'number',
        label: 'Guess imaginary part',
        description: 'Imaginary part of the position where the student drops their guess for i times z',
        min: -4,
        max: 4,
        step: 1,
        color: '#94A3B8',
    },
    iTurnRevealed: {
        defaultValue: 0,
        type: 'number',
        label: 'Answer revealed',
        description: 'Set to 1 once the student has dropped their guess and the true product has swept in',
        min: 0,
        max: 1,
        step: 1,
    },
    iTurnHighlight: {
        defaultValue: '',
        type: 'text',
        label: 'Multiply by i highlight',
        description: 'Which element of the multiply-by-i figure is highlighted from the prose',
        color: '#62D0AD',
        bgColor: 'rgba(98, 208, 173, 0.2)',
    },
    answer_imultiply_distance: {
        defaultValue: '',
        type: 'text',
        label: 'Distance after multiplying by i',
        description: 'Student answer: distance from the origin after multiplying a 5 unit number by i',
        placeholder: '???',
        correctAnswer: ['5', 'five'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    // ─────────────────────────────────────────
    // SECTION: Lengths Multiply
    // ─────────────────────────────────────────
    lengthsZRadius: {
        defaultValue: 1.6,
        type: 'number',
        label: 'Distance of z from the origin',
        description: 'How far the first complex number sits from the origin',
        min: 0.4,
        max: 2,
        step: 0.1,
        color: '#62D0AD',
    },
    lengthsZAngle: {
        defaultValue: 25,
        type: 'number',
        label: 'Direction of z',
        description: 'Angle of the first complex number, in degrees',
        unit: '°',
        min: 0,
        max: 360,
        step: 1,
        color: '#62D0AD',
    },
    lengthsWRadius: {
        defaultValue: 1.5,
        type: 'number',
        label: 'Distance of w from the origin',
        description: 'How far the second complex number sits from the origin',
        min: 0.4,
        max: 2,
        step: 0.1,
        color: '#62CCF9',
    },
    lengthsWAngle: {
        defaultValue: 55,
        type: 'number',
        label: 'Direction of w',
        description: 'Angle of the second complex number, in degrees',
        unit: '°',
        min: 0,
        max: 360,
        step: 1,
        color: '#62CCF9',
    },
    lengthsHighlight: {
        defaultValue: '',
        type: 'text',
        label: 'Lengths figure highlight',
        description: 'Which quantity is highlighted across the plane and the ruler',
        color: '#8E90F5',
        bgColor: 'rgba(142, 144, 245, 0.2)',
    },
    // ─────────────────────────────────────────
    // SECTION: Angles Add
    // ─────────────────────────────────────────
    anglesZ: {
        defaultValue: 35,
        type: 'number',
        label: 'Direction of z',
        description: 'Angle of the first number, measured from the positive real axis',
        unit: '°',
        min: 0,
        max: 359,
        step: 1,
        color: '#62D0AD',
    },
    anglesW: {
        defaultValue: 48,
        type: 'number',
        label: 'Direction of w',
        description: 'Angle of the second number, measured from the positive real axis',
        unit: '°',
        min: 0,
        max: 359,
        step: 1,
        color: '#62CCF9',
    },
    anglesHighlight: {
        defaultValue: '',
        type: 'text',
        label: 'Angles figure highlight',
        description: 'Which arrow or wedge is highlighted from the prose',
        color: '#8E90F5',
        bgColor: 'rgba(142, 144, 245, 0.2)',
    },
    // ─────────────────────────────────────────
    // SECTION: Predicting the Product
    // ─────────────────────────────────────────
    predictZX: {
        defaultValue: 2,
        type: 'number',
        label: 'Real part of z',
        description: 'Real part of the first number in the prediction figure',
        min: -2,
        max: 2,
        step: 1,
        color: '#62D0AD',
    },
    predictZY: {
        defaultValue: 1,
        type: 'number',
        label: 'Imaginary part of z',
        description: 'Imaginary part of the first number in the prediction figure',
        min: -2,
        max: 2,
        step: 1,
        color: '#62D0AD',
    },
    predictWX: {
        defaultValue: 1,
        type: 'number',
        label: 'Real part of w',
        description: 'Real part of the second number in the prediction figure',
        min: -2,
        max: 2,
        step: 1,
        color: '#62CCF9',
    },
    predictWY: {
        defaultValue: 2,
        type: 'number',
        label: 'Imaginary part of w',
        description: 'Imaginary part of the second number in the prediction figure',
        min: -2,
        max: 2,
        step: 1,
        color: '#62CCF9',
    },
    predictGuessX: {
        defaultValue: 3,
        type: 'number',
        label: 'Guess real part',
        description: 'Real part of where the student drops their guess for the product',
        min: -8,
        max: 8,
        step: 1,
        color: '#94A3B8',
    },
    predictGuessY: {
        defaultValue: 3,
        type: 'number',
        label: 'Guess imaginary part',
        description: 'Imaginary part of where the student drops their guess for the product',
        min: -8,
        max: 8,
        step: 1,
        color: '#94A3B8',
    },
    predictRevealed: {
        defaultValue: 0,
        type: 'number',
        label: 'Product revealed',
        description: 'Set to 1 once the student has dropped their guess and the product travels out',
        min: 0,
        max: 1,
        step: 1,
    },
    predictHighlight: {
        defaultValue: '',
        type: 'text',
        label: 'Prediction figure highlight',
        description: 'Which number is highlighted from the prose in the prediction figure',
        color: '#8E90F5',
        bgColor: 'rgba(142, 144, 245, 0.2)',
    },
    answer_predict_square: {
        defaultValue: '',
        type: 'select',
        label: 'Square of 2 + i',
        description: 'Student answer: the result of multiplying 2 + i by itself',
        placeholder: '???',
        correctAnswer: '3 + 4i',
        options: ['4 + i', '3 + 4i', '4 + 2i', '2 + 2i'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_predict_angle: {
        defaultValue: '',
        type: 'text',
        label: 'Product direction from two angles',
        description: 'Student answer: direction of the product of numbers at 50 and 70 degrees',
        placeholder: '???',
        correctAnswer: ['120', '120°', '120 degrees'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_angles_sum: {
        defaultValue: '',
        type: 'text',
        label: 'Product angle of 20 and 30 degrees',
        description: 'Student answer: direction of the product of numbers at 20 and 30 degrees',
        placeholder: '???',
        correctAnswer: ['50', '50°', '50 degrees'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_angles_wrap: {
        defaultValue: '',
        type: 'select',
        label: 'Product angle past a full turn',
        description: 'Student answer: direction of the product of two numbers at 200 degrees',
        placeholder: '???',
        correctAnswer: '40°',
        options: ['400°', '40°', '100°', '0°'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_lengths_shrink: {
        defaultValue: '',
        type: 'text',
        label: 'Product distance with a small factor',
        description: 'Student answer: distance of the product of a 3 unit and a 0.5 unit number',
        placeholder: '???',
        correctAnswer: ['1.5', '1,5', '3/2'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_lengths_grow: {
        defaultValue: '',
        type: 'select',
        label: 'Product of two numbers 3 units out',
        description: 'Student answer: where the product of two numbers each 3 units out sits',
        placeholder: '???',
        correctAnswer: 'further out, at 9 units',
        options: [
            'between them, at 3 units',
            'closer in, at 1.5 units',
            'further out, at 6 units',
            'further out, at 9 units',
        ],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_imultiply_product: {
        defaultValue: '',
        type: 'select',
        label: 'Product of 4 + i and i',
        description: 'Student answer: where 4 + i lands after being multiplied by i',
        placeholder: '???',
        correctAnswer: '-1 + 4i',
        options: ['4 + 4i', '-1 + 4i', '1 + 4i', '-4 + i'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },

    // ─────────────────────────────────────────
    // SECTION: Predicting the Product — the rule, written as a formula
    // ─────────────────────────────────────────
    answer_rule_distance: {
        defaultValue: '',
        type: 'select',
        label: 'How the two distances combine',
        description: 'Student answer inside the rule formula: the operation that combines the two distances',
        placeholder: '?',
        correctAnswer: '×',
        options: ['+', '−', '×', '÷'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },
    answer_rule_angle: {
        defaultValue: '',
        type: 'select',
        label: 'How the two angles combine',
        description: 'Student answer inside the rule formula: the operation that combines the two angles',
        placeholder: '?',
        correctAnswer: '+',
        options: ['+', '−', '×', '÷'],
        color: '#DB5A9D',
        bgColor: 'rgba(219, 90, 157, 0.15)',
    },

    // Uncomment and modify these examples for your lesson:

    /*
    // ─────────────────────────────────────────
    // NUMBER - Use with sliders
    // ─────────────────────────────────────────
    myValue: {
        defaultValue: 5,
        type: 'number',
        label: 'My Value',
        description: 'A number that controls something',
        unit: 'm',           // optional unit display
        min: 0,
        max: 10,
        step: 0.5,
    },

    // ─────────────────────────────────────────
    // TEXT - Free text input
    // ─────────────────────────────────────────
    lessonTitle: {
        defaultValue: 'My Lesson',
        type: 'text',
        label: 'Lesson Title',
        description: 'The title of your lesson',
        placeholder: 'Enter a title...',
    },

    // ─────────────────────────────────────────
    // SELECT - Dropdown with options
    // ─────────────────────────────────────────
    difficulty: {
        defaultValue: 'medium',
        type: 'select',
        label: 'Difficulty',
        description: 'The difficulty level of the lesson',
        options: ['easy', 'medium', 'hard', 'expert'],
    },

    // ─────────────────────────────────────────
    // BOOLEAN - Toggle switch
    // ─────────────────────────────────────────
    showHints: {
        defaultValue: true,
        type: 'boolean',
        label: 'Show Hints',
        description: 'Toggle to show or hide hints',
    },

    // ─────────────────────────────────────────
    // ARRAY - List of numbers
    // ─────────────────────────────────────────
    dataPoints: {
        defaultValue: [1, 4, 9, 16, 25],
        type: 'array',
        label: 'Data Points',
        description: 'Y-values for plotting a graph',
    },

    // ─────────────────────────────────────────
    // OBJECT - Complex structured data
    // ─────────────────────────────────────────
    graphSettings: {
        defaultValue: { 
            xMin: -10, 
            xMax: 10, 
            showGrid: true 
        },
        type: 'object',
        label: 'Graph Settings',
        description: 'Configuration for the graph display',
        schema: '{ xMin: number, xMax: number, showGrid: boolean }',
    },
    */
};

/**
 * Get all variable names (for AI agents to discover)
 */
export const getVariableNames = (): string[] => {
    return Object.keys(variableDefinitions);
};

/**
 * Get a variable's default value
 */
export const getDefaultValue = (name: string): VarValue => {
    return variableDefinitions[name]?.defaultValue ?? 0;
};

/**
 * Get a variable's metadata
 */
export const getVariableInfo = (name: string): VariableDefinition | undefined => {
    return variableDefinitions[name];
};

/**
 * Get all default values as a record (for initialization)
 */
export const getDefaultValues = (): Record<string, VarValue> => {
    const defaults: Record<string, VarValue> = {};
    for (const [name, def] of Object.entries(variableDefinitions)) {
        defaults[name] = def.defaultValue;
    }
    return defaults;
};

/**
 * Get number props for InlineScrubbleNumber from a variable definition.
 * Use with getVariableInfo(name) in blocks.tsx, or getExampleVariableInfo(name) in exampleBlocks.tsx.
 */
export function numberPropsFromDefinition(def: VariableDefinition | undefined): {
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    color?: string;
} {
    if (!def || def.type !== 'number') return {};
    return {
        defaultValue: def.defaultValue as number,
        min: def.min,
        max: def.max,
        step: def.step,
        ...(def.color ? { color: def.color } : {}),
    };
}

/**
 * Get cloze input props for InlineClozeInput from a variable definition.
 * Use with getVariableInfo(name) in blocks.tsx, or getExampleVariableInfo(name) in exampleBlocks.tsx.
 */
/**
 * Get cloze choice props for InlineClozeChoice from a variable definition.
 * Use with getVariableInfo(name) in blocks.tsx.
 */
export function choicePropsFromDefinition(def: VariableDefinition | undefined): {
    placeholder?: string;
    color?: string;
    bgColor?: string;
} {
    if (!def || def.type !== 'select') return {};
    return {
        ...(def.placeholder ? { placeholder: def.placeholder } : {}),
        ...(def.color ? { color: def.color } : {}),
        ...(def.bgColor ? { bgColor: def.bgColor } : {}),
    };
}

/**
 * Get toggle props for InlineToggle from a variable definition.
 * Use with getVariableInfo(name) in blocks.tsx.
 */
export function togglePropsFromDefinition(def: VariableDefinition | undefined): {
    color?: string;
    bgColor?: string;
} {
    if (!def || def.type !== 'select') return {};
    return {
        ...(def.color ? { color: def.color } : {}),
        ...(def.bgColor ? { bgColor: def.bgColor } : {}),
    };
}

export function clozePropsFromDefinition(def: VariableDefinition | undefined): {
    placeholder?: string;
    color?: string;
    bgColor?: string;
    caseSensitive?: boolean;
} {
    if (!def || def.type !== 'text') return {};
    return {
        ...(def.placeholder ? { placeholder: def.placeholder } : {}),
        ...(def.color ? { color: def.color } : {}),
        ...(def.bgColor ? { bgColor: def.bgColor } : {}),
        ...(def.caseSensitive !== undefined ? { caseSensitive: def.caseSensitive } : {}),
    };
}

/**
 * Get spot-color props for InlineSpotColor from a variable definition.
 * Extracts the `color` field.
 *
 * @example
 * <InlineSpotColor
 *     varName="radius"
 *     {...spotColorPropsFromDefinition(getVariableInfo('radius'))}
 * >
 *     radius
 * </InlineSpotColor>
 */
export function spotColorPropsFromDefinition(def: VariableDefinition | undefined): {
    color: string;
} {
    return {
        color: def?.color ?? '#8B5CF6',
    };
}

/**
 * Get linked-highlight props for InlineLinkedHighlight from a variable definition.
 * Extracts the `color` and `bgColor` fields.
 *
 * @example
 * <InlineLinkedHighlight
 *     varName="activeHighlight"
 *     highlightId="radius"
 *     {...linkedHighlightPropsFromDefinition(getVariableInfo('activeHighlight'))}
 * >
 *     radius
 * </InlineLinkedHighlight>
 */
export function linkedHighlightPropsFromDefinition(def: VariableDefinition | undefined): {
    color?: string;
    bgColor?: string;
} {
    return {
        ...(def?.color ? { color: def.color } : {}),
        ...(def?.bgColor ? { bgColor: def.bgColor } : {}),
    };
}

/**
 * Build the `variables` prop for FormulaBlock from variable definitions.
 *
 * Takes an array of variable names and returns the config map expected by
 * `<FormulaBlock variables={...} />`.
 *
 * @example
 * import { scrubVarsFromDefinitions } from './variables';
 *
 * <FormulaBlock
 *     latex="\scrub{mass} \times \scrub{accel}"
 *     variables={scrubVarsFromDefinitions(['mass', 'accel'])}
 * />
 */
export function scrubVarsFromDefinitions(
    varNames: string[],
): Record<string, { min?: number; max?: number; step?: number; color?: string }> {
    const result: Record<string, { min?: number; max?: number; step?: number; color?: string }> = {};
    for (const name of varNames) {
        const def = variableDefinitions[name];
        if (!def) continue;
        result[name] = {
            ...(def.min !== undefined ? { min: def.min } : {}),
            ...(def.max !== undefined ? { max: def.max } : {}),
            ...(def.step !== undefined ? { step: def.step } : {}),
            ...(def.color ? { color: def.color } : {}),
        };
    }
    return result;
}
