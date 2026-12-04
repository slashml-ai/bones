import { startBonesApp } from "../../../packages/bones-core/src/index.js";
import { grimoireManifest } from "./manifest.js";

startBonesApp(grimoireManifest, "GRIMOIRE_PORT");
