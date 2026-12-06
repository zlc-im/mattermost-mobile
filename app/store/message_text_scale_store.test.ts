// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {storeGlobal} from '@actions/app/global';
import {GLOBAL_IDENTIFIERS} from '@constants/database';
import DatabaseManager from '@database/manager';
import {getMessageTextScale} from '@queries/app/global';

import {MessageTextScaleStoreSingleton} from './message_text_scale_store';

const serverUrl = 'message-text-scale.test.com';

jest.mock('@utils/log', () => ({
    logError: jest.fn(),
}));

describe('MessageTextScaleStore', () => {
    beforeEach(async () => {
        await DatabaseManager.init([serverUrl]);
    });

    afterEach(async () => {
        await DatabaseManager.destroyServerDatabase(serverUrl);
    });

    it('starts at 100 %', () => {
        const store = new MessageTextScaleStoreSingleton();
        expect(store.getScale()).toBe(100);
    });

    it('hydrates to 100 % when nothing is stored', async () => {
        const store = new MessageTextScaleStoreSingleton();
        await store.hydrate();
        expect(store.getScale()).toBe(100);
    });

    it('notifies subscribers and ignores sizes that are not offered', () => {
        const store = new MessageTextScaleStoreSingleton();
        const seen: number[] = [];
        const sub = store.observe().subscribe((v) => seen.push(v));

        store.setScale(150);
        store.setScale(150);
        store.setScale(120);
        store.setScale(100);
        sub.unsubscribe();

        expect(seen).toEqual([100, 150, 100]);
    });

    it('persists the size so a new store (app restart) restores it', async () => {
        const first = new MessageTextScaleStoreSingleton();
        first.setScale(175);
        await waitForStored(175);

        const afterRestart = new MessageTextScaleStoreSingleton();
        expect(afterRestart.getScale()).toBe(100);
        await afterRestart.hydrate();
        expect(afterRestart.getScale()).toBe(175);

        afterRestart.setScale(115);
        await waitForStored(115);

        const secondRestart = new MessageTextScaleStoreSingleton();
        await secondRestart.hydrate();
        expect(secondRestart.getScale()).toBe(115);
    });

    it('falls back to 100 % when the stored value is not an offered size', async () => {
        await storeGlobal(GLOBAL_IDENTIFIERS.MESSAGE_TEXT_SCALE, 999, false);
        expect(await getMessageTextScale()).toBe(100);

        const store = new MessageTextScaleStoreSingleton();
        await store.hydrate();
        expect(store.getScale()).toBe(100);
    });

    it('lets a change made before hydration finishes win over the stored value', async () => {
        const first = new MessageTextScaleStoreSingleton();
        first.setScale(130);
        await waitForStored(130);

        const store = new MessageTextScaleStoreSingleton();
        const hydration = store.hydrate();
        store.setScale(150);
        await hydration;

        expect(store.getScale()).toBe(150);
    });

    it('hydrates only once', async () => {
        const store = new MessageTextScaleStoreSingleton();
        const a = store.hydrate();
        const b = store.hydrate();
        expect(a).toBe(b);
        await a;
    });
});

async function waitForStored(expected: number) {
    for (let i = 0; i < 50; i++) {
        // eslint-disable-next-line no-await-in-loop
        if (await getMessageTextScale() === expected) {
            return;
        }
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`stored value never became ${expected}`);
}
