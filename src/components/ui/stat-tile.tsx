import { StyleSheet, View } from 'react-native';

import { palette, radii, space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/** A figure on a brand-tinted tile: icon, value, and what it counts. Lay several out in a row. */
export function StatTile({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Icon name={icon} size={24} color="brand" />
      <AppText variant="metric" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="caption" color="textMuted" numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
    padding: space.md,
    borderRadius: radii.card,
    backgroundColor: palette.brandTint,
  },
});
