// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

import {TEAM_SIDEBAR_WIDTH} from '@constants/view';
import {tabletPanelProgress} from '@hooks/tablet_panel';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import TeamSidebar from './team_sidebar';

jest.mock('./team_list', () => 'TeamList');
jest.mock('./add_team', () => 'AddTeam');

describe('TeamSidebar tablet panel collapse', () => {
    afterEach(() => {
        tabletPanelProgress.value = 1;
    });

    it('takes the full rail width while the panel is shown', () => {
        tabletPanelProgress.value = 1;
        const {getByTestId} = renderWithIntlAndTheme(
            <TeamSidebar
                canJoinOtherTeams={false}
                hasMoreThanOneTeam={true}
            />,
        );
        expect(getByTestId('team_sidebar')).toHaveAnimatedStyle({width: TEAM_SIDEBAR_WIDTH});
    });

    it('collapses to zero width while the panel is hidden', () => {
        tabletPanelProgress.value = 0;
        const {getByTestId} = renderWithIntlAndTheme(
            <TeamSidebar
                canJoinOtherTeams={false}
                hasMoreThanOneTeam={true}
            />,
        );
        expect(getByTestId('team_sidebar')).toHaveAnimatedStyle({width: 0});
    });

    it('stays at zero with a single team, panel shown', () => {
        tabletPanelProgress.value = 1;
        const {getByTestId} = renderWithIntlAndTheme(
            <TeamSidebar
                canJoinOtherTeams={false}
                hasMoreThanOneTeam={false}
            />,
        );
        expect(getByTestId('team_sidebar')).toHaveAnimatedStyle({width: 0});
    });
});
