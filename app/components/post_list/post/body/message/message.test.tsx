// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act} from '@testing-library/react-native';
import React from 'react';
import {StyleSheet} from 'react-native';

import Markdown from '@components/markdown';
import {Preferences, Screens} from '@constants';
import MessageTextScaleStore from '@store/message_text_scale_store';
import {renderWithIntl} from '@test/intl-test-helper';
import TestHelper from '@test/test_helper';
import {typography} from '@utils/typography';

import Message from './message';

import type {MarkdownProps} from '@components/markdown/markdown';

jest.mock('@actions/app/global', () => ({
    storeMessageTextScale: jest.fn(),
}));

jest.mock('@queries/app/global', () => ({
    getMessageTextScale: jest.fn(async () => 100),
}));

jest.mock('@components/markdown', () => ({
    __esModule: true,
    default: jest.fn(),
}));
jest.mocked(Markdown).mockImplementation((props: MarkdownProps) =>
    React.createElement('Text', {testID: 'markdown'}, props.value),
);

describe('post body Message text size', () => {
    const post = TestHelper.fakePostModel({message: 'hello'});
    const props = {
        highlight: false,
        isEdited: false,
        isPendingOrFailed: false,
        isReplyPost: false,
        location: Screens.CHANNEL,
        post,
        theme: Preferences.THEMES.denim,
        isChannelAutotranslated: false,
    };
    const base = typography('Body', 200);

    const lastMarkdownProps = () => {
        const calls = jest.mocked(Markdown).mock.calls;
        return calls[calls.length - 1][0];
    };

    beforeEach(() => {
        jest.mocked(Markdown).mockClear();
        act(() => {
            MessageTextScaleStore.setScale(100);
        });
    });

    it('keeps the normal size at 100 %', () => {
        renderWithIntl(<Message {...props}/>);

        const md = lastMarkdownProps();
        expect(StyleSheet.flatten(md.baseTextStyle)?.fontSize).toBe(base.fontSize);
        expect(md.textScale).toBe(1);
    });

    it('gives 1.5x the font size at 150 % and passes the scale to markdown', () => {
        act(() => {
            MessageTextScaleStore.setScale(150);
        });
        renderWithIntl(<Message {...props}/>);

        const md = lastMarkdownProps();
        const style = StyleSheet.flatten(md.baseTextStyle);
        expect(style?.fontSize).toBe(base.fontSize! * 1.5);

        // The post body has no fixed line height (it breaks markdown images), so the
        // natural line height grows with the font; it must stay unset.
        expect(style?.lineHeight).toBeUndefined();
        expect(md.textScale).toBe(1.5);
    });

    it('follows a change made in settings while shown', () => {
        renderWithIntl(<Message {...props}/>);
        act(() => {
            MessageTextScaleStore.setScale(175);
        });

        expect(StyleSheet.flatten(lastMarkdownProps().baseTextStyle)?.fontSize).toBe(base.fontSize! * 1.75);
    });
});
