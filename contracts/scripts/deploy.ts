const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying VictoryBadge to Monad Testnet...\n");

  const VictoryBadge = await ethers.getContractFactory("VictoryBadge");
  const victoryBadge = await VictoryBadge.deploy();

  await victoryBadge.waitForDeployment();

  const address = await victoryBadge.getAddress();

  console.log(`✅ VictoryBadge deployed to: ${address}`);
  console.log(`\n📝 Update VICTORY_BADGE_CONTRACT_ADDRESS in src/lib/gameEngine.ts with:`);
  console.log(`   "${address}"\n`);
  console.log(`🔍 View on explorer: https://testnet.monadexplorer.com/address/${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
