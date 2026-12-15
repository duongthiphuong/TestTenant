import { runWaveDeep } from "./lib/run-wave-deep.mjs";
runWaveDeep("W5").catch((e) => {
  console.error(e);
  process.exit(1);
});
