require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  defaultNetwork: "tenderly",
  networks: {
    tenderly: {
      url: "https://virtual.sepolia.rpc.tenderly.co/11af2dc3-7da1-4963-80bd-9e004cab924e", // use your actual Tenderly URL here
      chainId: 111555111,
    },
  },
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
};
