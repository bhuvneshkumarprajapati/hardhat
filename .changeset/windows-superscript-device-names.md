---
"@nomicfoundation/hardhat-utils": patch
---

Fixed `sanitizeFilename` to handle reserved Windows device names containing superscript digits, including `COM¹` and `LPT².log`.
