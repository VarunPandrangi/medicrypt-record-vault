# MediCrypt

[Workflow overview](#workflow-overview) · [Quick check](#quick-check)

MediCrypt is Team Backlogged’s Ethereum record-reference prototype. Connect a browser wallet, register a fictional record with a SHA-256 fingerprint or an existing IPFS content identifier, and see the confirmed transaction reflected in the wallet’s record list.

The browser hashes selected files locally. The vault stores the title, notes, content reference, and timestamp on the chain. Use synthetic data because anyone with chain access can read those values.

![MediCrypt Record Vault showing browser fingerprint verification](docs/screenshots/readme-preview.jpg)

## Run the demo

Use Node.js 22 LTS. To compare a fingerprint without a wallet or local chain, run `npm ci` and `npm run dev` from the repository root. Open the URL printed by Next.js and choose **Run sample check**. A file and any trusted SHA-256 digest can also be compared directly in the browser.

### Register references on the local chain

Use a test browser wallet that supports custom networks.

1. Install dependencies and start a local Hardhat node.

   ```sh
   npm ci
   npm run chain
   ```

2. In another terminal, deploy the vault.

   ```sh
   npm run deploy:local
   ```

3. Copy [`.env.example`](.env.example) to `.env.local` and set `NEXT_PUBLIC_RECORD_VAULT_ADDRESS` to the value printed by the deployment.
4. Add a wallet network named **Hardhat** with RPC URL `http://127.0.0.1:8545`, chain ID `31337`, and currency symbol `ETH`. Use one of the funded Hardhat accounts in a test wallet profile.
5. Start the Next.js app with `npm run dev` and open the printed URL. Connect the wallet, open **Register a record**, choose **Use sample data**, and then select **Register on chain** and approve the transaction in your wallet.

Restarting the local node resets its chain. Deploy again and update `.env.local` if the vault address changes.

![Run the synthetic file check, then compare a changed file.](docs/screenshots/medicrypt.gif)

![Review the local vault interface before you register a reference.](docs/screenshots/local-vault.jpg)

## Validate

```sh
npm run lint
npm test
npm run build
```

[`contracts/RecordVault.sol`](contracts/RecordVault.sol) maintains the wallet-indexed record list and emits a registration event. The [Next.js client](src/app/) uses wagmi and viem to read records, request wallet signatures, and refresh the list after a transaction is confirmed.

## Verify a registered document

Download the synthetic file from the home page. Register the sample record, then select that file under **Verify a file against this record**. The app recomputes SHA-256 in the browser and reports a match or a difference. Change the file and try again.

```mermaid
flowchart LR
  A["Synthetic document"] --> B["Browser computes SHA-256"]
  B --> C["Wallet signs the reference"]
  C --> D["Local RecordVault contract"]
  D --> E["Compare a later copy in the browser"]
```

The fingerprint can help check that two copies have the same bytes. A match establishes byte identity for this demo.

## Workflow overview

![Document verification workflow](docs/workflow.svg)

1. Select a file.
2. Calculate SHA-256.
3. Compare fingerprints.
4. Read the result.

## Quick check

1. Open the vault page.
2. Run the sample check.
3. Confirm that the fingerprint matches.
4. Select a different file.
5. Compare it against the same reference.
6. Confirm that the fingerprint differs.

**Expected result.** The sample returns a match. A different file returns a mismatch.

**If the check fails.** Use a reference fingerprint from a trusted source. Check chain configuration only if you need to register or read a vault record.
