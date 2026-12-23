---
"@nomicfoundation/hardhat-utils": patch
---

Fixed object overrides in `deepMerge` that retained character indexes, array entries, or class fields from the previous value. Fixed `bindAllMethods` to bind inherited methods without evaluating lazy getters.
