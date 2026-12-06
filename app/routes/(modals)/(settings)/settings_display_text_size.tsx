// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useIntl} from 'react-intl';

import {useTheme} from '@context/theme';
import {getHeaderOptions, useNavigationHeader} from '@hooks/navigation_header';
import SettingsDisplayTextSizeScreen from '@screens/settings/display_text_size';

export default function SettingsDisplayTextSizeRoute() {
    const intl = useIntl();
    const theme = useTheme();

    useNavigationHeader({
        showWhenPushed: true,
        headerOptions: {
            headerTitle: intl.formatMessage({id: 'mobile.display_settings.textSize', defaultMessage: 'Message text size'}),
            ...getHeaderOptions(theme),
        },
    });

    return (<SettingsDisplayTextSizeScreen/>);
}
