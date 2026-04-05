import "@/global.css";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { type Href, Link, useRouter } from "expo-router";
import { useSignUp } from "@clerk/expo";
import { useState, useCallback } from "react";
import clsx from "clsx";

const SafeAreaView = styled(RNSafeAreaView);
const KeyboardView = styled(KeyboardAvoidingView);

type Step = "credentials" | "verify";

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();

  const [step, setStep] = useState<Step>("credentials");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");

  const [emailClientError, setEmailClientError] = useState("");
  const [passwordClientError, setPasswordClientError] = useState("");
  const [confirmClientError, setConfirmClientError] = useState("");
  const [codeClientError, setCodeClientError] = useState("");

  const isFetching = fetchStatus === "fetching";

  const validateCredentials = useCallback((): boolean => {
    let valid = true;
    setEmailClientError("");
    setPasswordClientError("");
    setConfirmClientError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailClientError("Email is required");
      valid = false;
    } else if (!emailRegex.test(email.trim())) {
      setEmailClientError("Please enter a valid email address");
      valid = false;
    }

    if (!password) {
      setPasswordClientError("Password is required");
      valid = false;
    } else if (password.length < 8) {
      setPasswordClientError("Password must be at least 8 characters");
      valid = false;
    }

    if (!confirmPassword) {
      setConfirmClientError("Please confirm your password");
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmClientError("Passwords do not match");
      valid = false;
    }

    return valid;
  }, [email, password, confirmPassword]);

  const handleCreateAccount = useCallback(async () => {
    if (!signUp || isFetching) return;
    if (!validateCredentials()) return;

    const { error } = await signUp.password({
      emailAddress: email.trim(),
      password,
    });

    if (error) return;

    await signUp.verifications.sendEmailCode();
    setStep("verify");
  }, [signUp, isFetching, email, password, validateCredentials]);

  const handleVerify = useCallback(async () => {
    if (!signUp || isFetching) return;

    setCodeClientError("");
    if (!code.trim()) {
      setCodeClientError("Please enter the verification code");
      return;
    }
    if (code.trim().length !== 6) {
      setCodeClientError("Code must be 6 digits");
      return;
    }

    await signUp.verifications.verifyEmailCode({ code: code.trim() });

    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          router.replace(url as Href);
        },
      });
    }
  }, [signUp, isFetching, code, router]);

  const handleResendCode = useCallback(async () => {
    if (!signUp || isFetching) return;
    await signUp.verifications.sendEmailCode();
  }, [signUp, isFetching]);

  // Merge client-side and server-side errors — client takes priority
  const emailError =
    emailClientError || errors?.fields?.emailAddress?.message;
  const passwordError =
    passwordClientError || errors?.fields?.password?.message;
  const codeError = codeClientError || errors?.fields?.code?.message;

  return (
    <SafeAreaView className="auth-safe-area">
      <KeyboardView
        className="auth-screen"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="auth-content">
            {/* Brand block */}
            <View className="auth-brand-block">
              <View className="auth-logo-wrap">
                <View className="auth-logo-mark">
                  <Text className="auth-logo-mark-text">R</Text>
                </View>
                <View>
                  <Text className="auth-wordmark">Recurly</Text>
                  <Text className="auth-wordmark-sub">Smart Billing</Text>
                </View>
              </View>
              {step === "credentials" ? (
                <>
                  <Text className="auth-title">Create your account</Text>
                  <Text className="auth-subtitle">
                    Start tracking your subscriptions in seconds
                  </Text>
                </>
              ) : (
                <>
                  <Text className="auth-title">Check your email</Text>
                  <Text className="auth-subtitle">
                    We sent a 6-digit code to {email}
                  </Text>
                </>
              )}
            </View>

            {step === "credentials" ? (
              /* ── Credentials card ── */
              <View className="auth-card">
                <View className="auth-form">
                  {/* Email */}
                  <View className="auth-field">
                    <Text className="auth-label">Email</Text>
                    <TextInput
                      className={clsx(
                        "auth-input",
                        emailError && "auth-input-error",
                      )}
                      value={email}
                      onChangeText={(t) => {
                        setEmail(t);
                        if (emailClientError) setEmailClientError("");
                      }}
                      placeholder="Enter your email"
                      placeholderTextColor="rgba(8,17,38,0.35)"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      returnKeyType="next"
                      editable={!isFetching}
                    />
                    {emailError ? (
                      <Text className="auth-error">{emailError}</Text>
                    ) : null}
                  </View>

                  {/* Password */}
                  <View className="auth-field">
                    <Text className="auth-label">Password</Text>
                    <TextInput
                      className={clsx(
                        "auth-input",
                        passwordError && "auth-input-error",
                      )}
                      value={password}
                      onChangeText={(t) => {
                        setPassword(t);
                        if (passwordClientError) setPasswordClientError("");
                      }}
                      placeholder="Create a password"
                      placeholderTextColor="rgba(8,17,38,0.35)"
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      returnKeyType="next"
                      editable={!isFetching}
                    />
                    {passwordError ? (
                      <Text className="auth-error">{passwordError}</Text>
                    ) : null}
                  </View>

                  {/* Confirm password */}
                  <View className="auth-field">
                    <Text className="auth-label">Confirm password</Text>
                    <TextInput
                      className={clsx(
                        "auth-input",
                        confirmClientError && "auth-input-error",
                      )}
                      value={confirmPassword}
                      onChangeText={(t) => {
                        setConfirmPassword(t);
                        if (confirmClientError) setConfirmClientError("");
                      }}
                      placeholder="Confirm your password"
                      placeholderTextColor="rgba(8,17,38,0.35)"
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      returnKeyType="done"
                      onSubmitEditing={handleCreateAccount}
                      editable={!isFetching}
                    />
                    {confirmClientError ? (
                      <Text className="auth-error">{confirmClientError}</Text>
                    ) : null}
                  </View>

                  <Pressable
                    className={clsx(
                      "auth-button",
                      isFetching && "auth-button-disabled",
                    )}
                    onPress={handleCreateAccount}
                    disabled={isFetching}
                  >
                    <Text className="auth-button-text">
                      {isFetching ? "Creating account…" : "Create account"}
                    </Text>
                  </Pressable>
                </View>

                <View className="auth-link-row">
                  <Text className="auth-link-copy">Already have an account?</Text>
                  <Link href="/(auth)/sign-in" asChild>
                    <Pressable>
                      <Text className="auth-link">Sign in</Text>
                    </Pressable>
                  </Link>
                </View>

                {/* Required for Clerk bot-protection */}
                <View nativeID="clerk-captcha" />
              </View>
            ) : (
              /* ── Verify card ── */
              <View className="auth-card">
                <View className="auth-form">
                  <View className="auth-field">
                    <Text className="auth-label">Verification code</Text>
                    <TextInput
                      className={clsx(
                        "auth-input",
                        codeError && "auth-input-error",
                      )}
                      value={code}
                      onChangeText={(t) => {
                        setCode(t.replace(/\D/g, "").slice(0, 6));
                        if (codeClientError) setCodeClientError("");
                      }}
                      placeholder="000000"
                      placeholderTextColor="rgba(8,17,38,0.35)"
                      keyboardType="number-pad"
                      returnKeyType="done"
                      onSubmitEditing={handleVerify}
                      editable={!isFetching}
                      maxLength={6}
                    />
                    {codeError ? (
                      <Text className="auth-error">{codeError}</Text>
                    ) : (
                      <Text className="auth-helper">
                        Enter the 6-digit code from your email
                      </Text>
                    )}
                  </View>

                  <Pressable
                    className={clsx(
                      "auth-button",
                      isFetching && "auth-button-disabled",
                    )}
                    onPress={handleVerify}
                    disabled={isFetching}
                  >
                    <Text className="auth-button-text">
                      {isFetching ? "Verifying…" : "Verify email"}
                    </Text>
                  </Pressable>

                  <Pressable
                    className="auth-secondary-button"
                    onPress={handleResendCode}
                    disabled={isFetching}
                  >
                    <Text className="auth-secondary-button-text">
                      Resend code
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardView>
    </SafeAreaView>
  );
}
