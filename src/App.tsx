import { useEffect, useRef, useState } from 'react';
import VoiceRecorder from './components/VoiceRecorder';
import EventCard from './components/EventCard';
import StatusIndicator from './components/StatusIndicator';   
import { colors } from "./theme/design-system";
import { EmbeddedLLMService } from './infrastructure/llm/EmbeddedLLMService';
import type { SpeechRecognitionEvent } from './core/domain/entities';

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedEvent, setParsedEvent] = useState(null);
  const [status, setStatus] = useState({ text: 'Prêt', message: 'Appuyez sur le micro pour commencer', type: 'info' });
  const [isProcessing, setIsProcessing] = useState(false);
  const llmServiceRef = useRef<EmbeddedLLMService | null>(null);


  useEffect(() => {
    llmServiceRef.current = new EmbeddedLLMService();
    llmServiceRef.current.initialize();   
  }, []);


const handleStartRecording = () => {
  setIsRecording(true);
  setTranscript('');
  setParsedEvent(null);
  setStatus({ text: 'En écoute', message: 'Parlez maintenant...', type: 'info' });

  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognitionClass) {
    alert("Votre navigateur ne supporte pas la reconnaissance vocale 😢");
    setIsRecording(false);
    return;
  }

  const recognition = new SpeechRecognitionClass();
  recognition.lang = 'fr-FR';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const text = event.results[0][0].transcript;
    console.log("🎙️ Transcription captée :", text);
    setTranscript(text);
  };

  recognition.onerror = (e: any) => console.error("Speech error", e);
  recognition.onend = () => {
    setIsRecording(false);
    handleStopRecording(); // lance l’analyse du LLM
  };

  recognition.start();
};


  const handleStopRecording = async () => {
  setIsRecording(false);
  setIsProcessing(true);
  setStatus({ text: 'Analyse en cours', message: 'Le LLM traite votre demande...', type: 'info' });

  try {
    const transcriptText = transcript || 'Aucun texte capté';
    console.log("transcriptText", transcriptText)
    const event = await llmServiceRef.current?.parseVoiceCommand(transcriptText);
    console.log('Parsed Event:', event);
    setParsedEvent(event);
    setStatus({ text: 'Événement analysé', message: 'Vérifiez les détails ci-dessous', type: 'success' });
  } catch (err) {
    setStatus({ text: 'Erreur', message: 'Impossible d\'analyser le texte', type: 'error' });
  } finally {
    setIsProcessing(false);
  }
};

  const handleConfirm = () => {
    setIsProcessing(true);
    setStatus({ text: 'Création', message: 'Ajout à Google Calendar...', type: 'info' });

    setTimeout(() => {
      setStatus({ text: 'Succès', message: 'Événement créé avec succès!', type: 'success' });
      setIsProcessing(false);
      
      setTimeout(() => {
        setParsedEvent(null);
        setTranscript('');
        setStatus({ text: 'Prêt', message: 'Appuyez sur le micro pour commencer', type: 'info' });
      }, 2000);
    }, 1500);
  };

  const handleCancel = () => {
    setParsedEvent(null);
    setTranscript('');
    setStatus({ text: 'Annulé', message: 'Opération annulée', type: 'warning' });
    
    setTimeout(() => {
      setStatus({ text: 'Prêt', message: 'Appuyez sur le micro pour commencer', type: 'info' });
    }, 2000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.primary.dark,
      padding: '24px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        maxWidth: '800px',
        margin: '0 auto 32px',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: 800,
          margin: '0 0 12px',
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary.light} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          📅 Agenda Vocal Intelligent
        </h1>
        <p style={{
          fontSize: '16px',
          color: colors.secondary.main,
          margin: 0
        }}>
          Créez vos événements en parlant, le LLM embarqué fait le reste
        </p>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <StatusIndicator 
          status={status.text} 
          message={status.message}
          type={status.type}
        />

        <VoiceRecorder
          isRecording={isRecording}
          onStart={handleStartRecording}
          onStop={handleStopRecording}
          transcript={transcript}
          disabled={isProcessing}
        />

        {parsedEvent && (
          <EventCard
            event={parsedEvent}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            isProcessing={isProcessing}
          />
        )}
      </div>
    </div>
  );
}