import {
  View,
  Text,
  Image,
  Pressable,
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";
import React, { useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser, useAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import images from "@/constants/images";
import dayjs from "../../node_modules/dayjs/esm/index";

// ─── helpers ────────────────────────────────────────────────────────────────

const DARK = "#081126";
const ACCENT = "#ea7a53";
const MINT = "#8fd1bd";
const BG = "#fff9e3";

// ─── sub-components ─────────────────────────────────────────────────────────

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <View style={styles.statPill}>
      <Text style={[styles.statValue, accent ? { color: accent } : {}]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// ─── main ────────────────────────────────────────────────────────────────────

export default function Settings() {
  const { user } = useUser();
  const { signOut } = useAuth();
  // tab bar height (72) + its bottom offset (20) + breathing room
  const bottomPad = 116;
  const router = useRouter();

  // Pulse animation for the outer glow ring
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.12, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 2 - pulse.value, // fades as it grows
  }));

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "User";

  const email = user?.emailAddresses?.[0]?.emailAddress ?? "—";

  const joinedDate = user?.createdAt
    ? dayjs(user.createdAt).format("MMM YYYY")
    : "—";

  const joinedDaysAgo = user?.createdAt
    ? dayjs().diff(dayjs(user.createdAt), "day")
    : null;

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/sign-in");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        {/* ── Hero ── */}
        <View style={styles.hero}>
          {/* Decorative corner accent */}
          <View style={styles.heroDotTR} />
          <View style={styles.heroDotBL} />

          {/* Avatar + rings */}
          <View style={styles.avatarWrap}>
            {/* Outer animated pulse ring */}
            <Animated.View style={[styles.ringOuter, pulseStyle]} />
            {/* Static inner ring */}
            <View style={styles.ringInner} />
            <Image
              source={
                user?.imageUrl ? { uri: user.imageUrl } : images.avatar
              }
              style={styles.avatar}
            />
          </View>

          {/* Name + email */}
          <Text style={styles.heroName}>{displayName}</Text>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>Active Account</Text>
          </View>
          <Text style={styles.heroEmail}>{email}</Text>

          {/* Stats strip */}
          <View style={styles.statsRow}>
            <StatPill label="Member Since" value={joinedDate} accent={ACCENT} />
            <View style={styles.statDivider} />
            <StatPill
              label="Days Active"
              value={joinedDaysAgo !== null ? String(joinedDaysAgo) : "—"}
              accent={MINT}
            />
            <View style={styles.statDivider} />
            <StatPill label="Status" value="Pro" accent="#a78bfa" />
          </View>
        </View>

        {/* ── Account Details ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionDot} />
            <Text style={styles.sectionTitle}>Account</Text>
          </View>

          <View style={styles.card}>
            <InfoRow label="Full Name" value={displayName} />
            <View style={styles.cardDivider} />
            <InfoRow label="Email" value={email} />
            <View style={styles.cardDivider} />
            <InfoRow label="Joined" value={joinedDate} />
          </View>
        </View>

        {/* ── Danger Zone ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: "#dc2626" }]} />
            <Text style={styles.sectionTitle}>Session</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.logoutBtn,
              pressed && styles.logoutBtnPressed,
            ]}
            onPress={handleLogout}
          >
            <View style={styles.logoutInner}>
              <Text style={styles.logoutIcon}>⏻</Text>
              <Text style={styles.logoutText}>Sign Out</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── styles ──────────────────────────────────────────────────────────────────

const RING_SIZE = 100;
const AVATAR_SIZE = 84;

const styles = StyleSheet.create({
  // ── Hero ────────────────────────────────────────────────────────────────
  hero: {
    backgroundColor: DARK,
    alignItems: "center",
    paddingTop: 48,
    paddingBottom: 36,
    paddingHorizontal: 20,
    marginBottom: 24,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
  },
  heroDotTR: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: ACCENT,
    opacity: 0.08,
  },
  heroDotBL: {
    position: "absolute",
    bottom: -20,
    left: -20,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: MINT,
    opacity: 0.1,
  },

  // ── Avatar ──────────────────────────────────────────────────────────────
  avatarWrap: {
    width: RING_SIZE + 32,
    height: RING_SIZE + 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  ringOuter: {
    position: "absolute",
    width: RING_SIZE + 28,
    height: RING_SIZE + 28,
    borderRadius: (RING_SIZE + 28) / 2,
    borderWidth: 1.5,
    borderColor: ACCENT,
    opacity: 0.35,
  },
  ringInner: {
    position: "absolute",
    width: RING_SIZE + 10,
    height: RING_SIZE + 10,
    borderRadius: (RING_SIZE + 10) / 2,
    borderWidth: 2,
    borderColor: ACCENT,
    opacity: 0.7,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 3,
    borderColor: ACCENT,
  },

  // ── Hero text ────────────────────────────────────────────────────────────
  heroName: {
    color: "#ffffff",
    fontSize: 26,
    fontFamily: "sans-extrabold",
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(234,122,83,0.15)",
    borderWidth: 1,
    borderColor: "rgba(234,122,83,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },
  heroBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ACCENT,
  },
  heroBadgeText: {
    color: ACCENT,
    fontSize: 11,
    fontFamily: "sans-semibold",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  heroEmail: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 13,
    fontFamily: "sans-medium",
    marginBottom: 28,
  },

  // ── Stats ────────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 8,
    width: "100%",
  },
  statPill: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "sans-bold",
  },
  statLabel: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    fontFamily: "sans-medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.1)",
  },

  // ── Sections ─────────────────────────────────────────────────────────────
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ACCENT,
  },
  sectionTitle: {
    color: DARK,
    fontSize: 11,
    fontFamily: "sans-bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    opacity: 0.5,
  },

  // ── Info card ────────────────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff8e7",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.07)",
    borderRadius: 20,
    paddingHorizontal: 18,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  infoLabel: {
    color: "rgba(8,17,38,0.45)",
    fontSize: 13,
    fontFamily: "sans-semibold",
  },
  infoValue: {
    color: DARK,
    fontSize: 13,
    fontFamily: "sans-bold",
    maxWidth: "62%",
    textAlign: "right",
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(0,0,0,0.07)",
  },

  // ── Logout ───────────────────────────────────────────────────────────────
  logoutBtn: {
    backgroundColor: DARK,
    borderRadius: 20,
    overflow: "hidden",
  },
  logoutBtnPressed: {
    opacity: 0.75,
  },
  logoutInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  logoutIcon: {
    fontSize: 18,
    color: "#dc2626",
  },
  logoutText: {
    color: "#dc2626",
    fontSize: 15,
    fontFamily: "sans-bold",
    letterSpacing: 0.5,
  },
});
