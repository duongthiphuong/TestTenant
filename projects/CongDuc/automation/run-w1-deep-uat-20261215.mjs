import { runWaveDeep } from "./lib/run-wave-deep.mjs";
runWaveDeep("W1").catch((e) => {
  console.error(e);
  process.exit(1);
});
