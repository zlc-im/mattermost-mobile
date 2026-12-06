// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, renderHook} from '@testing-library/react-native';

import {getMessageTextScale} from '@queries/app/global';
import MessageTextScaleStore from '@store/message_text_scale_store';

import {useMessageTextFactor, useMessageTextScale, useSetMessageTextScale} from './message_text_scale';

jest.mock('@actions/app/global', () => ({
    storeMessageTextScale: jest.fn(),
}));

jest.mock('@queries/app/global', () => ({
    getMessageTextScale: jest.fn(async () => 100),
}));

describe('message text scale hooks', () => {
    beforeEach(() => {
        act(() => {
            MessageTextScaleStore.setScale(100);
        });
    });

    it('useMessageTextScale follows the store and loads the stored value', () => {
        const {result} = renderHook(() => useMessageTextScale());
        expect(result.current).toBe(100);
        expect(getMessageTextScale).toHaveBeenCalled();

        act(() => {
            MessageTextScaleStore.setScale(130);
        });
        expect(result.current).toBe(130);
    });

    it('useSetMessageTextScale changes the size and useMessageTextFactor gives the multiplier', () => {
        const {result} = renderHook(() => ({
            set: useSetMessageTextScale(),
            factor: useMessageTextFactor(),
        }));
        expect(result.current.factor).toBe(1);

        act(() => {
            result.current.set(150);
        });
        expect(result.current.factor).toBe(1.5);
        expect(MessageTextScaleStore.getScale()).toBe(150);
    });
});
