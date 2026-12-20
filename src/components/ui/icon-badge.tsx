import { StyleSheet, View } from 'react-native';

import { palette, radii, type PaletteColor } from '@/constants/tokens';

import { Icon, type IconName } from './icon';

export type Tone = 'brand' | 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'onBrand';

const tones: Record<Tone, { bg: PaletteColor; fg: PaletteColor }> = {
  brand: { bg: 'brandTint', fg: 'brand' },
  accent: { bg: 'accentTint', fg: 'accentInk' },
  info: { bg: 'infoTint', fg: 'info' },
  success: { bg: 'successTint', fg: 'success' },
  warning: { bg: 'warningTint', fg: 'warning' },
  danger: { bg: 'dangerTint', fg: 'danger' },
  neutral: { bg: 'neutralTint', fg: 'textMuted' },
  onBrand: { bg: 'onBrandSubtle', fg: 'onBrand' },
};

/** An icon on a tinted tile, to give a row or a figure something to look at. */
export function IconBadge({
  name,
  tone = 'brand',
  size = 40,
  round = false,
}: {
  name: IconName;
  tone?: Tone;
  size?: number;
  round?: boolean;
}) {
  const t = tones[tone];
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, backgroundColor: palette[t.bg], borderRadius: round ? radii.full : radii.tile },
      ]}>
      <Icon name={name} size={Math.round(size * 0.5)} color={t.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
});
