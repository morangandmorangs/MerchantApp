import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PhoneOtpFlow } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Hero } from '@/components/ui/hero';
import { IconBadge } from '@/components/ui/icon-badge';
import { Icon, type IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { palette, radii, sizes, space } from '@/constants/tokens';
import { googleConfigured, useGoogleSignIn } from '@/data/google-auth';
import { signIn, signInWithGoogle, signInWithPhone } from '@/data/session';
import { phoneOtpAvailable } from '@/lib/phone-auth';

// The backend has no password reset yet. Google sign-in links to an account with the same email, so a
// shop whose email is a Google account can still get in.
const resetHelp = googleConfigured
  ? 'Passwords can’t be reset in the app yet. If your shop’s email is a Gmail or Google account, use Continue with Google below. Otherwise, ask Local Mart support to reset it.'
  : 'Passwords can’t be reset in the app yet. Ask Local Mart support to reset it for you.';

type Mode = 'email' | 'phone';

const modes: { key: Mode; label: string; icon: IconName }[] = [
  { key: 'email', label: 'Email', icon: 'mail' },
  { key: 'phone', label: 'Phone', icon: 'phone' },
];

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResetHelp, setShowResetHelp] = useState(false);
  const google = useGoogleSignIn();
  const phoneOk = /^[6-9]\d{9}$/.test(phone.trim());

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      // The root layout swaps to the app (or the review screen) once the session changes.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <Screen
      top={
        <View style={styles.top}>
          <Hero overlap={space.section + space.xl}>
            <View style={styles.brandRow}>
              <View style={styles.mark}>
                <Icon name="store" size={30} color="onBrand" />
              </View>
              <View style={styles.brandText}>
                <AppText variant="hero" color="onBrand">
                  Local Mart
                </AppText>
                <View style={styles.pill}>
                  <AppText variant="captionBold" color="onBrand">
                    Merchant
                  </AppText>
                </View>
              </View>
            </View>
            <View style={styles.art} pointerEvents="none">
              <Icon name="store" size={120} color="onBrandSubtle" strokeWidth={1.2} />
            </View>
          </Hero>

          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.heading}>
              <AppText variant="hero" style={styles.title} accessibilityRole="header">
                Welcome back 👋
              </AppText>
              <AppText variant="body" color="textMuted">
                Manage your shop, orders, and listings on LocalMart.
              </AppText>
            </View>

            {phoneOtpAvailable ? (
              <View style={styles.track} accessibilityRole="tablist">
                {modes.map((m) => {
                  const selected = m.key === mode;
                  return (
                    <Pressable
                      key={m.key}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setMode(m.key);
                        setError(null);
                      }}
                      className="active:opacity-70"
                      style={[styles.tab, selected && styles.tabSelected]}>
                      <Icon name={m.icon} size={20} color={selected ? 'brand' : 'textMuted'} />
                      <AppText variant="bodyBold" color={selected ? 'brand' : 'textMuted'}>
                        {m.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            {mode === 'email' || !phoneOtpAvailable ? (
              <View style={styles.form}>
                <TextField
                  pill
                  label="Email address"
                  icon="mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoComplete="email"
                  placeholder="shop@example.com"
                />
                <TextField
                  pill
                  label="Password"
                  icon="lock"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
                <Pressable
                  onPress={() => setShowResetHelp(!showResetHelp)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: showResetHelp }}
                  className="active:opacity-60"
                  style={styles.forgot}>
                  <AppText variant="captionBold" color="brand">
                    Forgot password?
                  </AppText>
                </Pressable>
                {showResetHelp ? (
                  <View style={styles.help}>
                    <Icon name="info" size={18} color="info" />
                    <AppText variant="caption" color="info" style={styles.helpText}>
                      {resetHelp}
                    </AppText>
                  </View>
                ) : null}
                {error ? (
                  <AppText variant="caption" color="danger" accessibilityRole="alert">
                    {error}
                  </AppText>
                ) : null}
                <Button
                  pill
                  label="Sign in"
                  icon="arrow-right"
                  size="lg"
                  onPress={() => void run(() => signIn(email.trim(), password))}
                  loading={busy}
                  disabled={email.trim() === '' || password === ''}
                />
                {phoneOtpAvailable ? (
                  <>
                    <Divider label="or continue with phone" />
                    <Button pill label="Text me a code" variant="tonal" leadingIcon="phone" size="lg" disabled={busy} onPress={() => setMode('phone')} />
                  </>
                ) : null}
              </View>
            ) : (
              <View style={styles.form}>
                <TextField pill label="Phone number" icon="phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digits" />
                <PhoneOtpFlow phone={phoneOk ? phone.trim() : null} label="Text me a code" disabled={busy} onToken={(idToken) => signInWithPhone(idToken)} />
                {error ? (
                  <AppText variant="caption" color="danger" accessibilityRole="alert">
                    {error}
                  </AppText>
                ) : null}
                <Divider label="or use your email" />
                <Button pill label="Sign in with email" variant="secondary" leadingIcon="mail" size="lg" disabled={busy} onPress={() => setMode('email')} />
              </View>
            )}

            {googleConfigured ? (
              <Button
                pill
                label="Continue with Google"
                variant="secondary"
                disabled={busy || !google.ready}
                onPress={() =>
                  void run(async () => {
                    const idToken = await google.getFirebaseIdToken();
                    if (!idToken) throw new Error('Google sign-in was cancelled.');
                    await signInWithGoogle(idToken);
                  })
                }
              />
            ) : null}

            <Pressable
              onPress={() => router.push('/signup')}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="New to Local Mart? Create a shop account"
              className="active:opacity-70"
              style={styles.create}>
              <IconBadge name="store" tone="brand" size={52} round />
              <View style={styles.createRule} />
              <View style={styles.createText}>
                <AppText variant="caption" color="textMuted">
                  New to LocalMart?
                </AppText>
                <AppText variant="cardTitle" color="brand">
                  Create a shop account
                </AppText>
              </View>
              <Icon name="chevron-right" size={22} color="brand" />
            </Pressable>
          </View>
        </View>
      }>
      {null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: palette.surface },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingVertical: space.sm },
  mark: {
    width: 64,
    height: 64,
    borderRadius: radii.card,
    backgroundColor: palette.brand,
    borderWidth: 1,
    borderColor: palette.onBrandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { gap: space.xs, alignItems: 'flex-start' },
  pill: { paddingHorizontal: space.md, paddingVertical: 3, borderRadius: radii.full, backgroundColor: palette.onBrandSubtle },
  art: { position: 'absolute', right: space.gutter, bottom: space.section + space.xl + space.lg },
  sheet: {
    marginTop: -radii.sheet,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: palette.surface,
    paddingHorizontal: space.gutter + space.xs,
    paddingTop: space.md,
    paddingBottom: space.section,
    gap: space.lg,
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: radii.full, backgroundColor: palette.border },
  title: { fontSize: 32, lineHeight: 38 },
  heading: { gap: space.sm, paddingTop: space.sm },
  track: { flexDirection: 'row', padding: space.xs, gap: space.xs, borderRadius: radii.full, backgroundColor: palette.bg },
  tab: {
    flex: 1,
    minHeight: sizes.touchLarge,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: radii.full,
  },
  tabSelected: { backgroundColor: palette.brandTint },
  form: { gap: space.lg },
  forgot: { alignSelf: 'flex-end', minHeight: sizes.touch, justifyContent: 'center', marginVertical: -space.sm },
  help: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.infoTint,
  },
  helpText: { flex: 1 },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.card + space.sm,
    backgroundColor: palette.brandTint,
  },
  createRule: { width: 1, alignSelf: 'stretch', marginVertical: space.xs, backgroundColor: palette.border },
  createText: { flex: 1, gap: 2 },
});
