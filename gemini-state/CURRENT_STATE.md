# PrepZen Current State

- **LatencyEndToEndStudio:** Fixed `requestAnimationFrame` velocity so packet speed scales with QPS and slows under faults; edges dynamically reroute when components are removed/restored.
- **New Sub-Tab:** `Scale & Calc` (`src/components/ScaleCalculatorTab.tsx` + `src/data/scaleEstimationData.ts`) with DAU/QPS/storage/bandwidth/Little's Law calculator, prompt keyword rules, and global + India production scale benchmarks (Google, Facebook, WhatsApp, Airbnb, MakeMyTrip, BookMyShow).
- **Preserved Module:** `src/components/RestHub.tsx`
