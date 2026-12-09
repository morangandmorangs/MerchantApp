import { StyleSheet, View } from 'react-native';

import { palette, radii, type PaletteColor } from '@/constants/tokens';

import { AppText } from './app-text';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

/** A person's initials in a circle. `onBrand` is for the hero band. */
export function Avatar({ name, size = 44, onBrand = false }: { name: string; size?: number; onBrand?: boolean }) {
  const bg: PaletteColor = onBrand ? 'accent' : 'brandTint';
  const fg: PaletteColor = onBrand ? 'accentInk' : 'brand';
  return (
    <View
      style={[styles.circle, { width: size, height: size, backgroundColor: palette[bg] }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      <AppText variant={size >= 64 ? 'hero' : 'bodyBold'} color={fg}>
        {initials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' },
});
