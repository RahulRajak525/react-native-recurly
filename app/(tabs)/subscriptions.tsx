import "@/global.css";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import React, { useMemo, useState } from "react";
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import clsx from "clsx";
import SubscriptionCard from "@/components/SubscriptionCard";
import { useSubscriptions } from "@/context/SubscriptionsContext";

const SafeAreaView = styled(RNSafeAreaView);

const STATUS_FILTERS = ["All", "Active", "Paused", "Cancelled"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const Subscriptions = () => {
  const { subscriptions } = useSubscriptions();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return subscriptions.filter((sub) => {
      const matchesSearch =
        query === "" ||
        sub.name.toLowerCase().includes(query) ||
        sub.category?.toLowerCase().includes(query);

      const matchesStatus =
        activeFilter === "All" ||
        sub.status?.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, searchQuery, activeFilter]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Fixed header — lives outside FlatList to prevent remount on re-render */}
      <View className="px-5 pt-4 pb-2">
        <Text className="mb-5 text-3xl font-sans-bold text-primary">
          Subscriptions
        </Text>

        {/* Search bar */}
        <View className="mb-4 flex-row items-center rounded-2xl border border-border bg-card px-4">
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name or category..."
            placeholderTextColor="rgba(0,0,0,0.35)"
            className="flex-1 py-4 font-sans-medium text-base text-primary"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <Text className="font-sans-bold text-base text-muted-foreground">
                ✕
              </Text>
            </Pressable>
          )}
        </View>

        {/* Status filter pills */}
        <View className="flex-row gap-2">
          {STATUS_FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              className={clsx(
                "rounded-full border px-4 py-2",
                activeFilter === filter
                  ? "border-accent bg-accent"
                  : "border-border bg-background",
              )}
            >
              <Text
                className={clsx(
                  "font-sans-semibold text-sm",
                  activeFilter === filter
                    ? "text-background"
                    : "text-muted-foreground",
                )}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SubscriptionCard
            {...item}
            expanded={expandedId === item.id}
            onPress={() =>
              setExpandedId((current) =>
                current === item.id ? null : item.id,
              )
            }
          />
        )}
        extraData={expandedId}
        ItemSeparatorComponent={() => <View className="h-4" />}
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-5 pb-20 pt-4"
        ListEmptyComponent={
          <View className="items-center py-16">
            <Text className="font-sans-medium text-base text-muted-foreground">
              No subscriptions found
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default Subscriptions;
