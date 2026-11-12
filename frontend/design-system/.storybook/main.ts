/** @type { import('@storybook/html-vite').StorybookConfig } */
import { mergeConfig } from 'vite';

const config = {
  stories: [
    '../**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../**/*.stories.mdx'
  ],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y'
  ],
  framework: {
    name: '@storybook/html-vite',
    options: {}
  },
  docs: {
    autodocs: 'tag'
  },
  staticDirs: ['../public'],
  viteFinal: async (config) => {
    return mergeConfig(config, {
      resolve: {
        alias: {
          '@': '/src'
        }
      },
      css: {
        postcss: {}
      }
    });
  }
};

export default config;