// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent} from '@testing-library/react-native';
import React from 'react';

import {DeviceContext} from '@context/device';
import {useTabletPanelUnreads} from '@hooks/tablet_panel_unreads';
import TabletPanelStore from '@store/tablet_panel_store';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import TabletPanelToggle from './index';

jest.mock('@actions/app/global', () => ({
    storeTabletPanelHidden: jest.fn(),
}));

jest.mock('@hooks/tablet_panel_unreads', () => ({
    useTabletPanelUnreads: jest.fn(() => ({mentions: 0, unread: false})),
}));

const mockedUnreads = jest.mocked(useTabletPanelUnreads);

const renderOn = (isTablet: boolean) => renderWithIntlAndTheme(
    <DeviceContext.Provider value={{isTablet, isSplit: false}}>
        <TabletPanelToggle/>
    </DeviceContext.Provider>,
);

describe('TabletPanelToggle', () => {
    beforeEach(() => {
        act(() => {
            TabletPanelStore.setHidden(false);
        });
        mockedUnreads.mockReturnValue({mentions: 0, unread: false});
    });

    it('renders nothing on the phone layout', () => {
        const {queryByTestId} = renderOn(false);
        expect(queryByTestId('tablet_panel.toggle')).toBeNull();
    });

    it('hides and shows the panel, with a matching accessibility label', () => {
        const {getByTestId, getByLabelText} = renderOn(true);
        expect(getByLabelText('Hide sidebar')).toBeOnTheScreen();

        fireEvent.press(getByTestId('tablet_panel.toggle'));
        expect(TabletPanelStore.isHidden()).toBe(true);
        expect(getByLabelText('Show sidebar')).toBeOnTheScreen();

        fireEvent.press(getByTestId('tablet_panel.toggle'));
        expect(TabletPanelStore.isHidden()).toBe(false);
    });

    it('only watches unreads while the panel is hidden', () => {
        renderOn(true);
        expect(mockedUnreads).toHaveBeenLastCalledWith(false);

        act(() => {
            TabletPanelStore.setHidden(true);
        });
        expect(mockedUnreads).toHaveBeenLastCalledWith(true);
    });

    it('shows no badge while the panel is shown, even with mentions', () => {
        mockedUnreads.mockReturnValue({mentions: 3, unread: true});
        const {queryByTestId} = renderOn(true);
        expect(queryByTestId('tablet_panel.toggle.badge')).toBeNull();
    });

    it('shows the mention count while hidden', () => {
        mockedUnreads.mockReturnValue({mentions: 3, unread: true});
        act(() => {
            TabletPanelStore.setHidden(true);
        });
        const {getByTestId, getByLabelText} = renderOn(true);
        expect(getByTestId('tablet_panel.toggle.badge')).toBeVisible();
        expect(getByTestId('tablet_panel.toggle.badge')).toHaveTextContent('3');
        expect(getByLabelText('Show sidebar, 3 mentions')).toBeOnTheScreen();
    });

    it('shows a dot for unreads without mentions while hidden', () => {
        mockedUnreads.mockReturnValue({mentions: 0, unread: true});
        act(() => {
            TabletPanelStore.setHidden(true);
        });
        const {getByTestId, getByLabelText} = renderOn(true);
        expect(getByTestId('tablet_panel.toggle.badge')).toBeVisible();
        expect(getByLabelText('Show sidebar, unread messages')).toBeOnTheScreen();
    });

    it('shows no badge while hidden when everything is read', () => {
        act(() => {
            TabletPanelStore.setHidden(true);
        });
        const {queryByTestId} = renderOn(true);
        expect(queryByTestId('tablet_panel.toggle.badge')).toBeNull();
    });
});
