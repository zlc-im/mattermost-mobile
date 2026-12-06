// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {CODE_BLOCK_FONT_SIZE, scaleMarkdownTextStyles, scaleTextStyle} from './message_text_scale';

describe('scaleTextStyle', () => {
    it('multiplies fontSize and lineHeight', () => {
        const base = {fontSize: 16, lineHeight: 24, fontFamily: 'OpenSans', color: 'red'};
        expect(scaleTextStyle(base, 1.5)).toEqual({fontSize: 24, lineHeight: 36, fontFamily: 'OpenSans', color: 'red'});
    });

    it('leaves an unset lineHeight unset (natural line height follows the font)', () => {
        const scaled = scaleTextStyle({fontSize: 16, lineHeight: undefined}, 1.3);
        expect(scaled.fontSize).toBeCloseTo(20.8);
        expect(scaled.lineHeight).toBeUndefined();
    });

    it('returns the same object at 100 %', () => {
        const base = {fontSize: 16};
        expect(scaleTextStyle(base, 1)).toBe(base);
    });
});

describe('scaleMarkdownTextStyles', () => {
    const styles = {
        heading1: {fontSize: 28, lineHeight: 36},
        strong: {fontFamily: 'OpenSans-SemiBold'},
        codeBlock: {fontFamily: 'Menlo'},
    };

    it('scales headings and gives the code block a scaled size', () => {
        const scaled = scaleMarkdownTextStyles(styles, 1.5);
        expect(scaled.heading1).toEqual({fontSize: 42, lineHeight: 54});
        expect(scaled.strong).toEqual({fontFamily: 'OpenSans-SemiBold'});
        expect(scaled.codeBlock).toEqual({fontFamily: 'Menlo', fontSize: CODE_BLOCK_FONT_SIZE * 1.5});
    });

    it('returns the same object at 100 %', () => {
        expect(scaleMarkdownTextStyles(styles, 1)).toBe(styles);
    });
});
