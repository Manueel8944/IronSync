import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,  
        headerStyle: { backgroundColor: "#090302" }, 
        contentStyle: { backgroundColor: "#090302" },
        headerTintColor: "#fff",    
        headerShadowVisible: false,  
        headerTitleStyle: {
          fontWeight: "700",
          fontSize: 20, // Un tamaño estilizado para el título
        },
        headerBackTitle: "",
        animation: "none"        
      }}
    />
  );
}