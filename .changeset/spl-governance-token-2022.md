---
"@solana-programs/spl-governance": patch
---

Check `depositGoverningTokens` and `withdrawGoverningTokens` against mainnet
transactions of an SPL Token 2022 mint, which pass the mint as the last account.
Document how to pass the extra accounts of its transfer hook.
