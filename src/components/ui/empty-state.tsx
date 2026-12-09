import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Card } from './card';
import type { IconName } from './icon';
import { IconBadge, type Tone } from './icon-badge';

/** What a list shows when it has nothing in it: an icon, a line saying so, and what happens next. */
export function EmptyState({
  icon,
  title,
  body,
  tone = 'neutral',
  children,
}: {
  icon: IconName;
  title: string;
  body: string;
  tone?: Tone;
  /** An action, such as a button. */
  children?: ReactNode;
}) {
  return (
    <Card style={styles.card}>
      <IconBadge name={icon} tone={tone} size={56} round />
      <View style={styles.text}>
        <AppText variant="cardTitle" style={styles.center}>
          {title}
        </AppText>
        <AppText variant="caption" color="textMuted" style={styles.center}>
          {body}
        </AppText>
      </View>
      {children ? <View style={styles.action}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: space.xl },
  text: { gap: space.xs, alignItems: 'center', maxWidth: 300 },
  center: { textAlign: 'center' },
  action: { alignSelf: 'stretch', marginTop: space.xs },
});
