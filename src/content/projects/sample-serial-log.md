---
title: Serial log inspector
summary: Find errors and dropped frames in serial logs.
sample: true
---

## Quick check

This example extracts warning and error lines from a saved serial trace.

```sh
rg -n 'WARN|ERROR|dropped frame' fixtures/serial.log
```
