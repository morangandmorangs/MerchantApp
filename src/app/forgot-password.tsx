import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { TextField } from "@/components/ui/text-field";
import { space } from "@/constants/tokens";
import { requestPasswordReset, resetPassword } from "@/data/session";

export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const sendCode = () =>
    run(async () => {
      await requestPasswordReset(email.trim());
      setSent(true);
    });

  const saveNewPassword = () =>
    run(async () => {
      await resetPassword({ email: email.trim(), code: code.trim(), newPassword: password });
      // Back on the sign-in screen, with the email still filled in from there.
      router.replace("/login");
    });

  return (
    <Screen>
      {sent ? (
        <View style={styles.form}>
          <AppText variant='body' color='textMuted'>
            If {email.trim()} has a Local Mart shop account, a 6-digit code is on its way. It works for 15 minutes.
          </AppText>
          <TextField
            label='Code'
            icon='lock'
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
            keyboardType='number-pad'
            maxLength={6}
            autoComplete='one-time-code'
            placeholder='6 digits'
          />
          <TextField
            label='New password'
            icon='lock'
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete='new-password'
            placeholder='At least 6 characters'
          />
          {error ? (
            <AppText variant='caption' color='danger' accessibilityRole='alert'>
              {error}
            </AppText>
          ) : null}
          <Button
            label='Change password'
            size='lg'
            loading={busy}
            disabled={code.trim().length !== 6 || password.length < 6}
            onPress={() => void saveNewPassword()}
          />
          <Button label='Send a new code' variant='ghost' disabled={busy} onPress={() => void sendCode()} />
        </View>
      ) : (
        <View style={styles.form}>
          <AppText variant='body' color='textMuted'>
            Enter your shop’s email and we’ll send you a code to set a new password.
          </AppText>
          <TextField
            label='Email address'
            icon='mail'
            value={email}
            onChangeText={setEmail}
            keyboardType='email-address'
            autoComplete='email'
            placeholder='shop@example.com'
          />
          {error ? (
            <AppText variant='caption' color='danger' accessibilityRole='alert'>
              {error}
            </AppText>
          ) : null}
          <Button label='Send code' size='lg' loading={busy} disabled={!email.includes("@")} onPress={() => void sendCode()} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
});
