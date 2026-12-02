import type { Metadata } from "next";

import { Legal } from "@/components/site/legal";

export const metadata: Metadata = { title: "Privacy · LootVault" };

export default function Privacy() {
  return (
    <Legal
      title="Privacy Policy."
      sections={[
        ["What we see", "Your public wallet address when you connect, and the public transactions it signs. Both are already public on the Elysium chain."],
        ["What we keep", "A display cache of pool state read from the chain. No accounts, no passwords, no email addresses."],
        ["Your browser", "We store your theme choice locally in your browser. Nothing else is stored on your device."],
        ["Third parties", "Reads go through an Elysium RPC endpoint. Your wallet extension has its own privacy policy."],
      ]}
    />
  );
}
