// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent, screen} from '@testing-library/react-native';
import React from 'react';

import {storeMessageTextScale} from '@actions/app/global';
import {Screens} from '@constants';
import {navigateToSettingsScreen} from '@screens/navigation';
import Display from '@screens/settings/display/display';
import MessageTextScaleStore from '@store/message_text_scale_store';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import DisplayTextSize from './display_text_size';

jest.mock('@screens/navigation', () => ({
    navigateBack: jest.fn(),
    navigateToSettingsScreen: jest.fn(),
}));

jest.mock('@actions/app/global', () => ({
    storeMessageTextScale: jest.fn(),
}));

jest.mock('@queries/app/global', () => ({
    getMessageTextScale: jest.fn(async () => 100),
}));

jest.mock('@store/navigation_store');

describe('Message text size settings', () => {
    beforeEach(() => {
        act(() => {
            MessageTextScaleStore.setScale(100);
        });
        jest.clearAllMocks();
    });

    it('offers every size with 100 % selected by default', () => {
        renderWithIntlAndTheme(<DisplayTextSize/>);

        for (const option of [100, 115, 130, 150, 175]) {
            expect(screen.getByText(`${option}%`)).toBeTruthy();
        }
        expect(screen.getByText('Default')).toBeTruthy();
        expect(screen.getByTestId('text_size_display_settings.100.option.selected')).toBeTruthy();
        expect(screen.queryByTestId('text_size_display_settings.150.option.selected')).toBeNull();
    });

    it('applies and stores the size when an option is picked', () => {
        renderWithIntlAndTheme(<DisplayTextSize/>);

        act(() => {
            fireEvent.press(screen.getByText('150%'));
        });

        expect(MessageTextScaleStore.getScale()).toBe(150);
        expect(storeMessageTextScale).toHaveBeenCalledWith(150);
        expect(screen.getByTestId('text_size_display_settings.150.option.selected')).toBeTruthy();
        expect(screen.queryByTestId('text_size_display_settings.100.option.selected')).toBeNull();
    });

    it('shows the current size in Settings > Display and opens the picker', () => {
        act(() => {
            MessageTextScaleStore.setScale(130);
        });
        renderWithIntlAndTheme(
            <Display
                hasMilitaryTimeFormat={false}
                isCRTEnabled={false}
                isCRTSwitchEnabled={false}
                isThemeSwitchingEnabled={false}
            />,
        );

        expect(screen.getByText('Message text size')).toBeTruthy();
        expect(screen.getByText('130%')).toBeTruthy();

        fireEvent.press(screen.getByText('Message text size'));
        expect(navigateToSettingsScreen).toHaveBeenCalledWith(Screens.SETTINGS_DISPLAY_TEXT_SIZE);
    });
});
