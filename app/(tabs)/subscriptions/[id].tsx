import { View, Text } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";

const SubscriptionDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View>
      <Text> SubscriptionDetails : {id}</Text>
      <Link className="pt-10" href="/">
        Go back
      </Link>
    </View>
  );
};

export default SubscriptionDetails;
