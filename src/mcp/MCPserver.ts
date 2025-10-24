
import { CalendarEvent, ParsedEventData } from '../core/domain/entities';
import { ICalendarRepository, ILLMRepository } from '../core/domain/repositories';

// Types MCP Standard
export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}

export interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface MCPContext {
  conversationHistory: MCPMessage[];
  userPreferences: Record<string, any>;
  calendarState: {
    upcomingEvents: CalendarEvent[];
    lastSync: Date | null;
  };
}

export interface MCPMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface MCPToolCall {
  toolName: string;
  parameters: Record<string, any>;
  callId: string;
}

export interface MCPToolResult {
  callId: string;
  success: boolean;
  result?: any;
  error?: string;
}

// Implémentation du serveur MCP
export class MCPServer {
  private context: MCPContext;
  private tools: Map<string, MCPTool>;
  private toolHandlers: Map<string, (params: any) => Promise<any>>;
  
  constructor(
    private calendarRepo: ICalendarRepository,
    private llmRepo: ILLMRepository
  ) {
    this.context = {
      conversationHistory: [],
      userPreferences: {},
      calendarState: {
        upcomingEvents: [],
        lastSync: null
      }
    };
    
    this.tools = new Map();
    this.toolHandlers = new Map();
    
    this.registerDefaultTools();
  }

