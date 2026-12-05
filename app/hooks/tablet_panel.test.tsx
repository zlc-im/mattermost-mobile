// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, renderHook} from '@testing-library/react-native';
import React from 'react';

import {TABLET_SIDEBAR_WIDTH} from '@constants/view';
import {DeviceContext} from '@context/device';
import TabletPanelStore from '@store/tablet_panel_store';

import {
    tabletPanelProgress,
    useIsTabletPanelCollapsed,
    useTabletPanelAnimation,
    useTabletPanelHidden,
    useTabletSidebarWidth,
    useToggleTabletPanel,
} from './tablet_panel';

// Resolve timings to their target so the test checks where the shared animation goes.
jest.mock('react-native-reanimated', () => ({
    ...jest.requireActual('react-native-reanimated'),
    withTiming: jest.fn((toValue: number) => toValue),
}));

jest.mock('@actions/app/global', () => ({
    storeTabletPanelHidden: jest.fn(),
}));

jest.mock('@queries/app/global', () => ({
    getTabletPanelHidden: jest.fn(async () => false),
}));

const makeWrapper = (isTablet: boolean) => {
    const Wrapper = ({children}: {children: React.ReactNode}) => (
        <DeviceContext.Provider value={{isTablet, isSplit: false}}>
            {children}
        </DeviceContext.Provider>
    );
    return Wrapper;
};

describe('tablet panel hooks', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        act(() => {
            TabletPanelStore.setHidden(false);
        });
        tabletPanelProgress.value = 1;
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('useTabletPanelHidden follows the store', () => {
        const {result} = renderHook(() => useTabletPanelHidden(), {wrapper: makeWrapper(true)});
        expect(result.current).toBe(false);

        act(() => {
            TabletPanelStore.toggle();
        });
        expect(result.current).toBe(true);
    });

    it('useToggleTabletPanel flips the stored choice', () => {
        const {result} = renderHook(() => ({
            toggle: useToggleTabletPanel(),
            hidden: useTabletPanelHidden(),
        }), {wrapper: makeWrapper(true)});

        act(() => {
            result.current.toggle();
        });
        expect(result.current.hidden).toBe(true);
    });

    it('collapses and gives the live width only on the tablet layout', () => {
        act(() => {
            TabletPanelStore.setHidden(true);
        });

        const tablet = renderHook(() => ({
            collapsed: useIsTabletPanelCollapsed(),
            width: useTabletSidebarWidth(),
        }), {wrapper: makeWrapper(true)});
        expect(tablet.result.current).toEqual({collapsed: true, width: 0});

        const phone = renderHook(() => ({
            collapsed: useIsTabletPanelCollapsed(),
            width: useTabletSidebarWidth(),
        }), {wrapper: makeWrapper(false)});
        expect(phone.result.current).toEqual({collapsed: false, width: TABLET_SIDEBAR_WIDTH});
    });

    it('animates the shared progress to 0 on hide and back to 1 on show', () => {
        renderHook(() => useTabletPanelAnimation(), {wrapper: makeWrapper(true)});
        expect(tabletPanelProgress.value).toBe(1);

        act(() => {
            TabletPanelStore.setHidden(true);
        });
        act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(tabletPanelProgress.value).toBe(0);

        act(() => {
            TabletPanelStore.setHidden(false);
        });
        act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(tabletPanelProgress.value).toBe(1);
    });

    it('restores the panel on fold and re-applies the choice on unfold', () => {
        act(() => {
            TabletPanelStore.setHidden(true);
        });

        let isTablet = true;
        const Wrapper = ({children}: {children: React.ReactNode}) => (
            <DeviceContext.Provider value={{isTablet, isSplit: false}}>
                {children}
            </DeviceContext.Provider>
        );
        const {rerender} = renderHook(() => useTabletPanelAnimation(), {wrapper: Wrapper});
        act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(tabletPanelProgress.value).toBe(0);

        // Fold: phone layout, panel fully shown at once, choice kept.
        isTablet = false;
        rerender({});
        expect(tabletPanelProgress.value).toBe(1);
        expect(TabletPanelStore.isHidden()).toBe(true);

        // Unfold: the last choice comes back.
        isTablet = true;
        rerender({});
        act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(tabletPanelProgress.value).toBe(0);
    });
});
