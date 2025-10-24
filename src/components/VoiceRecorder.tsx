import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Brain, Sparkles } from 'lucide-react';

// Design tokens
const colors = {
  primary: '#6366F1',
  primaryLight: '#818CF8',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  bgPrimary: '#0F172A',
  bgSecondary: '#1E293B',
  bgTertiary: '#334155',
  textPrimary: '#F1F5F9',
  textSecondary: '#CBD5E1',
  border: '#475569'
};

// VoiceRecorder Component
const VoiceRecorder = ({ isRecording, onStart, onStop, transcript, disabled }) => {
  const [visualBars, setVisualBars] = useState(Array(20).fill(0));

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setVisualBars(Array(20).fill(0).map(() => Math.random()));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  return (
    <div style={{
      background: `linear-gradient(135deg, ${colors.bgSecondary} 0%, ${colors.bgTertiary} 100%)`,
      borderRadius: '24px',
      padding: '32px',
      marginBottom: '24px',
      boxShadow: isRecording 
        ? `0 0 40px ${colors.primary}40` 
        : '0 10px 30px rgba(0,0,0,0.3)',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background animation */}
      {isRecording && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at 50% 50%, ${colors.primary}15, transparent 70%)`,
          animation: 'pulse 2s ease-in-out infinite'
        }} />
      )}

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Title */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px'
        }}>
          <Brain color={colors.primary} size={28} />
          <h2 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: 700,
            color: colors.textPrimary,
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Assistant Vocal Intelligent
          </h2>
        </div>

        {/* Audio Visualizer */}
        {isRecording && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '4px',
            height: '80px',
            marginBottom: '24px'
          }}>
            {visualBars.map((height, i) => (
              <div
                key={i}
                style={{
                  width: '4px',
                  height: `${Math.max(20, height * 80)}px`,
                  background: `linear-gradient(to top, ${colors.primary}, ${colors.primaryLight})`,
                  borderRadius: '2px',
                  transition: 'height 0.1s ease'
                }}
              />
            ))}
          </div>
        )}

        {/* Record Button */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <button
            onClick={isRecording ? onStop : onStart}
            disabled={disabled}
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: 'none',
              background: isRecording 
                ? `linear-gradient(135deg, ${colors.danger} 0%, #DC2626 100%)`
                : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
              color: 'white',
              fontSize: '48px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              boxShadow: isRecording
                ? `0 0 30px ${colors.danger}60`
                : `0 10px 30px ${colors.primary}40`,
              transition: 'all 0.3s ease',
              transform: isRecording ? 'scale(1.05)' : 'scale(1)',
              opacity: disabled ? 0.5 : 1
            }}
            onMouseEnter={(e) => {
              if (!disabled) e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = isRecording ? 'scale(1.05)' : 'scale(1)';
            }}
          >
            {isRecording ? <MicOff size={56} /> : <Mic size={56} />}
          </button>
        </div>

        {/* Status */}
        <div style={{
          textAlign: 'center',
          color: colors.textSecondary,
          fontSize: '16px',
          fontWeight: 500
        }}>
          {isRecording ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: colors.danger,
                animation: 'blink 1s ease-in-out infinite'
              }} />
              En écoute...
            </div>
          ) : (
            'Appuyez pour commencer'
          )}
        </div>

        {/* Transcript */}
        {transcript && (
          <div style={{
            marginTop: '24px',
            padding: '20px',
            background: colors.bgPrimary,
            borderRadius: '16px',
            border: `2px solid ${colors.border}`,
            position: 'relative'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <Sparkles size={18} color={colors.warning} />
              <span style={{
                fontSize: '14px',
                fontWeight: 600,
                color: colors.textSecondary,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Transcription
              </span>
            </div>
            <p style={{
              margin: 0,
              fontSize: '16px',
              lineHeight: '1.6',
              color: colors.textPrimary
            }}>
              "{transcript}"
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
};

export default VoiceRecorder;