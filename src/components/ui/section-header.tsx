import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { palette, radii, sizes, space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon } from './icon';

/** A section title, with an optional count bubble and something on the right (a `SectionLink`, a chip). */
export function SectionHeader({ title, count, right }: { title: string; count?: number; right?: ReactNode }) {
  return (
    <View style={styles.row}>
      <AppText variant="h2" accessibilityRole="header">
        {title}
      </AppText>
      {count != null && count > 0 ? (
        <View style={styles.count}>
          <AppText variant="pill" color="onBrand">
            {count}
          </AppText>
        </View>
      ) : null}
      <View style={styles.fill} />
      {right}
    </View>
  );
}

/** "View all →" on the right of a section header: opens the screen with the whole list. */
export function SectionLink({ label, href }: { label: string; href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" className="active:opacity-60" style={styles.link}>
        <AppText variant="bodyBold" color="brand">
          {label}
        </AppText>
        <Icon name="arrow-right" size={18} color="brand" strokeWidth={2.2} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs },
  count: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: radii.full,
    backgroundColor: palette.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: { flex: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: sizes.touch },
});
