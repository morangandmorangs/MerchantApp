import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { space } from '@/constants/tokens';
import { otpErrorMessage, phoneOtpAvailable, sendOtp, type OtpChallenge } from '@/lib/phone-auth';

/**
 * Text-message code sign-in for a number the caller already collected. Sends the code, asks for it, then
 * hands the Firebase ID token to `onToken`, which talks to the backend. Hidden when OTP is not set up.
 */
export function PhoneOtpFlow({
  phone,
  label,
  disabled = false,
  onToken,
}: {
  /** 10-digit number, already validated by the caller. Null keeps the button off. */
  phone: string | null;
  label: string;
  disabled?: boolean;
  onToken: (idToken: string) => Promise<void>;
}) {
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!phoneOtpAvailable) return null;

  async function send() {
    if (!phone) return;
    setBusy(true);
    setError(null);
    try {
      setChallenge(await sendOtp(phone));
      setCode('');
    } catch (e) {
      setError(otpErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (!challenge) return;
    setBusy(true);
    setError(null);
    try {
      await onToken(await challenge.confirm(code));
      // The root layout swaps screens once the session changes, so there is nothing to reset on success.
    } catch (e) {
      const firebase = typeof e === 'object' && e !== null && 'code' in e && String((e as { code: unknown }).code).startsWith('auth/');
      setError(firebase ? otpErrorMessage(e) : e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      {challenge ? (
        <>
          <AppText variant="caption" color="textMuted">
            Enter the 6-digit code we texted to {phone}.
          </AppText>
          <TextField label="Text message code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="sms-otp" maxLength={6} />
          <Button label="Verify and continue" loading={busy} disabled={disabled || code.trim().length !== 6} onPress={() => void verify()} />
          <Button label="Use a different number" variant="secondary" disabled={busy} onPress={() => { setChallenge(null); setError(null); }} />
        </>
      ) : (
        <Button label={label} variant="secondary" loading={busy} disabled={disabled || phone === null} onPress={() => void send()} />
      )}
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
});
