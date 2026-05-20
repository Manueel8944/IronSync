import { View } from "react-native";
import { Stack } from "expo-router";
import TabBar from "../../components/TabBar";

export default function Feed() {
  return (
    <View style={{ flex: 1, backgroundColor: "#090302"}}>
      <Stack.Screen 
        options={{ 
          headerTitle: "Feed",
          headerLeft: () => null // Si el Feed es tu pantalla principal y no quieres botón "atrás" aquí
        }} 
      />
      
      <TabBar />
    </View>
  );
}