import { View, Text, ScrollView, Pressable, Image } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { useRouter } from "expo-router";
import { icons } from "@/constants/icons";
import { formatCurrency } from "@/lib/utils";

const SafeAreaView = styled(RNSafeAreaView);

const WEEKLY_DATA = [
  { day: "Mon", amount: 30 },
  { day: "Tue", amount: 35 },
  { day: "Wed", amount: 28 },
  { day: "Thu", amount: 40, active: true },
  { day: "Fri", amount: 22 },
  { day: "Sat", amount: 18 },
  { day: "Sun", amount: 14 },
];

const CHART_MAX = 45;
const BAR_HEIGHT = 120;

const HISTORY = [
  {
    id: "claude",
    icon: icons.claude,
    name: "Claude",
    date: "June 25, 12:00",
    price: 9.84,
    color: "#f5c542",
  },
  {
    id: "canva",
    icon: icons.canva,
    name: "Canva",
    date: "June 30, 16:00",
    price: 43.89,
    color: "#8fd1bd",
  },
];

const Y_LABELS = [45, 35, 25, 5, 0];

export default function Insights() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-2 pb-4">
          <Pressable
            onPress={() => router.back()}
            className="size-9 items-center justify-center rounded-full bg-muted"
          >
            <Text className="text-lg font-sans-bold text-primary">{"<"}</Text>
          </Pressable>
          <Text className="text-xl font-sans-bold text-primary">
            Monthly Insights
          </Text>
          <Pressable className="size-9 items-center justify-center rounded-full bg-muted">
            <Text className="text-lg font-sans-bold text-primary">{"..."}</Text>
          </Pressable>
        </View>

        <View className="px-5 gap-5">
          {/* Upcoming + Bar Chart */}
          <View>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-2xl font-sans-bold text-primary">
                Upcoming
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/subscriptions")}
                className="rounded-full border border-black/20 px-4 py-1"
              >
                <Text className="text-base font-sans-semibold text-primary">
                  View all
                </Text>
              </Pressable>
            </View>

            {/* Chart Card */}
            <View className="rounded-3xl border border-border bg-card p-4">
              <View style={{ flexDirection: "row" }}>
                {/* Y-axis labels */}
                <View
                  style={{
                    height: BAR_HEIGHT + 24,
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    paddingRight: 8,
                    paddingBottom: 24,
                  }}
                >
                  {Y_LABELS.map((val) => (
                    <Text
                      key={val}
                      style={{
                        fontSize: 11,
                        color: "rgba(0,0,0,0.4)",
                        fontFamily: "sans-medium",
                      }}
                    >
                      {val}
                    </Text>
                  ))}
                </View>

                {/* Bars */}
                <View style={{ flex: 1, position: "relative" }}>
                  {/* Grid lines */}
                  {Y_LABELS.map((_, i) => (
                    <View
                      key={i}
                      style={{
                        position: "absolute",
                        top: (i / (Y_LABELS.length - 1)) * BAR_HEIGHT,
                        left: 0,
                        right: 0,
                        height: 1,
                        borderStyle: "dashed",
                        borderTopWidth: 1,
                        borderColor: "rgba(0,0,0,0.08)",
                      }}
                    />
                  ))}

                  {/* Bar columns */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-end",
                      height: BAR_HEIGHT,
                      justifyContent: "space-around",
                    }}
                  >
                    {WEEKLY_DATA.map((item) => {
                      const barH = (item.amount / CHART_MAX) * BAR_HEIGHT;
                      return (
                        <View
                          key={item.day}
                          style={{ alignItems: "center", flex: 1 }}
                        >
                          {item.active && (
                            <View
                              style={{
                                backgroundColor: "#ea7a53",
                                borderRadius: 6,
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                marginBottom: 4,
                              }}
                            >
                              <Text
                                style={{
                                  color: "#fff",
                                  fontSize: 11,
                                  fontFamily: "sans-bold",
                                }}
                              >
                                ${item.amount}
                              </Text>
                            </View>
                          )}
                          <View
                            style={{
                              height: barH,
                              width: 22,
                              backgroundColor: item.active
                                ? "#ea7a53"
                                : "#081126",
                              borderRadius: 6,
                            }}
                          />
                        </View>
                      );
                    })}
                  </View>

                  {/* Day labels */}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-around",
                      marginTop: 8,
                    }}
                  >
                    {WEEKLY_DATA.map((item) => (
                      <Text
                        key={item.day}
                        style={{
                          flex: 1,
                          textAlign: "center",
                          fontSize: 11,
                          color: item.active ? "#ea7a53" : "rgba(0,0,0,0.5)",
                          fontFamily: item.active ? "sans-bold" : "sans-medium",
                        }}
                      >
                        {item.day}
                      </Text>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Expenses Card */}
          <View className="rounded-3xl border border-border bg-card p-5">
            <View className="flex-row items-start justify-between">
              <View>
                <Text className="text-xl font-sans-bold text-primary">
                  Expenses
                </Text>
                <Text className="mt-0.5 text-sm font-sans-medium text-muted-foreground">
                  March 2026
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-2xl font-sans-extrabold text-primary">
                  -$424.63
                </Text>
                <View className="mt-1 rounded-full bg-success/10 px-3 py-0.5">
                  <Text className="text-sm font-sans-bold text-success">
                    +12%
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* History */}
          <View>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-2xl font-sans-bold text-primary">
                History
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/subscriptions")}
                className="rounded-full border border-black/20 px-4 py-1"
              >
                <Text className="text-base font-sans-semibold text-primary">
                  View all
                </Text>
              </Pressable>
            </View>

            <View className="gap-3">
              {HISTORY.map((item) => (
                <View
                  key={item.id}
                  style={{ backgroundColor: item.color }}
                  className="flex-row items-center rounded-2xl p-4"
                >
                  <View className="size-14 items-center justify-center rounded-xl bg-white/30 mr-4">
                    <Image
                      source={item.icon}
                      style={{ width: 36, height: 36 }}
                      resizeMode="contain"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-sans-bold text-primary">
                      {item.name}
                    </Text>
                    <Text className="text-sm font-sans-medium text-primary/60">
                      {item.date}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-lg font-sans-bold text-primary">
                      {formatCurrency(item.price)}
                    </Text>
                    <Text className="text-sm font-sans-medium text-primary/60">
                      per month
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
