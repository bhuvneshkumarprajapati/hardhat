---
"@nomicfoundation/hardhat-utils": patch
---

Fixed `toBigInt` to throw the documented `InvalidParameterError` for invalid strings and retain the original parsing error as its cause.
