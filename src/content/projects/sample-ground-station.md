---
title: Ground station telemetry
summary: Decode radio frames from a recorded capture.
featured: true
sample: true
---

## Bench setup

This example replays a small packet capture. The fixture contains a valid frame, a frame with a bad checksum, and a truncated frame.

## Checks

The decoder should return the valid frame and report why it discarded the other two.

```sh
head -n 5 fixtures/receiver.log
python -m unittest discover -s tests -p 'test_telemetry.py'
```
