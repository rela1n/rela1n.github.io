---
title: Orbital pass planner
summary: Predict satellite passes for a ground station.
featured: true
sample: true
---

## Inputs and output

This example uses saved orbital elements, a ground station location, and a UTC time window. The planner reports acquisition time, peak elevation, and loss of signal for each predicted pass.

```sh
python pass_planner.py --tle fixtures/orbit.tle --station fixtures/station.json
```
