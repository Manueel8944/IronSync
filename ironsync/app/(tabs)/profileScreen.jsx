import { View } from "react-native";
import TabBar from "../../components/TabBar";
import { Stack } from "expo-router";

export default function Feed() {
  return (
    <View style={{ flex: 1, backgroundColor: "#090302"}}>
      <Stack.Screen 
        options={{ 
          headerTitle: "Perfil",
          headerLeft: () => null
        }} 
      />
      
      
      <TabBar />
    </View>
  );
}