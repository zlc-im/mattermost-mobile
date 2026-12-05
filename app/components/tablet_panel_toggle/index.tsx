// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useMemo} from 'react';
import {useIntl} from 'react-intl';
import {Platform, StyleSheet, View} from 'react-native';

import Badge from '@components/badge';
import CompassIcon from '@components/compass_icon';
import TouchableWithFeedback from '@components/touchable_with_feedback';
import {useTheme} from '@context/theme';
import {useIsTablet} from '@hooks/device';
import {useTabletPanelHidden, useToggleTabletPanel} from '@hooks/tablet_panel';
import {useTabletPanelUnreads} from '@hooks/tablet_panel_unreads';

const hitSlop = {top: 20, bottom: 20, left: 20, right: 20};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        minWidth: 32,
    },
    badge: {
        left: 14,
        top: -6,
    },
    unread: {
        left: 18,
        top: -3,
    },
});

/**
 * Shows or hides the tablet side panel (team rail + channel list).
 * Renders nothing outside the tablet layout. While the panel is hidden it
 * carries a dot for unread messages, or the mention count.
 */
const TabletPanelToggle = () => {
    const isTablet = useIsTablet();
    const hidden = useTabletPanelHidden();
    const toggle = useToggleTabletPanel();
    const theme = useTheme();
    const intl = useIntl();
    const {mentions, unread} = useTabletPanelUnreads(isTablet && hidden);

    const showBadge = hidden && Boolean(mentions || unread);
    const count = mentions || (unread ? -1 : 0);
    const badgeStyle = useMemo(() => (count > -1 ? styles.badge : [styles.badge, styles.unread]), [count]);

    const accessibilityLabel = useMemo(() => {
        if (!hidden) {
            return intl.formatMessage({id: 'tablet_panel.hide', defaultMessage: 'Hide sidebar'});
        }
        if (mentions) {
            return intl.formatMessage({
                id: 'tablet_panel.show_with_mentions',
                defaultMessage: 'Show sidebar, {count, plural, one {# mention} other {# mentions}}',
            }, {count: mentions});
        }
        if (unread) {
            return intl.formatMessage({id: 'tablet_panel.show_with_unreads', defaultMessage: 'Show sidebar, unread messages'});
        }
        return intl.formatMessage({id: 'tablet_panel.show', defaultMessage: 'Show sidebar'});
    }, [hidden, intl, mentions, unread]);

    if (!isTablet) {
        return null;
    }

    return (
        <TouchableWithFeedback
            accessibilityLabel={accessibilityLabel}
            accessibilityRole='button'
            accessibilityState={{expanded: !hidden}}
            borderlessRipple={true}
            hitSlop={hitSlop}
            onPress={toggle}
            rippleRadius={20}
            testID='tablet_panel.toggle'
            type={Platform.select({android: 'native', default: 'opacity'})}
        >
            <View style={styles.container}>
                <CompassIcon
                    color={theme.sidebarHeaderTextColor}
                    name='dock-left'
                    size={24}
                />
                <Badge
                    backgroundColor={theme.mentionBg}
                    borderColor={theme.sidebarBg}
                    color={theme.mentionColor}
                    style={badgeStyle}
                    testID='tablet_panel.toggle.badge'
                    value={count}
                    visible={showBadge}
                />
            </View>
        </TouchableWithFeedback>
    );
};

export default TabletPanelToggle;
