import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack>
    <Stack.Screen name="index" options={{title:"Pokedex",headerShown:false}}/>
    <Stack.Screen name="details" options={{title:"Details",headerShown:false}}/>
  </Stack>;
}
