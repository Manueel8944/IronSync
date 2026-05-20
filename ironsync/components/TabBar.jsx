import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Rect, Circle, Path } from "react-native-svg";

const tabs = [
  { name: "Feed", route: "/feedScreen", icon: "feed" },
  { name: "Amigos", route: "/friendsScreen", icon: "amigos" },
  { name: "Rutinas", route: "/routinesScreen", icon: "rutinas" },
  { name: "Entreno", route: "/workoutScreen", icon: "entreno" },
  { name: "IA", route: "/aiScreen", icon: "ia" },
  { name: "Perfil", route: "/profileScreen", icon: "perfil" },
];

const icons = {
  feed: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x="3" y="3" width="7" height="7" rx="1.5" fill={c} />
      <Rect x="14" y="3" width="7" height="7" rx="1.5" fill={c} />
      <Rect x="3" y="14" width="7" height="7" rx="1.5" fill={c} />
      <Rect x="14" y="14" width="7" height="7" rx="1.5" fill={c} />
    </Svg>
  ),
  amigos: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx="9" cy="7" r="3.5" fill={c} />
      <Path d="M2 19c0-3.5 3-5.5 7-5.5s7 2 7 5.5" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="18" cy="8" r="2.5" fill={c} />
      <Path d="M18 13.5c2.5.3 4 1.8 4 4" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  ),
  rutinas: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x="3" y="4" width="18" height="2" rx="1" fill={c} />
      <Rect x="3" y="9" width="13" height="2" rx="1" fill={c} />
      <Rect x="3" y="14" width="16" height="2" rx="1" fill={c} />
      <Rect x="3" y="19" width="10" height="2" rx="1" fill={c} />
    </Svg>
  ),
  entreno: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x="1" y="10.5" width="3" height="3" rx="1.5" fill={c} />
      <Rect x="20" y="10.5" width="3" height="3" rx="1.5" fill={c} />
      <Rect x="4" y="8" width="3" height="8" rx="1.5" fill={c} />
      <Rect x="17" y="8" width="3" height="8" rx="1.5" fill={c} />
      <Rect x="7" y="11" width="10" height="2" rx="1" fill={c} />
    </Svg>
  ),
  ia: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {/* estrella principal */}
      <Path
        d="M12 2l2.2 6.2L20 10l-5.8 1.8L12 18l-2.2-6.2L4 10l5.8-1.8L12 2z"
        fill={c}
      />

      {/* brillo pequeño */}
      <Path
        d="M18.5 3.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"
        fill={c}
        opacity={0.7}
      />

      {/* segundo brillo */}
      <Path
        d="M5.5 14.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z"
        fill={c}
        opacity={0.5}
      />
    </Svg>
  ), 
  perfil: (c) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="4" fill={c} />
      <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  ),
};

const TabIcon = ({ name, color }) => icons[name]?.(color) || null;

const TabItem = React.memo(({ tab, active, onPress }) => {
  const color = active ? "#c9ee01" : "rgba(255,255,255,0.35)";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tab,
        { opacity: pressed ? 0.5 : 1 },
      ]}
    >
      <View style={styles.iconWrapper}>
        <TabIcon name={tab.icon} color={color} />
        {active && <View style={styles.dot} />}
      </View>
      <Text style={[styles.label, { color }]}>{tab.name}</Text>
    </Pressable>
  );
});

export default function TabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.route);

        return (
          <TabItem
            key={tab.route}
            tab={tab}
            active={active}
            onPress={() => router.replace(tab.route)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
container: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,

  flexDirection: "row",
  backgroundColor: "#0f0d0c",
  borderTopWidth: 1,
  borderTopColor: "rgba(255,255,255,0.07)",
  paddingTop: 10,
  justifyContent: "space-around",
  alignItems: "flex-end",
},
  tab: {
    alignItems: "center",
    gap: 8,
    minWidth: 44,
  },
  iconWrapper: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    bottom: -7,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#c9ee01",
  },
  label: {
    fontSize: 10,
    fontWeight: "500",
  },
});