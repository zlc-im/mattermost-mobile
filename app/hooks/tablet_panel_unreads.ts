// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useEffect, useRef, useState} from 'react';

import {subscribeAllServers} from '@database/subscription/servers';
import {subscribeUnreadAndMentionsByServer, type UnreadObserverArgs} from '@database/subscription/unreads';

import type ServersModel from '@typings/database/models/app/servers';
import type {UnreadMessages, UnreadSubscription} from '@typings/database/subscriptions';

const NONE: UnreadMessages = {mentions: 0, unread: false};

/**
 * Unread and mention totals for one server, counted the way the team sidebar
 * and the server icon count them: muted channels (mark_unread = mention) add
 * neither mentions nor the unread flag; thread unreads and mentions are added.
 */
export function summarizeServerUnreads({myChannels, settings, threadMentionCount, threadUnreads}: UnreadObserverArgs): UnreadMessages {
    let mentions = 0;
    let unread = Boolean(threadUnreads);
    for (const myChannel of myChannels) {
        const isMuted = settings?.[myChannel.id]?.mark_unread === 'mention';
        mentions += isMuted ? 0 : myChannel.mentionsCount;
        unread = unread || (myChannel.isUnread && !isMuted);
    }
    return {mentions: mentions + threadMentionCount, unread};
}

export function sumUnreads(values: Iterable<UnreadMessages>): UnreadMessages {
    let mentions = 0;
    let unread = false;
    for (const value of values) {
        mentions += value.mentions;
        unread = unread || value.unread;
    }
    return {mentions, unread};
}

/**
 * Unreads and mentions across every signed-in server, including the current one:
 * everything the hidden tablet panel (team rail, channel list, server icon) would show.
 * Subscribes only while `enabled`, so a shown panel costs nothing.
 */
export function useTabletPanelUnreads(enabled: boolean): UnreadMessages {
    const [total, setTotal] = useState<UnreadMessages>(NONE);
    const subscriptions = useRef(new Map<string, UnreadSubscription>()).current;

    useEffect(() => {
        if (!enabled) {
            setTotal(NONE);
            return undefined;
        }

        const update = () => setTotal(sumUnreads(subscriptions.values()));

        const onServerUnreads = (serverUrl: string, args: UnreadObserverArgs) => {
            const entry = subscriptions.get(serverUrl);
            if (entry) {
                const {mentions, unread} = summarizeServerUnreads(args);
                entry.mentions = mentions;
                entry.unread = unread;
                update();
            }
        };

        const onServers = (servers: ServersModel[]) => {
            const active = new Set(servers.filter((s) => s.lastActiveAt).map((s) => s.url));
            for (const [url, entry] of [...subscriptions]) {
                if (!active.has(url)) {
                    entry.subscription?.unsubscribe();
                    subscriptions.delete(url);
                }
            }
            for (const url of active) {
                if (!subscriptions.has(url)) {
                    const entry: UnreadSubscription = {mentions: 0, unread: false};
                    subscriptions.set(url, entry);
                    entry.subscription = subscribeUnreadAndMentionsByServer(url, onServerUnreads);
                }
            }
            update();
        };

        const serversSubscription = subscribeAllServers(onServers);

        return () => {
            serversSubscription?.unsubscribe();
            subscriptions.forEach((entry) => entry.subscription?.unsubscribe());
            subscriptions.clear();
        };
    }, [enabled, subscriptions]);

    return total;
}
