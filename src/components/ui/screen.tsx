import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radii, shadows, space } from '@/constants/tokens';
import { useShop } from '@/hooks/use-shop';

import { AppText } from './app-text';
import { Icon } from './icon';

/**
 * A scrolling screen. `top` sits edge to edge above the padded content (the hero band); `footer` stays
 * pinned under the scroll view, for the one action a screen is about.
 */
export function Screen({ children, top, footer }: { children: ReactNode; top?: ReactNode; footer?: ReactNode }) {
  const { error } = useShop();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.scroll, footer ? null : styles.scrollEnd]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        {top}
        <View style={styles.content}>
          {error ? (
            <View style={styles.banner} accessibilityRole="alert">
              <Icon name="warning" size={18} color="danger" />
              <AppText variant="caption" color="danger" style={styles.bannerText}>
                {error}
              </AppText>
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: palette.bg },
  scroll: { paddingBottom: space.section },
  scrollEnd: { paddingBottom: space.section * 2 },
  content: { padding: space.gutter, gap: space.lg },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: palette.dangerTint,
    borderRadius: radii.control,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  bannerText: { flex: 1 },
  footer: {
    paddingHorizontal: space.gutter,
    paddingTop: space.md,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.hairline,
    ...shadows.bar,
  },
});
