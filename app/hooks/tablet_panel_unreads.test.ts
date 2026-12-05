// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {summarizeServerUnreads, sumUnreads} from './tablet_panel_unreads';

import type MyChannelModel from '@typings/database/models/servers/my_channel';

const channel = (id: string, mentionsCount: number, isUnread: boolean) => ({id, mentionsCount, isUnread} as MyChannelModel);

describe('tablet panel unreads', () => {
    it('adds channel and thread mentions and flags unreads', () => {
        expect(summarizeServerUnreads({
            myChannels: [channel('a', 2, true), channel('b', 0, false)],
            threadMentionCount: 1,
        })).toEqual({mentions: 3, unread: true});
    });

    it('ignores muted channels for both mentions and the unread flag', () => {
        expect(summarizeServerUnreads({
            myChannels: [channel('muted', 4, true), channel('b', 0, false)],
            settings: {muted: {mark_unread: 'mention'}},
            threadMentionCount: 0,
        })).toEqual({mentions: 0, unread: false});
    });

    it('counts thread unreads as unread', () => {
        expect(summarizeServerUnreads({
            myChannels: [],
            threadUnreads: true,
            threadMentionCount: 0,
        })).toEqual({mentions: 0, unread: true});
    });

    it('sums servers', () => {
        expect(sumUnreads([
            {mentions: 1, unread: false},
            {mentions: 2, unread: true},
        ])).toEqual({mentions: 3, unread: true});
        expect(sumUnreads([])).toEqual({mentions: 0, unread: false});
    });
});
