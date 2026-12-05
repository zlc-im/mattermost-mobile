// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {BehaviorSubject} from 'rxjs';

import {storeTabletPanelHidden} from '@actions/app/global';
import {getTabletPanelHidden} from '@queries/app/global';
import {logError} from '@utils/log';

/**
 * Whether the user has hidden the tablet side panel (team rail + channel list).
 *
 * The value is the user's choice only: it applies while the tablet layout is shown.
 * When the device folds into the phone layout the choice is ignored, and it is
 * applied again on unfold. The choice is stored per device in the app database.
 */
export class TabletPanelStoreSingleton {
    private subject = new BehaviorSubject<boolean>(false);
    private hydration: Promise<void> | undefined;
    private changedByUser = false;

    /**
     * Load the stored choice once. A toggle that happens before the stored value
     * arrives wins over the stored value.
     */
    hydrate = () => {
        if (!this.hydration) {
            this.hydration = (async () => {
                try {
                    const hidden = await getTabletPanelHidden();
                    if (!this.changedByUser) {
                        this.subject.next(hidden);
                    }
                } catch (error) {
                    logError('TabletPanelStore hydrate', error);
                }
            })();
        }
        return this.hydration;
    };

    isHidden = () => this.subject.value;

    setHidden = (hidden: boolean) => {
        this.changedByUser = true;
        if (this.subject.value === hidden) {
            return;
        }
        this.subject.next(hidden);
        storeTabletPanelHidden(hidden);
    };

    toggle = () => {
        this.setHidden(!this.subject.value);
    };

    observe = () => this.subject.asObservable();
}

const TabletPanelStore = new TabletPanelStoreSingleton();
export default TabletPanelStore;
