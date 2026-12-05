// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useCallback, useEffect, useState} from 'react';
import {makeMutable, withTiming} from 'react-native-reanimated';

import {TABLET_SIDEBAR_WIDTH} from '@constants/view';
import {useIsTablet} from '@hooks/device';
import TabletPanelStore from '@store/tablet_panel_store';

export const TABLET_PANEL_ANIMATION_DURATION = 350;

/**
 * One animation for the whole tablet side panel: 1 = shown, 0 = hidden.
 * The team rail, the channel list and the server icon all read this value,
 * so they collapse and expand together.
 */
export const tabletPanelProgress = makeMutable(1);

/** The stored choice, whatever the current layout. */
export function useTabletPanelHidden() {
    const [hidden, setHidden] = useState(TabletPanelStore.isHidden);

    useEffect(() => {
        const subscription = TabletPanelStore.observe().subscribe(setHidden);
        return () => subscription.unsubscribe();
    }, []);

    return hidden;
}

/** True only when the tablet layout is shown and the user has hidden the panel. */
export function useIsTabletPanelCollapsed() {
    const isTablet = useIsTablet();
    const hidden = useTabletPanelHidden();
    return isTablet && hidden;
}

/** The width the side panel takes right now: 0 while collapsed, TABLET_SIDEBAR_WIDTH otherwise. */
export function useTabletSidebarWidth() {
    return useIsTabletPanelCollapsed() ? 0 : TABLET_SIDEBAR_WIDTH;
}

export function useToggleTabletPanel() {
    return useCallback(() => TabletPanelStore.toggle(), []);
}

/**
 * Drives the shared panel animation. Mount once, in the home screen.
 * Loads the stored choice, animates on toggle, and snaps back to shown
 * (no animation) when the device leaves the tablet layout, so the phone
 * layout is never affected.
 */
export function useTabletPanelAnimation() {
    const isTablet = useIsTablet();
    const collapsed = useIsTabletPanelCollapsed();

    useEffect(() => {
        TabletPanelStore.hydrate();
    }, []);

    useEffect(() => {
        if (!isTablet) {
            tabletPanelProgress.value = 1;
            return;
        }
        tabletPanelProgress.value = withTiming(collapsed ? 0 : 1, {duration: TABLET_PANEL_ANIMATION_DURATION});
    }, [isTablet, collapsed]);

    return tabletPanelProgress;
}
