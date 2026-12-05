// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {render} from '@testing-library/react-native';
import React, {type ComponentProps} from 'react';
import {View} from 'react-native';

import {Preferences} from '@constants';
import {DeviceContext} from '@context/device';

import Header from './header';

jest.mock('@components/tablet_panel_toggle', () => {
    const {View: MockView} = require('react-native');
    const MockTabletPanelToggle = () => <MockView testID='mock.tablet_panel.toggle'/>;
    return MockTabletPanelToggle;
});

const getBaseProps = (): ComponentProps<typeof Header> => ({
    defaultHeight: 0,
    hasSearch: false,
    isLargeTitle: false,
    heightOffset: 0,
    theme: Preferences.THEMES.denim,
});

const renderOn = (isTablet: boolean, props: Partial<ComponentProps<typeof Header>>) => render(
    <DeviceContext.Provider value={{isTablet, isSplit: false}}>
        <View>
            <Header
                {...getBaseProps()}
                {...props}
            />
        </View>
    </DeviceContext.Provider>,
);

describe('Header tablet panel toggle', () => {
    it('shows the toggle in the left slot on the tablet layout without a back button', () => {
        const {queryByTestId} = renderOn(true, {showBackButton: false, showTabletPanelToggle: true});
        expect(queryByTestId('mock.tablet_panel.toggle')).toBeOnTheScreen();
        expect(queryByTestId('navigation.header.back')).toBeNull();
    });

    it('does not show the toggle on the phone layout', () => {
        const {queryByTestId} = renderOn(false, {showBackButton: false, showTabletPanelToggle: true});
        expect(queryByTestId('mock.tablet_panel.toggle')).toBeNull();
    });

    it('does not replace a back button', () => {
        const {queryByTestId} = renderOn(true, {showBackButton: true, showTabletPanelToggle: true});
        expect(queryByTestId('mock.tablet_panel.toggle')).toBeNull();
        expect(queryByTestId('navigation.header.back')).toBeOnTheScreen();
    });

    it('is off unless the screen asks for it', () => {
        const {queryByTestId} = renderOn(true, {showBackButton: false});
        expect(queryByTestId('mock.tablet_panel.toggle')).toBeNull();
    });
});
