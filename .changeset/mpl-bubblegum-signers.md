---
"@solana-programs/mpl-bubblegum": patch
---

Allow the accounts which the program requires to sign, but its IDL does not mark
as signers, to be passed as signers. `leafOwner` and `leafDelegate` in `transfer`
and `burn`, and `treeDelegate` in `setAndVerifyCollection`, now take either an
address or a signer. Before, those instructions never asked for the signature,
and failed with `LeafAuthorityMustSign` unless the account signed for another
reason, such as paying the fee.
