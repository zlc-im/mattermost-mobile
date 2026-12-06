// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {defineMessage, useIntl} from 'react-intl';

import SettingBlock from '@components/settings/block';
import SettingContainer from '@components/settings/container';
import SettingOption from '@components/settings/option';
import SettingSeparator from '@components/settings/separator';
import {Screens} from '@constants';
import {DEFAULT_MESSAGE_TEXT_SCALE, MESSAGE_TEXT_SCALES} from '@constants/message_text_scale';
import useAndroidHardwareBackHandler from '@hooks/android_back_handler';
import {useMessageTextScale, useSetMessageTextScale} from '@hooks/message_text_scale';
import {navigateBack} from '@screens/navigation';

export const textSizeLabel = defineMessage({
    id: 'settings_display.text_size.percent',
    defaultMessage: '{percent}%',
});

const defaultDescription = defineMessage({
    id: 'settings_display.text_size.default',
    defaultMessage: 'Default',
});

/**
 * Picks the size of message text in posts. The choice applies at once and is
 * stored on this device only.
 */
const DisplayTextSize = () => {
    const intl = useIntl();
    const scale = useMessageTextScale();
    const setScale = useSetMessageTextScale();

    const onSelect = useCallback((value: string) => {
        setScale(Number(value));
    }, [setScale]);

    useAndroidHardwareBackHandler(Screens.SETTINGS_DISPLAY_TEXT_SIZE, navigateBack);

    return (
        <SettingContainer testID='text_size_display_settings'>
            <SettingBlock disableHeader={true}>
                {MESSAGE_TEXT_SCALES.map((option) => (
                    <React.Fragment key={option}>
                        <SettingOption
                            action={onSelect}
                            label={intl.formatMessage(textSizeLabel, {percent: option})}
                            description={option === DEFAULT_MESSAGE_TEXT_SCALE ? intl.formatMessage(defaultDescription) : undefined}
                            selected={scale === option}
                            testID={`text_size_display_settings.${option}.option`}
                            type='select'
                            value={String(option)}
                        />
                        <SettingSeparator/>
                    </React.Fragment>
                ))}
            </SettingBlock>
        </SettingContainer>
    );
};

export default DisplayTextSize;
