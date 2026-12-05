// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect} from 'react';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';

import {TEAM_SIDEBAR_WIDTH} from '@constants/view';
import {useTheme} from '@context/theme';
import {tabletPanelProgress} from '@hooks/tablet_panel';
import {makeStyleSheetFromTheme} from '@utils/theme';

import AddTeam from './add_team';
import TeamList from './team_list';

type Props = {
    iconPad?: boolean;
    canJoinOtherTeams: boolean;
    hasMoreThanOneTeam: boolean;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        container: {
            width: TEAM_SIDEBAR_WIDTH,
            height: '100%',
            overflow: 'hidden',
            backgroundColor: theme.sidebarBg,
            paddingTop: 10,
        },
        listContainer: {
            backgroundColor: theme.sidebarHeaderBg,
            borderTopRightRadius: 12,
            flex: 1,
        },
        iconMargin: {
            marginTop: 44,
        },
    };
});

export default function TeamSidebar({iconPad, canJoinOtherTeams, hasMoreThanOneTeam}: Props) {
    const initialWidth = hasMoreThanOneTeam ? TEAM_SIDEBAR_WIDTH : 0;
    const width = useSharedValue(initialWidth);
    const marginTop = useSharedValue(iconPad ? 44 : 0);
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    // The rail's own width (teams shown or not) times the shared tablet panel
    // progress, so hiding the panel collapses the rail with the channel list.
    const transform = useAnimatedStyle(() => {
        return {
            width: width.value * tabletPanelProgress.value,
        };
    }, []);

    const serverStyle = useAnimatedStyle(() => ({
        marginTop: withTiming(marginTop.value, {duration: 350}),
    }), []);

    useEffect(() => {
        marginTop.value = iconPad ? 44 : 0;
    }, [iconPad, marginTop]);

    useEffect(() => {
        width.value = withTiming(hasMoreThanOneTeam ? TEAM_SIDEBAR_WIDTH : 0, {duration: 350});

    // Update the shared value only when the hasMoreThanOneTeam changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasMoreThanOneTeam]);

    return (
        <Animated.View
            style={[styles.container, transform]}
            testID='team_sidebar'
        >
            <Animated.View style={[styles.listContainer, serverStyle]}>
                <TeamList testID='team_sidebar.team_list'/>
                {canJoinOtherTeams && (
                    <AddTeam/>
                )}
            </Animated.View>
        </Animated.View>
    );
}
