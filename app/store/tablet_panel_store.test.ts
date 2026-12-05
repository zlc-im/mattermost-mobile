// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import DatabaseManager from '@database/manager';
import {getTabletPanelHidden} from '@queries/app/global';

import {TabletPanelStoreSingleton} from './tablet_panel_store';

const serverUrl = 'tablet-panel.test.com';

jest.mock('@utils/log', () => ({
    logError: jest.fn(),
}));

describe('TabletPanelStore', () => {
    beforeEach(async () => {
        await DatabaseManager.init([serverUrl]);
    });

    afterEach(async () => {
        await DatabaseManager.destroyServerDatabase(serverUrl);
    });

    it('starts shown', () => {
        const store = new TabletPanelStoreSingleton();
        expect(store.isHidden()).toBe(false);
    });

    it('toggles and notifies subscribers', () => {
        const store = new TabletPanelStoreSingleton();
        const seen: boolean[] = [];
        const sub = store.observe().subscribe((v) => seen.push(v));

        store.toggle();
        store.toggle();
        sub.unsubscribe();

        expect(seen).toEqual([false, true, false]);
    });

    it('does not notify when the value does not change', () => {
        const store = new TabletPanelStoreSingleton();
        const seen: boolean[] = [];
        const sub = store.observe().subscribe((v) => seen.push(v));

        store.setHidden(false);
        sub.unsubscribe();

        expect(seen).toEqual([false]);
    });

    it('persists the choice so a new store (app restart) restores it', async () => {
        const first = new TabletPanelStoreSingleton();
        first.setHidden(true);

        await waitForStored(true);

        const afterRestart = new TabletPanelStoreSingleton();
        expect(afterRestart.isHidden()).toBe(false);
        await afterRestart.hydrate();
        expect(afterRestart.isHidden()).toBe(true);

        afterRestart.setHidden(false);
        await waitForStored(false);

        const secondRestart = new TabletPanelStoreSingleton();
        await secondRestart.hydrate();
        expect(secondRestart.isHidden()).toBe(false);
    });

    it('lets a toggle made before hydration finishes win over the stored value', async () => {
        const first = new TabletPanelStoreSingleton();
        first.setHidden(true);
        await waitForStored(true);

        const store = new TabletPanelStoreSingleton();
        const hydration = store.hydrate();
        store.setHidden(false);
        await hydration;

        expect(store.isHidden()).toBe(false);
    });

    it('hydrates only once', async () => {
        const store = new TabletPanelStoreSingleton();
        const a = store.hydrate();
        const b = store.hydrate();
        expect(a).toBe(b);
        await a;
    });
});

async function waitForStored(expected: boolean) {
    for (let i = 0; i < 50; i++) {
        // eslint-disable-next-line no-await-in-loop
        if (await getTabletPanelHidden() === expected) {
            return;
        }
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`stored value never became ${expected}`);
}
