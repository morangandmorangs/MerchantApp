import { Pressable, StyleSheet, View } from 'react-native';

import { palette, radii, sizes, space } from '@/constants/tokens';
import { BUSINESS_TYPES, type BusinessType } from '@/data/business-types';

import { AppText } from './app-text';
import { Icon } from './icon';

/** Any number of business types, as wrapping toggle chips. */
export function BusinessTypePicker({ value, onChange }: { value: BusinessType[]; onChange: (next: BusinessType[]) => void }) {
  return (
    <View style={styles.wrap} accessibilityRole="menu">
      <AppText variant="label" color="textMuted">
        What do you sell? Pick all that apply.
      </AppText>
      <View style={styles.chips}>
        {BUSINESS_TYPES.map((t) => {
          const selected = value.includes(t.value);
          return (
            <Pressable
              key={t.value}
              onPress={() => onChange(selected ? value.filter((v) => v !== t.value) : [...value, t.value])}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              className="active:opacity-70"
              style={[styles.chip, selected && styles.chipSelected]}>
              {selected ? <Icon name="check" size={14} color="onBrand" strokeWidth={2.6} /> : null}
              <AppText variant="label" color={selected ? 'onBrand' : 'text'}>
                {t.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  chipSelected: { backgroundColor: palette.brand, borderColor: palette.brand },
});
