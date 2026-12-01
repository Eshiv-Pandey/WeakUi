import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  viteFinal: (config) => mergeConfig(config, {
    resolve: { alias: { "@": fileURLToPath(new URL("../src/", import.meta.url)) } },
  }),
  staticDirs: ["../public"],
};
export default config;
