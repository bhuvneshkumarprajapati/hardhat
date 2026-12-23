---
"@nomicfoundation/hardhat-utils": patch
---

Fixed `parseVersion` accepting empty prerelease or build identifiers and silently rounding version numbers outside the safe integer range.
