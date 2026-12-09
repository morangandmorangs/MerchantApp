import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PhoneOtpFlow } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Divider } from '@/components/ui/divider';
import { AuthHeading, AuthHero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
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

export default function LoginScreen() {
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
    <Screen top={<AuthHero icon="store" title="Local Mart Merchant" />}>
      <AuthHeading title="Welcome back" subtitle="Manage your shop on Local Mart." />
      <Card>
        <TextField
          label="Email"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          placeholder="shop@example.com"
        />
        <TextField label="Password" icon="lock" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" />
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
          label="Sign in"
          size="lg"
          onPress={() => void run(() => signIn(email.trim(), password))}
          loading={busy}
          disabled={email.trim() === '' || password === ''}
        />
      </Card>

      {phoneOtpAvailable ? (
        <>
          <Divider label="or use your phone" />
          <Card>
            <TextField label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digits" />
            <PhoneOtpFlow phone={phoneOk ? phone.trim() : null} label="Text me a code" disabled={busy} onToken={(idToken) => signInWithPhone(idToken)} />
          </Card>
        </>
      ) : null}
      {googleConfigured ? (
        <Button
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
      <AppText variant="body" color="textMuted" style={styles.newHere}>
        New to Local Mart?
      </AppText>
      <Button label="Create a shop account" variant="tonal" leadingIcon="store" size="lg" disabled={busy} onPress={() => router.push('/signup')} />

      <View style={styles.tagline}>
        <Icon name="sprout" size={28} color="brand" />
        <AppText variant="caption" color="textMuted" style={styles.center}>
          Your local business, growing with Local Mart.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  forgot: { alignSelf: 'flex-end', minHeight: sizes.touch, justifyContent: 'center', marginVertical: -space.xs },
  help: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.infoTint,
  },
  helpText: { flex: 1 },
  newHere: { textAlign: 'center', marginTop: space.sm, marginBottom: -space.sm },
  tagline: { alignItems: 'center', gap: space.sm, marginTop: space.section },
});
