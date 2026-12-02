import type { Metadata } from "next";

import { Legal } from "@/components/site/legal";

export const metadata: Metadata = { title: "Terms · LootVault" };

export default function Terms() {
  return (
    <Legal
      title="Terms of Service."
      sections={[
        ["The service", "LootVault is an interface to an on-chain gacha contract on Elysium. Pools, draws, settlement and fee splits are enforced by the contract, not by us."],
        ["Your wallet", "You sign every transaction yourself. We never hold your keys, your NFTs or your HYPE, and cannot reverse a transaction once it is on chain."],
        ["Pulls", "Every pull is a random draw, provable through VRF. Prices and odds are read from the pool at the moment you pull; past results do not predict future draws."],
        ["Pools by creators", "Anyone can launch a pool. Unless a pool is listed, it has not been reviewed by us; pull at your own judgement."],
        ["Before launch", "Until launch, pulls on this site are free pulls: nothing is signed, nothing costs money, and nothing pulled has value. Paid pulls open at launch."],
        ["No warranty", "The software is provided as is, under the MIT licence, without warranty of any kind."],
      ]}
    />
  );
}
