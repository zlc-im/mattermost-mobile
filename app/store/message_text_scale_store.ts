// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {BehaviorSubject} from 'rxjs';

import {storeMessageTextScale} from '@actions/app/global';
import {DEFAULT_MESSAGE_TEXT_SCALE, isMessageTextScale, type MessageTextScale} from '@constants/message_text_scale';
import {getMessageTextScale} from '@queries/app/global';
import {logError} from '@utils/log';

/**
 * The size of message text in posts, in percent (100 = normal).
 * Stored per device in the app database, like the tablet panel choice.
 */
export class MessageTextScaleStoreSingleton {
    private subject = new BehaviorSubject<MessageTextScale>(DEFAULT_MESSAGE_TEXT_SCALE);
    private hydration: Promise<void> | undefined;
    private changedByUser = false;

    /**
     * Load the stored size once. A change made before the stored value arrives
     * wins over the stored value.
     */
    hydrate = () => {
        if (!this.hydration) {
            this.hydration = (async () => {
                try {
                    const scale = await getMessageTextScale();
                    if (!this.changedByUser) {
                        this.subject.next(scale);
                    }
                } catch (error) {
                    logError('MessageTextScaleStore hydrate', error);
                }
            })();
        }
        return this.hydration;
    };

    getScale = () => this.subject.value;

    setScale = (scale: number) => {
        if (!isMessageTextScale(scale)) {
            return;
        }
        this.changedByUser = true;
        if (this.subject.value === scale) {
            return;
        }
        this.subject.next(scale);
        storeMessageTextScale(scale);
    };

    observe = () => this.subject.asObservable();
}

const MessageTextScaleStore = new MessageTextScaleStoreSingleton();
export default MessageTextScaleStore;
