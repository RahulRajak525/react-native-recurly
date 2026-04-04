import { View, Text, Image, Pressable } from "react-native";
import React, { memo } from "react";
import {
  formatCurrency,
  formatStatusLabel,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import clsx from "clsx";

const DetailRow = ({ label, value }: { label: string; value?: string }) => (
  <View className="sub-row">
    <View className="sub-row-copy">
      <Text className="sub-label">{label}</Text>
      <Text className="sub-value" numberOfLines={1}>
        {value}
      </Text>
    </View>
  </View>
);

const SubscriptionCard = memo(
  ({
    name,
    price,
    currency,
    icon,
    billing,
    color,
    category,
    plan,
    expanded,
    renewalDate,
    onPress,
    paymentMethod,
    startDate,
    status,
  }: SubscriptionCardProps) => {
    const categoryOrPlan = category?.trim() || plan?.trim();
    const metaText =
      categoryOrPlan ||
      (renewalDate ? formatSubscriptionDateTime(renewalDate) : "");

    return (
      <Pressable
        onPress={onPress}
        className={clsx("sub-card", expanded ? "sub-card-expanded" : "bg-card")}
        style={!expanded && color ? { backgroundColor: color } : undefined}
      >
        <View className="sub-head">
          <View className="sub-main">
            <Image source={icon} className="sub-icon" />
            <View className="sub-copy">
              <Text numberOfLines={1} className="sub-title">
                {name}
              </Text>
              <Text numberOfLines={1} ellipsizeMode="tail" className="sub-meta">
                {metaText}
              </Text>
            </View>
          </View>
          <View className="sub-price-box">
            <Text className="sub-price">{formatCurrency(price, currency)}</Text>
            <Text className="sub-billing">{billing}</Text>
          </View>
        </View>

        {expanded && (
          <View className="sub-body">
            <View className="sub-details">
              <DetailRow label="Payment:" value={paymentMethod?.trim()} />
              <DetailRow label="Category:" value={categoryOrPlan} />
              <DetailRow
                label="Started:"
                value={startDate ? formatSubscriptionDateTime(startDate) : ""}
              />
              <DetailRow
                label="Renewal date:"
                value={
                  renewalDate ? formatSubscriptionDateTime(renewalDate) : ""
                }
              />
              <DetailRow
                label="Status:"
                value={status ? formatStatusLabel(status) : ""}
              />
            </View>
          </View>
        )}
      </Pressable>
    );
  }
);

export default SubscriptionCard;
