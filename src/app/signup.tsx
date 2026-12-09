import { router } from 'expo-router';
import { useState } from 'react';
import { PhoneOtpFlow } from '@/components/phone-otp-flow';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AuthHeading, AuthHero } from '@/components/ui/hero';
import { Screen } from '@/components/ui/screen';
import { BusinessTypePicker } from '@/components/ui/business-type-picker';
import { TextField } from '@/components/ui/text-field';
import type { BusinessType } from '@/data/business-types';
import { googleConfigured, useGoogleSignIn } from '@/data/google-auth';
import { register, signInWithGoogle, signInWithPhone } from '@/data/session';

const PHONE = /^[6-9]\d{9}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

/** Step 1 of 2. Step 2 (documents) is shown on the account screen once the session exists. */
export default function SignupScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessTypes, setBusinessTypes] = useState<BusinessType[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleSignIn();

  const phoneOk = PHONE.test(phone.trim());
  const emailReady = name.trim() !== '' && phoneOk && EMAIL.test(email.trim()) && password.length >= 6 && businessTypes.length > 0;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <Screen top={<AuthHero icon="store" title="Local Mart Merchant" />}>
      <AuthHeading
        title="Create your shop account"
        subtitle="Step 1 of 2: your details. Next you upload documents, and we review them before you can sell."
      />
      <Card>
        <BusinessTypePicker value={businessTypes} onChange={setBusinessTypes} />
      </Card>
      <Card>
        <TextField label="Your name" icon="user" value={name} onChangeText={setName} autoCapitalize="words" />
        <TextField label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} autoComplete="tel" prefix="+91" placeholder="10 digits" />
        <TextField label="Email" icon="mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
        <TextField label="Password" icon="lock" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" hint="6 or more characters" />

        {error ? (
          <AppText variant="caption" color="danger" accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}

        <Button
          label="Continue"
          icon="arrow-right"
          size="lg"
          loading={busy}
          disabled={!emailReady}
          onPress={() =>
            void run(() => register({ name: name.trim(), email: email.trim(), password, phoneNumber: phone.trim(), businessTypes }))
          }
        />
      </Card>
      <PhoneOtpFlow
        phone={phoneOk ? phone.trim() : null}
        label="Sign up with a text-message code (fill in the details above)"
        disabled={busy || !phoneOk || name.trim() === '' || businessTypes.length === 0}
        onToken={(idToken) => signInWithPhone(idToken, name.trim(), businessTypes)}
      />
      {googleConfigured ? (
        <Button
          label="Sign up with Google (choose what you sell and enter your phone above)"
          variant="secondary"
          disabled={busy || !google.ready || !phoneOk || businessTypes.length === 0}
          onPress={() =>
            void run(async () => {
              const idToken = await google.getFirebaseIdToken();
              if (!idToken) throw new Error('Google sign-in was cancelled.');
              await signInWithGoogle(idToken, phone.trim(), businessTypes);
            })
          }
        />
      ) : null}
      <Button label="I already have an account" variant="ghost" disabled={busy} onPress={() => router.back()} />
    </Screen>
  );
}
