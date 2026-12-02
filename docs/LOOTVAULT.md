# LootVault · the guide

## What is LootVault?

LootVault is a gacha shop on Elysium. A pack is a pool of collectibles: graded card slabs, NFTs, anything with a verified collection. You pull from a pack for HYPE, a random card lands, and you choose what happens to it: keep the card, or take the buyback and get HYPE back straight away.

Anyone can run a pack. A creator stocks it, sets its rules, and keeps **75% of the fee** their pack earns, paid out by the contract itself.

## Status

LootVault launches on Elysium mainnet (chain ID 99901, gas in HYPE) together with $LOOT.

- **Live now:** free pulls on every pack. Same packs, same odds, the same keep-or-buyback choice, with no wallet and nothing signed. Your free pulls are kept in your browser and on your profile.
- **At launch:** paid pulls in HYPE, deposits, earnings, and pool creation from [Create](/create) and [Manage](/manage).

Values on the site are shown in HYPE. Until launch they are converted at the live market rate.

## Get set up

1. Install an EVM wallet: MetaMask, Rabby, OKX Wallet or any other.
2. Press **Connect** on the site. LootVault asks your wallet to switch to Elysium and adds the network if your wallet does not know it yet:
   - Network: Elysium
   - Chain ID: 99901
   - Currency: HYPE
   - RPC: https://rpc.elysium.kinetiq.xyz
3. Bridge HYPE to Elysium for gas and pulls. Use the official Elysium bridge, reached from Kinetiq's own docs.

Connecting only reads your address. Nothing moves until you sign.

## Pulling

Open a pack from [Explore](/explore) or the [Storefront](/packs). The price of a pull comes from what is inside the pack: price = expected value × (1 + surcharge). The expected value is set by the cards in the case, so a pack full of high-value cards costs more to pull.

Your pull carries a price cap, the quote plus a small slippage margin. If the pack re-prices past it before your pull lands, the pull is refused, never overcharged. Every draw uses on-chain verifiable randomness, so nobody (not the creator, not LootVault) can pick the card you get.

Rarer cards are rarer for a reason: a card's chance of being drawn is inversely proportional to its backing. Half the backing, twice the odds.

## Keep, buyback or relist

When the card lands, you decide:

- **Keep.** The card is yours and goes to your wallet.
- **Take the buyback.** You get `backing × buyback rate` in HYPE immediately, and the card goes back into the pack.
- **Keep & relist** (open packs only). You leave the card in the pack as its new owner, at a backing you choose, and it earns a share of every pull until someone draws it.

You have a window to choose. If you walk away, the pull is settled as Keep, so a card is never lost.

## Depositing

In an open pack, anyone can deposit a card from the collections the pack admits, naming a backing in HYPE inside the pack's bounds. While the card sits in the draw it earns a share of every pull's fee, which you can claim at any time.

Withdrawing is always open while the card is not being settled. Nobody can pause it, not even the pack's creator, so your cards can never be trapped.

Own-stock packs work like a vending machine: only the creator deposits, and players pull, then keep or take the buyback.

## Running a pack

1. **Create.** Name the pack, choose its mode (open deposits, or own stock), set the backing bounds and admitted collections, and sign.
2. **Stock.** Deposit at least 4 cards (own stock), or let the community deposit (open).
3. **Earn.** Every pull pays fees. Your 75% is claimable at any time, and the claim is permissionless: the contract pays every recipient in order, and nobody can hold your share back.

## $LOOT

$LOOT is LootVault's token on Elysium. Its contract address appears at the top of every page once it is live. Copy it from there, and only from there.

## Facts you can check

- Every draw uses verifiable on-chain randomness, not a server you have to trust.
- The fee split is enforced by the contract: 75% to the pack's creator.
- Withdrawals can never be paused.
- The pull price is capped at the quote plus slippage. You are never charged more than you agreed to.
- You hold your own keys. LootVault never holds your wallet, your cards or your HYPE.
