import { pipeline, env } from '@xenova/transformers';
import type { ILLMRepository } from '../../core/domain/repositories';
import type { ParsedEventData } from '../../core/domain/entities';
import { LLMError } from '../../core/domain/errors';
import {  add, startOfDay, setHours, setMinutes } from 'date-fns';

// Configuration pour l'environnement mobile
env.allowLocalModels = false;
env.useBrowserCache = true;

export class EmbeddedLLMService implements ILLMRepository {
  private generator: any = null;
  private isInitialized = false;
  private modelName = 'Xenova/LaMini-Flan-T5-783M'; // Modèle léger ~3GB
  
  async initialize(): Promise<void> {

    if (this.isInitialized) {
      return;
    }

    console.log("Cache utilisé :", env.cacheDir);
    console.log("generator :", this.generator);

    try {
      console.log('🤖 Chargement du modèle LLM embarqué...');
      
       if (!this.generator) {
      // Utiliser un modèle text2text-generation pour parsing structuré
      this.generator = await pipeline(
        'text2text-generation',
        this.modelName,
        { 
          quantized: true, // Réduction taille
          revision: 'main'
        }
      );
    }
      
      this.isInitialized = true;
      console.log('✅ Modèle LLM chargé avec succès');
      console.log("Cache remplis :", env.cacheDir);
      console.log("generator :", this.generator);
    } catch (error) {
      console.error('❌ Erreur chargement LLM:', error);
      throw new LLMError('Failed to initialize embedded LLM');
    }
  }

  async parseVoiceCommand(
    transcript: string, 
    context?: string
  ): Promise<ParsedEventData> {
    if (!this.isInitialized) {
      throw new LLMError('LLM not initialized');
    }

    try {
      const now = new Date();
      console.log("transcript", transcript)
      const prompt = this.buildPrompt(transcript, now, context);
      console.log("prompt", prompt)
      // Génération avec le modèle
      const result = await this.generator(prompt, {
        max_new_tokens: 200,
        temperature: 0.3,
        do_sample: false,
        num_beams: 1
      });

      const generatedText = result[0].generated_text;
      
      // Parser la sortie du modèle
      return this.parseModelOutput(generatedText, transcript, now);
    } catch (error) {
      console.error('LLM parsing error:', error);
      
      // Fallback: parsing basique avec regex
      return this.fallbackParsing(transcript);
    }
  }

  private buildPrompt(transcript: string, now: Date, context?: string): string {
    const dateStr = now.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    return `Date actuelle: ${dateStr}
Heure actuelle: ${now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}

Tâche: Extraire les informations d'un événement calendrier depuis cette commande vocale.

Commande: "${transcript}"

Réponds au format suivant (une ligne par information):
TITRE: [titre de l'événement]
DESCRIPTION: [description ou NONE]
DATE_DEBUT: [YYYY-MM-DD]
HEURE_DEBUT: [HH:MM]
DATE_FIN: [YYYY-MM-DD]
HEURE_FIN: [HH:MM]
PARTICIPANTS: [email1,email2 ou NONE]
RAPPEL: [nombre de minutes]

Règles:
- Si pas d'heure spécifiée, utilise 09:00
- Si pas de durée, ajoute 1 heure
- Pour "demain", calcule la vraie date
- Pour "lundi prochain", trouve le prochain lundi
- RAPPEL par défaut: 15 minutes

Réponse:`;
  }

