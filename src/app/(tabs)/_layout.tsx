// Experiment: custom modern tab bar (icon + label + active underline),
// built on the classic JS-based Tabs so lazy mounting still applies.
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const TABS: {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  { name: "index", label: "Home", icon: "home-outline", activeIcon: "home" },
  {
    name: "watchlist",
    label: "Watchlist",
    icon: "bookmark-outline",
    activeIcon: "bookmark",
  },
];

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.bar}>
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const isFocused = state.index === index;

        return (
          <Pressable
            key={route.key}
            style={styles.tab}
            onPress={() => navigation.navigate(route.name)}
          >
            <Ionicons
              name={isFocused ? tab.activeIcon : tab.icon}
              size={24}
              color={isFocused ? "#f5c518" : "#ffffff88"}
            />
            <Text style={[styles.label, isFocused && styles.labelActive]}>
              {tab.label}
            </Text>
            <View style={[styles.indicator, isFocused && styles.indicatorActive]} />
          </Pressable>
        );
      })}
    </SafeAreaView>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="watchlist" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: "#2c010c",
    borderTopWidth: 1,
    borderTopColor: "#3a0a1a",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 6,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#ffffff88",
  },
  labelActive: {
    color: "#f5c518",
    fontWeight: "600",
  },
  indicator: {
    marginTop: 4,
    height: 3,
    width: 22,
    borderRadius: 2,
    backgroundColor: "transparent",
  },
  indicatorActive: {
    backgroundColor: "#f5c518",
  },
});
