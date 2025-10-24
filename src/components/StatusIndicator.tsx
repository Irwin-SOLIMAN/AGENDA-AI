import { colors } from "../theme/design-system";

const StatusIndicator = ({ status, message, type = 'info' }) => {
  const typeColors = {
    info: colors.primary,
    success: colors.success,
    error: colors.danger,
    warning: colors.warning
  };

  const color = typeColors[type];

  return (
    <div style={{
      padding: '20px 24px',
      background: colors.secondary.main,
      borderRadius: '16px',
      border: `2px solid ${color}40`,
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    }}>
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        background: color,
        boxShadow: `0 0 12px ${color}60`,
        animation: type === 'info' ? 'pulse 2s ease-in-out infinite' : 'none'
      }} />
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '14px',
          fontWeight: 600,
          color: colors.primary.main,
          marginBottom: '4px'
        }}>
          {status}
        </div>
        {message && (
          <div style={{
            fontSize: '14px',
            color: colors.secondary.main
          }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusIndicator;