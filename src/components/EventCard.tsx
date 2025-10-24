import { Calendar, Check, Clock, Users, X, Zap } from "lucide-react";
import { colors } from "../theme/design-system";

const EventCard = ({ event, onConfirm, onCancel, isProcessing }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{
      background: `linear-gradient(135deg, ${colors.secondary.main} 0%, ${colors.secondary.main} 100%)`,
      borderRadius: '24px',
      padding: '32px',
      marginBottom: '24px',
      border: `2px solid ${colors.primary}40`,
      boxShadow: `0 10px 30px rgba(0,0,0,0.3), 0 0 0 1px ${colors.primary}20`,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative gradient */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '200px',
        height: '200px',
        background: `radial-gradient(circle, ${colors.primary}20, transparent 70%)`,
        pointerEvents: 'none'
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary.light} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Calendar color="white" size={24} />
          </div>
          <h3 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: 700,
            color: colors.primary.dark
          }}>
            {event.title}
          </h3>
        </div>

        {/* Event Details */}
        <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {event.description && (
            <div style={{
              padding: '16px',
              background: colors.primary.dark,
              borderRadius: '12px',
              borderLeft: `4px solid ${colors.primary}`
            }}>
              <p style={{
                margin: 0,
                fontSize: '15px',
                lineHeight: '1.6',
                color: colors.primary.dark
              }}>
                {event.description}
              </p>
            </div>
          )}

          {/* Date & Time */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
          }}>
            <div style={{
              padding: '16px',
              background: colors.primary.dark,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Clock color={colors.primary.main} size={20} />
              <div>
                <div style={{ fontSize: '12px', color: colors.primary.dark, marginBottom: '4px' }}>
                  Début
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.primary.dark }}>
                  {formatTime(event.startDate)}
                </div>
              </div>
            </div>

            <div style={{
              padding: '16px',
              background: colors.primary.dark,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Clock color={colors.primary.main} size={20} />
              <div>
                <div style={{ fontSize: '12px', color: colors.secondary.main, marginBottom: '4px' }}>
                  Fin
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.primary.dark }}>
                  {formatTime(event.endDate)}
                </div>
              </div>
            </div>
          </div>

          <div style={{
            padding: '16px',
            background: colors.primary.dark,
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '14px', color: colors.primary.dark, fontWeight: 600 }}>
              📅 {formatDate(event.startDate)}
            </div>
          </div>

          {/* Attendees */}
          {event.attendees && event.attendees.length > 0 && (
            <div style={{
              padding: '16px',
              background: colors.primary.dark,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Users color={colors.primary.main} size={20} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '12px', color: colors.secondary.main, marginBottom: '4px' }}>
                  Participants
                </div>
                <div style={{ fontSize: '14px', color: colors.primary.dark }}>
                  {event.attendees.join(', ')}
                </div>
              </div>
            </div>
          )}

          {/* Reminder */}
          <div style={{
            padding: '16px',
            background: colors.primary.dark,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Zap color={colors.warning} size={20} />
            <div>
              <span style={{ fontSize: '14px', color: colors.primary.dark }}>
                Rappel {event.reminderMinutes} minutes avant
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px'
        }}>
          <button
            onClick={onCancel}
            disabled={isProcessing}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: `2px solid ${colors.border}`,
              background: 'transparent',
              color: colors.secondary.main,
              fontSize: '16px',
              fontWeight: 600,
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
              opacity: isProcessing ? 0.5 : 1
            }}
            onMouseEnter={(e) => {
              if (!isProcessing) {
                e.currentTarget.style.background = colors.primary.dark;
                e.currentTarget.style.borderColor = colors.danger;
                e.currentTarget.style.color = colors.danger;
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = colors.border;
              e.currentTarget.style.color = colors.secondary.main;
            }}
          >
            <X size={20} />
            Annuler
          </button>

          <button
            onClick={onConfirm}
            disabled={isProcessing}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: 'none',
              background: `linear-gradient(135deg, ${colors.success} 0%, #059669 100%)`,
              color: 'white',
              fontSize: '16px',
              fontWeight: 600,
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: `0 4px 12px ${colors.success}40`,
              transition: 'all 0.2s ease',
              opacity: isProcessing ? 0.5 : 1
            }}
            onMouseEnter={(e) => {
              if (!isProcessing) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 6px 20px ${colors.success}50`;
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = `0 4px 12px ${colors.success}40`;
            }}
          >
            <Check size={20} />
            {isProcessing ? 'Création...' : 'Confirmer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;