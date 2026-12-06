// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useCallback, useEffect, useState} from 'react';

import MessageTextScaleStore from '@store/message_text_scale_store';

/** The message text size in percent (100 = normal). Loads the stored value on first use. */
export function useMessageTextScale() {
    const [scale, setScale] = useState(MessageTextScaleStore.getScale);

    useEffect(() => {
        MessageTextScaleStore.hydrate();
        const subscription = MessageTextScaleStore.observe().subscribe(setScale);
        return () => subscription.unsubscribe();
    }, []);

    return scale;
}

/** The message text size as a multiplier (1 = normal). */
export function useMessageTextFactor() {
    return useMessageTextScale() / 100;
}

export function useSetMessageTextScale() {
    return useCallback((scale: number) => MessageTextScaleStore.setScale(scale), []);
}
