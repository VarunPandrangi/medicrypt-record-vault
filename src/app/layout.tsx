'use client';

import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from '@rainbow-me/rainbowkit';

import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Chain } from 'wagmi';

// 🔗 Define Tenderly Sepolia Testnet Chain
const tenderlyChain: Chain = {
  id: 111555111,
  name: 'Tenderly Sepolia',
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://virtual.sepolia.rpc.tenderly.co/11af2dc3-7da1-4963-80bd-9e004cab924e'],
    },
    public: {
      http: ['https://virtual.sepolia.rpc.tenderly.co/11af2dc3-7da1-4963-80bd-9e004cab924e'],
    },
  },
  testnet: true,
};

// ⚙️ App Configuration
const config = getDefaultConfig({
  appName: 'MediCrypt',
  projectId: 'd428ae9626e9056bce396fec8fdcc1a9',
  chains: [tenderlyChain],
});

// 🧠 React Query Client
const queryClient = new QueryClient();

// 🌍 Root Layout Wrapper
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head />
      <body className="bg-zinc-900 text-zinc-100 font-sans">
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider theme={darkTheme()} modalSize="compact">
              {children}
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
