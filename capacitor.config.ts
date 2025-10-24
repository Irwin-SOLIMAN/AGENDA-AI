import type {CapacitorConfig} from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.agenda.ai',
  appName: 'Agenda AI',
  webDir: 'dist',
  server: {
    url: process.env.VITE_FRONTEND_URL_LAN, // pour hot reload
    cleartext: true
  }
};

export default config;