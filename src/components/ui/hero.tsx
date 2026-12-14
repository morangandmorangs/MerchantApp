import { Link, useIsFocused, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radii, sizes, space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/**
 * The brand-coloured band at the top of the tabs and the sign-in screens. It draws under the status bar,
 * so the screen using it hides its navigation header, and it turns the status bar light while its screen
 * is in view. `overlap` adds room at the bottom for a card pulled up over the band's edge.
 */
export function Hero({ children, overlap = 0, art }: { children: ReactNode; overlap?: number; art?: ImageSourcePropType }) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <View style={[styles.hero, { paddingTop: insets.top + space.lg, paddingBottom: space.xl + overlap }]}>
      {focused ? <StatusBar style="light" /> : null}
      {/* Two soft rings, for depth. */}
      <View style={[styles.ring, styles.ringLarge]} />
      <View style={[styles.ring, styles.ringSmall]} />
      {/* Transparent artwork on the right, behind the content. Decorative, so hidden from screen readers. */}
      {art ? <Image source={art} style={styles.art} resizeMode="contain" accessible={false} /> : null}
      {children}
    </View>
  );
}

/** The app's name across the top of the home band, with round buttons on the right and a rule beneath. */
export function BrandBar({ icon, title, children }: { icon: IconName; title: string; children?: ReactNode }) {
  return (
    <View style={styles.bar}>
      <Icon name={icon} size={24} color="onBrand" />
      <View style={styles.barRule} />
      <AppText variant="cardTitle" color="onBrand" numberOfLines={1} style={styles.barTitle}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** A round button on the band that opens another screen. `dot` marks something waiting there. */
export function HeroButton({ icon, label, href, dot = false }: { icon: IconName; label: string; href: Href; dot?: boolean }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={label} className="active:opacity-70" style={styles.heroButton}>
        <Icon name={icon} size={22} color="onBrand" />
        {dot ? <View style={styles.heroDot} /> : null}
      </Pressable>
    </Link>
  );
}

/** A tab's band: its title, one line under it, and something on the right such as a switch. */
export function PageHero({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <Hero>
      <View style={styles.page}>
        <View style={styles.pageText}>
          <AppText variant="hero" color="onBrand" accessibilityRole="header" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color="onBrandMuted" numberOfLines={2}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {right}
      </View>
    </Hero>
  );
}

/** The sign-in header: the app's mark and its name, side by side. The screen's own heading goes below it. */
export function AuthHero({ icon, title }: { icon: IconName; title: string }) {
  return (
    <Hero>
      <View style={styles.brand}>
        <View style={styles.mark}>
          <Icon name={icon} size={26} color="accentInk" />
        </View>
        <View style={styles.rule} />
        <AppText variant="h2" color="onBrand" style={styles.brandName}>
          {title}
        </AppText>
      </View>
    </Hero>
  );
}

/** The heading under the sign-in header: what this screen is for, and one line about it. */
export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <AppText variant="display" color="brandDeep" accessibilityRole="header" style={styles.center}>
        {title}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.center}>
        {subtitle}
      </AppText>
    </View>
  );
}

/** A figure on the hero band: icon, value, and what it counts. */
export function HeroStat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={18} color="onBrandMuted" />
      <AppText variant="cardTitle" color="onBrand" numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="label" color="onBrandMuted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: palette.brandDeep,
    paddingHorizontal: space.gutter,
    gap: space.lg,
    borderBottomLeftRadius: radii.sheet,
    borderBottomRightRadius: radii.sheet,
    overflow: 'hidden',
  },
  // At the right edge, with its foot just above the sheet that overlaps the band's bottom.
  art: { position: 'absolute', right: -space.md, bottom: radii.sheet - space.sm, width: 210, height: 140 },
  ring: { position: 'absolute', borderRadius: radii.full, backgroundColor: palette.onBrandFaint },
  ringLarge: { width: 260, height: 260, top: -90, right: -80 },
  ringSmall: { width: 140, height: 140, bottom: -60, left: -40 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingBottom: space.md,
    borderBottomWidth: 1,
    borderBottomColor: palette.onBrandSubtle,
  },
  barRule: { width: 1, height: 24, backgroundColor: palette.onBrandSubtle },
  barTitle: { flex: 1, minWidth: 0 },
  heroButton: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radii.full,
    backgroundColor: palette.onBrandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: radii.full,
    backgroundColor: palette.danger,
    borderWidth: 1.5,
    borderColor: palette.brandDeep,
  },
  page: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pageText: { flex: 1, minWidth: 0, gap: space.xxs },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
    paddingVertical: space.sm,
  },
  mark: {
    width: 52,
    height: 52,
    borderRadius: radii.control,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rule: { width: 1, alignSelf: 'stretch', marginVertical: space.xs, backgroundColor: palette.onBrandSubtle },
  brandName: { flexShrink: 1 },
  heading: { gap: space.xs, paddingTop: space.md, paddingBottom: space.sm },
  center: { textAlign: 'center' },
  stat: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.onBrandSubtle,
  },
});
