import { config } from "@remotion/eslint-config-flat";

// The documentary kit is synced from the library; lint project-authored composition files.
export default [{ ignores: ["src/lib/**"] }, ...config];
