import { Pressable, StyleSheet, View } from 'react-native';

import { palette, radii, shadows, space } from '@/constants/tokens';

import { AppText } from './app-text';

export type Segment<K extends string> = { key: K; label: string; count?: number };

/** A row of tabs on a sunken track; the chosen one is raised and shows its count in brand colour. */
export function Segmented<K extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<K>[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {segments.map((s) => {
        const selected = s.key === value;
        return (
          <Pressable
            key={s.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={s.count != null ? `${s.label}, ${s.count}` : s.label}
            onPress={() => onChange(s.key)}
            className="active:opacity-70"
            style={[styles.segment, selected && styles.selected]}>
            <AppText variant="captionBold" color={selected ? 'text' : 'textMuted'} numberOfLines={1}>
              {s.label}
            </AppText>
            {s.count != null ? (
              <View style={[styles.count, selected && styles.countSelected]}>
                <AppText variant="pill" color={selected ? 'onBrand' : 'textMuted'}>
                  {s.count}
                </AppText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: space.xs,
    gap: space.xs,
    borderRadius: radii.control + space.xs,
    backgroundColor: palette.neutralTint,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radii.control,
    paddingHorizontal: space.sm,
  },
  selected: { backgroundColor: palette.surface, ...shadows.card },
  count: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radii.full,
    backgroundColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countSelected: { backgroundColor: palette.brand },
});
