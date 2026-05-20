import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack} from 'expo-router';
import { View, Text } from "react-native";
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import Toast from "react-native-toast-message";

const toastConfig = {
  success: (props: any) => (
    <View
      style={{
        backgroundColor: "#0b0b0b",
        borderLeftWidth: 4,
        borderLeftColor: "#c9ee01",
        padding: 14,
        marginHorizontal: 20,
        borderRadius: 14,
      }}
    >
      <Text style={{ color: "#c9ee01", fontWeight: "700" }}>
        {props.text1}
      </Text>
      <Text style={{ color: "#d8d8d8" }}>{props.text2}</Text>
    </View>
  ),

  error: (props: any) => (
    <View
      style={{
        backgroundColor: "#0f0d0c",
        borderLeftWidth: 4,
        borderLeftColor: "#ff4d4d",
        padding: 14,
        marginHorizontal: 20,
        borderRadius: 14,
      }}
    >
      <Text style={{ color: "#ff4d4d", fontWeight: "700" }}>
        {props.text1}
      </Text>
      <Text style={{ color: "#d8d8d8" }}>{props.text2}</Text>
    </View>
  ),
};

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#090302" }, 
          contentStyle: { backgroundColor: "#090302" }, 
          headerTintColor: "#fff", 
          headerShadowVisible: false,
          headerTitle: "", 
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        
      </Stack>
      <Toast config={toastConfig} topOffset={60} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
