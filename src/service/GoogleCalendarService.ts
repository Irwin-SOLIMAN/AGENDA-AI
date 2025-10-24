import { Browser } from '@capacitor/browser';
import { Preferences } from '@capacitor/preferences';
import axios from 'axios';
import { CONFIG } from '../config/config';

export interface CalendarEvent {
  summary: string;
  description?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  attendees?: Array<{ email: string }>;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{ method: string; minutes: number }>;
  };
}

class GoogleCalendarService {
  private accessToken: string | null = null;

  async initialize() {
    const { value } = await Preferences.get({ key: 'google_access_token' });
    this.accessToken = value;
  }

  async authenticate(): Promise<boolean> {
    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = await this.generateCodeChallenge(codeVerifier);
    
    await Preferences.set({ key: 'code_verifier', value: codeVerifier });

    const authUrl = `${CONFIG.GOOGLE_AUTH_URL}?` +
      `client_id=${CONFIG.GOOGLE_CLIENT_ID}&` +
      `redirect_uri=${CONFIG.GOOGLE_REDIRECT_URI}&` +
      `response_type=code&` +
      `scope=${CONFIG.GOOGLE_SCOPES}&` +
      `code_challenge=${codeChallenge}&` +
      `code_challenge_method=S256`;

    await Browser.open({ url: authUrl });
    
    // L'utilisateur doit être redirigé vers votre app
    // Vous devrez gérer le deep link dans App.tsx
    return true;
  }

  async handleAuthCallback(code: string): Promise<boolean> {
    try {
      const { value: codeVerifier } = await Preferences.get({ key: 'code_verifier' });
      
      const response = await axios.post(CONFIG.GOOGLE_TOKEN_URL, {
        code,
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        redirect_uri: CONFIG.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier
      });

      this.accessToken = response.data.access_token;
      await Preferences.set({ 
        key: 'google_access_token', 
        value: this.accessToken 
      });
      
      return true;
    } catch (error) {
      console.error('Auth error:', error);
      return false;
    }
  }

  async createEvent(event: CalendarEvent): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    const response = await axios.post(
      `${CONFIG.CALENDAR_API_URL}/calendars/primary/events`,
      event,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data;
  }

  private generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  private async generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode(...new Uint8Array(hash)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }
}

export default new GoogleCalendarService();