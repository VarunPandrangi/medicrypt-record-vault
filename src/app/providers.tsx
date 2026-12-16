'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { hardhat } from 'viem/chains';
import { createConfig, http, injected, WagmiProvider } from 'wagmi';

const config = createConfig({
  chains: [hardhat],
  connectors: [injected()],
  transports: { [hardhat.id]: http('http://127.0.0.1:8545') },
  ssr: true,
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
