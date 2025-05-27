import { useMemo } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { getContract } from "viem";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/lib/constants";

export function useRecordContract() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const contract = useMemo(() => {
    if (!isConnected || !publicClient || !walletClient) return null;

    return getContract({
      address: CONTRACT_ADDRESS as `0x${string}`, // Ensures proper hex format
      abi: CONTRACT_ABI,
      client: {
        public: publicClient,
        wallet: walletClient,
      },
    });
  }, [isConnected, publicClient, walletClient]);

  return contract;
}
