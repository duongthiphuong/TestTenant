import { runWaveDeep } from "./lib/run-wave-deep.mjs";
runWaveDeep("W6").catch((e) => {
  console.error(e);
  process.exit(1);
});
