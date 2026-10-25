
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, View } from "react-native";

const COLORS = {
  background: "#171313",
  surface: "#241C1A",
  gold: "#D4A853",
  cream: "#FFF8ED",
  muted: "#9B8E84",
  border: "#49332A",
  red: "#8B1E24",
};

const TabLayout = () => {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.muted,

        tabBarHideOnKeyboard: true,

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.3,
          marginTop: 3,
        },

        tabBarItemStyle: {
          paddingVertical: 2,
        },

        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,

          height: Platform.OS === "ios" ? 88 : 72,
          paddingTop: 9,
          paddingBottom: Platform.OS === "ios" ? 24 : 9,

          elevation: 12,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.22,
          shadowRadius: 10,
        },

        sceneStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={23}
              color={color}
            />
          ),
        }}
      />

      {/* RESERVATION */}
      <Tabs.Screen
        name="reservation"
        options={{
          title: "Reserve",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "calendar" : "calendar-outline"}
              size={23}
              color={color}
            />
          ),
        }}
      />

      {/* BUCKET */}
      <Tabs.Screen
        name="bucket"
        options={{
          title: "Bucket",
          tabBarIcon: ({ focused }) => (
            <View
              className="h-9 w-11 items-center justify-center rounded-xl"
              style={{
                backgroundColor: focused
                  ? COLORS.red
                  : "transparent",
                borderWidth: focused ? 1 : 0,
                borderColor: COLORS.gold,
              }}
            >
              <Ionicons
                name={focused ? "basket" : "basket-outline"}
                size={23}
                color={focused ? COLORS.cream : COLORS.muted}
              />
            </View>
          ),
        }}
      />

      {/* CHECKOUT */}
      <Tabs.Screen
        name="checkout"
        options={{
          title: "Checkout",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "card" : "card-outline"}
              size={23}
              color={color}
            />
          ),
        }}
      />

      {/* ORDERS */}
      <Tabs.Screen
        name="order"
        options={{
          title: "My Orders",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "receipt" : "receipt-outline"}
              size={23}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
