import type { CalendarEvent, ParsedEventData } from "./entities";

export interface ICalendarRepository {
  createEvent(event: CalendarEvent): Promise<CalendarEvent>;
  getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]>;
  updateEvent(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;
  deleteEvent(id: string): Promise<void>;
  authenticate(): Promise<boolean>;
  isAuthenticated(): boolean;
}

export interface ILLMRepository {
  initialize(): Promise<void>;
  parseVoiceCommand(transcript: string, context?: string): Promise<ParsedEventData>;
  isReady(): boolean;
  getModelInfo(): { name: string; size: string; loaded: boolean };
}

export interface ISpeechRepository {
  startRecording(): Promise<void>;
  stopRecording(): Promise<string>;
  isRecording(): boolean;
  requestPermissions(): Promise<boolean>;
}

export interface IStorageRepository {
  save<T>(key: string, value: T): Promise<void>;
  load<T>(key: string): Promise<T | null>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}