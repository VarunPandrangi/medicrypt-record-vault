const hre = require("hardhat");

async function main() {
  const Vault = await hre.ethers.getContractFactory("RecordVault");
  const vault = await Vault.deploy();
  await vault.deploymentTransaction().wait();  // Important!

  console.log("✅ RecordVault deployed to:", vault.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
