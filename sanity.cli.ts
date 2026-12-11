import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: '133b4mp9',
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'development'
  },
  studioHost: process.env.SANITY_STUDIO_HOSTNAME,
  project: {
    basePath: '/admin'
  },
  /**
   * Enable auto-updates for studios.
   * Learn more at https://www.sanity.io/docs/cli#auto-updates
   */
  deployment: {
    appId: 'kemzlj6nkw2dxh9uyurx2vhf',
    autoUpdates: true
  },
  typegen: {
    path: 'src/**/*.{ts,tsx,js,jsx}',
    schema: 'schema.json',
    generates: './src/sanity/types/generatedTypes.ts'
  }
});
