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
import { useSignIn } from "@clerk/expo";
import { useState, useCallback } from "react";
import clsx from "clsx";

const SafeAreaView = styled(RNSafeAreaView);
const KeyboardView = styled(KeyboardAvoidingView);

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailClientError, setEmailClientError] = useState("");
  const [passwordClientError, setPasswordClientError] = useState("");

  const isFetching = fetchStatus === "fetching";

  const validate = useCallback((): boolean => {
    let valid = true;
    setEmailClientError("");
    setPasswordClientError("");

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
    }

    return valid;
  }, [email, password]);

  const handleSignIn = useCallback(async () => {
    if (!signIn || isFetching) return;
    if (!validate()) return;

    const { error } = await signIn.password({
      emailAddress: email.trim(),
      password,
    });

    if (error) return;

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          router.replace(url as Href);
        },
      });
    }
  }, [signIn, isFetching, email, password, validate, router]);

  // Merge client-side and server-side errors — client takes priority
  const emailError =
    emailClientError ||
    errors?.fields?.emailAddress?.message ||
    errors?.fields?.identifier?.message;
  const passwordError =
    passwordClientError || errors?.fields?.password?.message;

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
              <Text className="auth-title">Welcome back</Text>
              <Text className="auth-subtitle">
                Sign in to continue managing your subscriptions
              </Text>
            </View>

            {/* Form card */}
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
                    placeholder="Enter your password"
                    placeholderTextColor="rgba(8,17,38,0.35)"
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    returnKeyType="done"
                    onSubmitEditing={handleSignIn}
                    editable={!isFetching}
                  />
                  {passwordError ? (
                    <Text className="auth-error">{passwordError}</Text>
                  ) : null}
                </View>

                <Pressable
                  className={clsx(
                    "auth-button",
                    isFetching && "auth-button-disabled",
                  )}
                  onPress={handleSignIn}
                  disabled={isFetching}
                >
                  <Text className="auth-button-text">
                    {isFetching ? "Signing in…" : "Sign in"}
                  </Text>
                </Pressable>
              </View>

              <View className="auth-link-row">
                <Text className="auth-link-copy">New to Recurly?</Text>
                <Link href="/(auth)/sign-up" asChild>
                  <Pressable>
                    <Text className="auth-link">Create an account</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardView>
    </SafeAreaView>
  );
}
