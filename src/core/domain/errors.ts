export class DomainError extends Error {
  constructor(message: string, code: string) {
    super(message);
    this.name = code;
  }
}

export class AuthenticationError extends DomainError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_ERROR');
  }
}

export class LLMError extends DomainError {
  constructor(message = 'LLM processing failed') {
    super(message, 'LLM_ERROR');
  }
}

export class SpeechRecognitionError extends DomainError {
  constructor(message = 'Speech recognition failed') {
    super(message, 'SPEECH_ERROR');
  }
}

export class CalendarError extends DomainError {
  constructor(message = 'Calendar operation failed') {
    super(message, 'CALENDAR_ERROR');
  }
}