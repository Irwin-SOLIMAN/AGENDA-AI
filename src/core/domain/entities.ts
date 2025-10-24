export interface CalendarEvent {
  id?: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  attendees: string[];
  reminderMinutes: number;
  recurrence?: RecurrenceRule;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: Date;
  count?: number;
}

export type EventStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface VoiceCommand {
  id: string;
  transcript: string;
  parsedData?: ParsedEventData;
  timestamp: Date;
  confidence: number;
}

export interface ParsedEventData {
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  attendees: string[];
  reminderMinutes: number;
  confidence: number;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  calendarConnected: boolean;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}