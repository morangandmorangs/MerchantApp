import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { PhoneOtpFlow } from "@/components/phone-otp-flow";
import { AppText } from "@/components/ui/app-text";
import { BusinessTypePicker } from "@/components/ui/business-type-picker";
import { Button } from "@/components/ui/button";
import { Hero } from "@/components/ui/hero";
import { Icon } from "@/components/ui/icon";
import { IconBadge } from "@/components/ui/icon-badge";
import { Screen } from "@/components/ui/screen";
import { TextField } from "@/components/ui/text-field";
import { palette, radii, space } from "@/constants/tokens";
import type { BusinessType } from "@/data/business-types";
import { googleConfigured, useGoogleSignIn } from "@/data/google-auth";
import { register, signInWithGoogle, signInWithPhone } from "@/data/session";
import { emailError, nameError, phoneDigits, phoneError } from "@/lib/validation";

const PHONE = /^[6-9]\d{9}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

/** Step 1 of 2. Step 2 (documents) is shown on the account screen once the session exists. */
export default function SignupScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessTypes, setBusinessTypes] = useState<BusinessType[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleSignIn();

  const phoneOk = PHONE.test(phone.trim());
  const emailReady =
    name.trim() !== "" &&
    nameError(name) === null &&
    phoneOk &&
    EMAIL.test(email.trim()) &&
    password.length >= 6 &&
    businessTypes.length > 0;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Something went wrong. Try again.",
      );
      setBusy(false);
    }
  }

  return (
    <Screen
      top={
        <View style={styles.top}>
          <Hero
            overlap={space.section + space.xl}
            art={require("../../assets/images/SignupMerchant.png")}
          >
            <View style={styles.brandText}>
              <AppText variant='hero' color='onBrand'>
                Local Mart
              </AppText>
              <View style={styles.pill}>
                <AppText variant='captionBold' color='onBrand'>
                  Merchant
                </AppText>
              </View>
            </View>
          </Hero>

          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.heading}>
              <AppText
                variant='hero'
                style={styles.title}
                accessibilityRole='header'
              >
                Create your shop account
              </AppText>
              <AppText variant='body' color='textMuted'>
                Step 1 of 2: your details. Next you upload documents, and we
                review them before you can sell.
              </AppText>
            </View>

            <BusinessTypePicker
              value={businessTypes}
              onChange={setBusinessTypes}
            />

            <View style={styles.form}>
              <TextField
                pill
                label='Your name'
                icon='user'
                value={name}
                onChangeText={setName}
                error={nameError(name)}
                maxLength={80}
                autoCapitalize='words'
                placeholder='Shop owner’s name'
              />
              <TextField
                pill
                label='Phone number'
                icon='phone'
                value={phone}
                onChangeText={(t) => setPhone(phoneDigits(t))}
                error={phoneError(phone)}
                keyboardType='phone-pad'
                maxLength={10}
                autoComplete='tel'
                prefix='+91'
                placeholder='10 digits'
              />
              <TextField
                pill
                label='Email address'
                icon='mail'
                value={email}
                onChangeText={setEmail}
                error={emailError(email)}
                keyboardType='email-address'
                autoComplete='email'
                placeholder='shop@example.com'
              />
              <TextField
                pill
                label='Password'
                icon='lock'
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete='new-password'
                placeholder='Create a password'
                hint='6 or more characters'
              />

              {error ? (
                <AppText
                  variant='caption'
                  color='danger'
                  accessibilityRole='alert'
                >
                  {error}
                </AppText>
              ) : null}

              <Button
                pill
                label='Continue'
                icon='arrow-right'
                size='lg'
                loading={busy}
                disabled={!emailReady}
                onPress={() =>
                  void run(() =>
                    register({
                      name: name.trim(),
                      email: email.trim(),
                      password,
                      phoneNumber: phone.trim(),
                      businessTypes,
                    }),
                  )
                }
              />
            </View>

            <PhoneOtpFlow
              phone={phoneOk ? phone.trim() : null}
              label='Sign up with OTP (fill in the details above)'
              disabled={
                busy ||
                !phoneOk ||
                name.trim() === "" ||
                businessTypes.length === 0
              }
              onToken={(idToken) =>
                signInWithPhone(idToken, name.trim(), businessTypes)
              }
            />
            {googleConfigured ? (
              <Button
                pill
                label='Sign up with Google (choose what you sell and enter your phone above)'
                variant='secondary'
                disabled={
                  busy ||
                  !google.ready ||
                  !phoneOk ||
                  businessTypes.length === 0
                }
                onPress={() =>
                  void run(async () => {
                    const idToken = await google.getFirebaseIdToken();
                    if (!idToken)
                      throw new Error("Google sign-in was cancelled.");
                    await signInWithGoogle(
                      idToken,
                      phone.trim(),
                      businessTypes,
                    );
                  })
                }
              />
            ) : null}

            <Pressable
              onPress={() => router.back()}
              disabled={busy}
              accessibilityRole='button'
              accessibilityLabel='Already have an account? Sign in'
              className='active:opacity-70'
              style={styles.signIn}
            >
              <IconBadge name='store' tone='brand' size={52} round />
              <View style={styles.signInRule} />
              <View style={styles.signInText}>
                <AppText variant='caption' color='textMuted'>
                  Already on LocalMart?
                </AppText>
                <AppText variant='cardTitle' color='brand'>
                  I already have an account
                </AppText>
              </View>
              <Icon name='chevron-right' size={22} color='brand' />
            </Pressable>
          </View>
        </View>
      }
    >
      {null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: palette.surface },
  brandText: {
    gap: space.xs,
    alignItems: "flex-start",
    paddingVertical: space.sm,
  },
  pill: {
    paddingHorizontal: space.md,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: palette.onBrandSubtle,
  },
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
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: radii.full,
    backgroundColor: palette.border,
  },
  title: { fontSize: 32, lineHeight: 38 },
  heading: { gap: space.sm, paddingTop: space.sm },
  form: { gap: space.lg },
  signIn: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    borderRadius: radii.card + space.sm,
    backgroundColor: palette.brandTint,
  },
  signInRule: {
    width: 1,
    alignSelf: "stretch",
    marginVertical: space.xs,
    backgroundColor: palette.border,
  },
  signInText: { flex: 1, gap: 2 },
});
