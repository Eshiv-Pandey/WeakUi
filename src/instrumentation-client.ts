import { config } from "zod/v4/core";

// This catalogue serves a CSP without eval. Use Zod's interpreted validators.
config({ jitless: true });
