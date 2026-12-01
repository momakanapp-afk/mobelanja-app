// app/_layout.tsx
import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';


const pKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={pKey}
      tokenCache={tokenCache}
    >
      <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Pengguna langsung masuk ke (tabs) tanpa dipaksa login */}
        <Stack.Screen name="(tabs)" />

      </Stack>
      </QueryClientProvider>
    </ClerkProvider>
  );
}