  private parseModelOutput(
    output: string, 
    originalTranscript: string,
    now: Date
  ): ParsedEventData {
    const lines = output.split('\n').map(l => l.trim());
    const data: any = {};

    for (const line of lines) {
      if (line.startsWith('TITRE:')) {
        data.title = line.substring(6).trim();
      } else if (line.startsWith('DESCRIPTION:')) {
        const desc = line.substring(12).trim();
        data.description = desc === 'NONE' ? undefined : desc;
      } else if (line.startsWith('DATE_DEBUT:')) {
        data.startDate = line.substring(11).trim();
      } else if (line.startsWith('HEURE_DEBUT:')) {
        data.startTime = line.substring(12).trim();
      } else if (line.startsWith('DATE_FIN:')) {
        data.endDate = line.substring(9).trim();
      } else if (line.startsWith('HEURE_FIN:')) {
        data.endTime = line.substring(10).trim();
      } else if (line.startsWith('PARTICIPANTS:')) {
        const participants = line.substring(13).trim();
        data.attendees = participants === 'NONE' ? [] : participants.split(',');
      } else if (line.startsWith('RAPPEL:')) {
        data.reminderMinutes = parseInt(line.substring(7).trim()) || 15;
      }
    }

    // Construire les dates complètes
    const startDateTime = this.buildDateTime(
      data.startDate, 
      data.startTime || '09:00'
    );
    
    const endDateTime = this.buildDateTime(
      data.endDate, 
      data.endTime || '10:00'
    );

    return {
      title: data.title || this.extractTitleFromTranscript(originalTranscript),
      description: data.description,
      startDate: startDateTime,
      endDate: endDateTime,
      attendees: data.attendees || [],
      reminderMinutes: data.reminderMinutes || 15,
      confidence: 0.8
    };
  }

  private buildDateTime(dateStr: string, timeStr: string): Date {
    try {
      const [year, month, day] = dateStr.split('-').map(Number);
      const [hours, minutes] = timeStr.split(':').map(Number);
      
      return new Date(year, month - 1, day, hours, minutes);
    } catch {
      // Fallback: demain à l'heure spécifiée
      const tomorrow = add(new Date(), { days: 1 });
      const [hours, minutes] = timeStr.split(':').map(Number);
      return setMinutes(setHours(tomorrow, hours), minutes);
    }
  }

  private fallbackParsing(transcript: string): ParsedEventData {
    const now = new Date();
    const title = this.extractTitleFromTranscript(transcript);
    const startDate = this.extractDateFromTranscript(transcript, now);
    const endDate = add(startDate, { hours: 1 });
    const attendees = this.extractEmailsFromTranscript(transcript);
    
    return {
      title,
      description: undefined,
      startDate,
      endDate,
      attendees,
      reminderMinutes: 15,
      confidence: 0.5
    };
  }

  private extractTitleFromTranscript(transcript: string): string {
    // Nettoyer et extraire le titre
    const cleaned = transcript
      .toLowerCase()
      .replace(/^(créer|ajouter|planifier|programmer)\s+(un|une)?\s+/i, '')
      .replace(/\s+(demain|aujourd'hui|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche).*/i, '')
      .trim();
    
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  private extractDateFromTranscript(transcript: string, now: Date): Date {
    const lower = transcript.toLowerCase();
    
    if (lower.includes('demain')) {
      return add(startOfDay(now), { days: 1, hours: 9 });
    }
    
    if (lower.includes("aujourd'hui")) {
      return setHours(setMinutes(now, 0), 9);
    }
    
    const daysMap: Record<string, number> = {
      'lundi': 1, 'mardi': 2, 'mercredi': 3, 'jeudi': 4,
      'vendredi': 5, 'samedi': 6, 'dimanche': 0
    };
    
    for (const [day, targetDay] of Object.entries(daysMap)) {
      if (lower.includes(day)) {
        const currentDay = now.getDay();
        let daysToAdd = targetDay - currentDay;
        if (daysToAdd <= 0) daysToAdd += 7;
        return add(startOfDay(now), { days: daysToAdd, hours: 9 });
      }
    }
    
    // Par défaut: demain
    return add(startOfDay(now), { days: 1, hours: 9 });
  }

  private extractEmailsFromTranscript(transcript: string): string[] {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    return transcript.match(emailRegex) || [];
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  getModelInfo() {
    return {
      name: this.modelName,
      size: '~783MB (quantized)',
      loaded: this.isInitialized
    };
  }
}

export default new EmbeddedLLMService();