  // Enregistrer les outils standard
  private registerDefaultTools(): void {
    // Outil 1: Créer un événement
    this.registerTool(
      {
        name: 'create_calendar_event',
        description: 'Crée un nouvel événement dans Google Calendar',
        inputSchema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Titre de l\'événement' },
            description: { type: 'string', description: 'Description détaillée' },
            startDateTime: { type: 'string', description: 'Date/heure début ISO 8601' },
            endDateTime: { type: 'string', description: 'Date/heure fin ISO 8601' },
            attendees: { 
              type: 'array', 
              items: { type: 'string' },
              description: 'Liste des emails des participants'
            },
            reminderMinutes: { type: 'number', description: 'Minutes avant rappel' }
          },
          required: ['title', 'startDateTime', 'endDateTime']
        }
      },
      async (params) => {
        const event: CalendarEvent = {
          title: params.title,
          description: params.description,
          startDate: new Date(params.startDateTime),
          endDate: new Date(params.endDateTime),
          attendees: params.attendees || [],
          reminderMinutes: params.reminderMinutes || 15,
          status: 'confirmed' as any,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        return await this.calendarRepo.createEvent(event);
      }
    );

    // Outil 2: Lister événements
    this.registerTool(
      {
        name: 'list_calendar_events',
        description: 'Liste les événements à venir',
        inputSchema: {
          type: 'object',
          properties: {
            startDate: { type: 'string', description: 'Date début ISO 8601' },
            endDate: { type: 'string', description: 'Date fin ISO 8601' },
            maxResults: { type: 'number', description: 'Nombre max de résultats' }
          },
          required: ['startDate', 'endDate']
        }
      },
      async (params) => {
        const events = await this.calendarRepo.getEvents(
          new Date(params.startDate),
          new Date(params.endDate)
        );
        
        return events.slice(0, params.maxResults || 10);
      }
    );

    // Outil 3: Modifier événement
    this.registerTool(
      {
        name: 'update_calendar_event',
        description: 'Modifie un événement existant',
        inputSchema: {
          type: 'object',
          properties: {
            eventId: { type: 'string', description: 'ID de l\'événement' },
            updates: { type: 'object', description: 'Champs à modifier' }
          },
          required: ['eventId', 'updates']
        }
      },
      async (params) => {
        return await this.calendarRepo.updateEvent(params.eventId, params.updates);
      }
    );

    // Outil 4: Supprimer événement
    this.registerTool(
      {
        name: 'delete_calendar_event',
        description: 'Supprime un événement',
        inputSchema: {
          type: 'object',
          properties: {
            eventId: { type: 'string', description: 'ID de l\'événement' }
          },
          required: ['eventId']
        }
      },
      async (params) => {
        await this.calendarRepo.deleteEvent(params.eventId);
        return { success: true };
      }
    );

    // Outil 5: Recherche de créneaux libres
    this.registerTool(
      {
        name: 'find_free_slots',
        description: 'Trouve des créneaux libres dans le calendrier',
        inputSchema: {
          type: 'object',
          properties: {
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            durationMinutes: { type: 'number' }
          },
          required: ['startDate', 'endDate', 'durationMinutes']
        }
      },
      async (params) => {
        const events = await this.calendarRepo.getEvents(
          new Date(params.startDate),
          new Date(params.endDate)
        );
        
        return this.findFreeSlots(
          events,
          new Date(params.startDate),
          new Date(params.endDate),
          params.durationMinutes
        );
      }
    );
  }

  // Enregistrer un outil personnalisé
  registerTool(tool: MCPTool, handler: (params: any) => Promise<any>): void {
    this.tools.set(tool.name, tool);
    this.toolHandlers.set(tool.name, handler);
  }

  // Lister tous les outils disponibles
  listTools(): MCPTool[] {
    return Array.from(this.tools.values());
  }

  // Exécuter un outil
  async executeTool(call: MCPToolCall): Promise<MCPToolResult> {
    const handler = this.toolHandlers.get(call.toolName);
    
    if (!handler) {
      return {
        callId: call.callId,
        success: false,
        error: `Tool '${call.toolName}' not found`
      };
    }

    try {
      const result = await handler(call.parameters);
      
      return {
        callId: call.callId,
        success: true,
        result
      };
    } catch (error: any) {
      return {
        callId: call.callId,
        success: false,
        error: error.message
      };
    }
  }

  // Traiter une commande vocale avec contexte
  async processVoiceCommand(transcript: string): Promise<{
    parsed: ParsedEventData;
    suggestedTool: string;
    toolParameters: any;
  }> {
    // Ajouter au contexte
    this.addToContext({
      role: 'user',
      content: transcript,
      timestamp: new Date()
    });

    // Parser avec le LLM en utilisant le contexte
    const contextStr = this.buildContextString();
    const parsed = await this.llmRepo.parseVoiceCommand(transcript, contextStr);

    // Déterminer l'outil approprié
    const suggestedTool = 'create_calendar_event';
    const toolParameters = {
      title: parsed.title,
      description: parsed.description,
      startDateTime: parsed.startDate.toISOString(),
      endDateTime: parsed.endDate.toISOString(),
      attendees: parsed.attendees,
      reminderMinutes: parsed.reminderMinutes
    };

    return { parsed, suggestedTool, toolParameters };
  }

  // Construire le contexte pour le LLM
  private buildContextString(): string {
    const recentMessages = this.context.conversationHistory.slice(-5);
    const upcomingEvents = this.context.calendarState.upcomingEvents.slice(0, 3);

    let context = 'Contexte de la conversation:\n';
    
    recentMessages.forEach(msg => {
      context += `[${msg.role}]: ${msg.content}\n`;
    });

    if (upcomingEvents.length > 0) {
      context += '\nÉvénements à venir:\n';
      upcomingEvents.forEach(evt => {
        context += `- ${evt.title} le ${evt.startDate.toLocaleDateString()}\n`;
      });
    }

    return context;
  }

  // Ajouter un message au contexte
  addToContext(message: MCPMessage): void {
    this.context.conversationHistory.push(message);
    
    // Garder seulement les 20 derniers messages
    if (this.context.conversationHistory.length > 20) {
      this.context.conversationHistory = this.context.conversationHistory.slice(-20);
    }
  }

  // Mettre à jour l'état du calendrier
  async updateCalendarState(): Promise<void> {
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    this.context.calendarState.upcomingEvents = await this.calendarRepo.getEvents(
      now,
      weekLater
    );
    this.context.calendarState.lastSync = new Date();
  }

  // Trouver des créneaux libres
  private findFreeSlots(
    events: CalendarEvent[],
    startDate: Date,
    endDate: Date,
    durationMinutes: number
  ): Array<{ start: Date; end: Date }> {
    const freeSlots: Array<{ start: Date; end: Date }> = [];
    const sortedEvents = events.sort((a, b) => 
      a.startDate.getTime() - b.startDate.getTime()
    );

    let currentTime = new Date(startDate);
    const endTime = new Date(endDate);

    for (const event of sortedEvents) {
      const gapMinutes = (event.startDate.getTime() - currentTime.getTime()) / 60000;
      
      if (gapMinutes >= durationMinutes) {
        freeSlots.push({
          start: new Date(currentTime),
          end: new Date(event.startDate)
        });
      }
      
      currentTime = new Date(Math.max(currentTime.getTime(), event.endDate.getTime()));
    }

    // Créneau final
    const finalGap = (endTime.getTime() - currentTime.getTime()) / 60000;
    if (finalGap >= durationMinutes) {
      freeSlots.push({
        start: new Date(currentTime),
        end: endTime
      });
    }

    return freeSlots;
  }

  // Obtenir le contexte complet
  getContext(): MCPContext {
    return this.context;
  }

  // Définir les préférences utilisateur
  setUserPreference(key: string, value: any): void {
    this.context.userPreferences[key] = value;
  }

  // Nettoyer le contexte
  clearContext(): void {
    this.context.conversationHistory = [];
  }
}

// Factory pour créer une instance MCP
export function createMCPServer(
  calendarRepo: ICalendarRepository,
  llmRepo: ILLMRepository
): MCPServer {
  return new MCPServer(calendarRepo, llmRepo);
}