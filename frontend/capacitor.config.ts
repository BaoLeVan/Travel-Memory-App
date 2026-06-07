import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.travelmemorymap.app',
  appName: 'Travel Memory Map',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
