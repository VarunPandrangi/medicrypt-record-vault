const hre = require("hardhat");

async function main() {
  const Vault = await hre.ethers.getContractFactory("RecordVault");
  const vault = await Vault.deploy();
  await vault.waitForDeployment();

  console.log("NEXT_PUBLIC_RECORD_VAULT_ADDRESS=" + await vault.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
