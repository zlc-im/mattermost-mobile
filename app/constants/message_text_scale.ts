// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

/** Message text sizes offered in Settings > Display, in percent of the normal size. */
export const MESSAGE_TEXT_SCALES = [100, 115, 130, 150, 175] as const;

export type MessageTextScale = typeof MESSAGE_TEXT_SCALES[number];

export const DEFAULT_MESSAGE_TEXT_SCALE: MessageTextScale = 100;

export function isMessageTextScale(value: unknown): value is MessageTextScale {
    return typeof value === 'number' && (MESSAGE_TEXT_SCALES as readonly number[]).includes(value);
}
