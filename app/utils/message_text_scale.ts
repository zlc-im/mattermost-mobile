// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import type {MarkdownTextStyles} from '@typings/global/markdown';
import type {TextStyle} from 'react-native';

/** The syntax highlighter's own size when a code block style sets none. */
export const CODE_BLOCK_FONT_SIZE = 12;

/** Multiply fontSize and lineHeight (when set) by factor. A factor of 1 returns the same object. */
export function scaleTextStyle<T extends TextStyle>(style: T, factor: number): T {
    if (factor === 1) {
        return style;
    }
    const scaled: T = {...style};
    if (typeof style.fontSize === 'number') {
        scaled.fontSize = style.fontSize * factor;
    }
    if (typeof style.lineHeight === 'number') {
        scaled.lineHeight = style.lineHeight * factor;
    }
    return scaled;
}

/**
 * Scale every markdown text style that carries a size (the headings), and give the
 * code block a scaled size of its own. A factor of 1 returns the same object.
 */
export function scaleMarkdownTextStyles(styles: MarkdownTextStyles, factor: number): MarkdownTextStyles {
    if (factor === 1) {
        return styles;
    }
    const scaled: MarkdownTextStyles = {};
    for (const [key, value] of Object.entries(styles)) {
        scaled[key] = scaleTextStyle(value, factor);
    }
    const codeBlock = styles.codeBlock || {};
    scaled.codeBlock = {
        ...codeBlock,
        fontSize: (typeof codeBlock.fontSize === 'number' ? codeBlock.fontSize : CODE_BLOCK_FONT_SIZE) * factor,
    };
    return scaled;
}
