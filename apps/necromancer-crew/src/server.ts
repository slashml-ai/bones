import { startBonesApp } from "../../../packages/bones-core/src/index.js";
import { necromancerManifest } from "./manifest.js";

startBonesApp(necromancerManifest, "NECROMANCER_PORT");
