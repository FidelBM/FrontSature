import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Radio, Zap } from 'lucide-react';
import { generateTelemetry } from '../mock/satelliteData';

const SatelliteCard = ({ satellite }) => {
  const navigate = useNavigate();
  const [telemetry, setTelemetry] = useState(generateTelemetry(satellite));

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(generateTelemetry(satellite));
    }, 2000);

    return () => clearInterval(interval);
  }, [satellite]);

  const getStatusColor = () => {
    return satellite.status === 'Activo' ? '#6BB168' : '#E07B7B';
  };

  const getStatusBgColor = () => {
    return satellite.status === 'Activo' ? 'rgba(107, 177, 104, 0.12)' : 'rgba(224, 123, 123, 0.12)';
  };

  const handleClick = () => {
    navigate(`/satellite/${satellite.id}`);
  };

  return (
    <div
      onClick={handleClick}
      style={{
        background: 'rgba(20, 20, 20, 0.7)',
        border: '1px solid rgba(100, 116, 139, 0.2)',
        borderRadius: '16px',
        padding: '24px',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: 'blur(10px)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(30, 30, 30, 0.85)';
        e.currentTarget.style.borderColor = 'rgba(139, 157, 195, 0.35)';
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(20, 20, 20, 0.7)';
        e.currentTarget.style.borderColor = 'rgba(100, 116, 139, 0.2)';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Subtle top accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: `linear-gradient(90deg, transparent, ${getStatusColor()}, transparent)`,
        opacity: 0.5
      }} />

      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '10px'
        }}>
          <h3 style={{
            fontSize: '19px',
            fontWeight: 600,
            color: '#E8EDF4',
            margin: 0,
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            letterSpacing: '-0.2px',
            lineHeight: '1.3'
          }}>
            {satellite.name}
          </h3>
          <span style={{
            fontSize: '11px',
            color: getStatusColor(),
            fontWeight: 600,
            padding: '5px 10px',
            background: getStatusBgColor(),
            borderRadius: '6px',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            letterSpacing: '0.3px',
            textTransform: 'uppercase',
            border: `1px solid ${getStatusColor()}30`
          }}>
            {satellite.status}
          </span>
        </div>
        <div style={{
          fontSize: '13px',
          color: '#8B9DC3',
          fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
          marginBottom: '6px',
          fontWeight: 500
        }}>
          {satellite.code}
        </div>
        <div style={{
          fontSize: '13px',
          color: '#647589',
          fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
          fontWeight: 400
        }}>
          {satellite.type}
        </div>
      </div>

      {/* Orbit Badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '6px 12px',
        background: 'rgba(139, 157, 195, 0.08)',
        border: '1px solid rgba(139, 157, 195, 0.2)',
        borderRadius: '8px',
        fontSize: '12px',
        color: '#8B9DC3',
        fontWeight: 600,
        marginBottom: '20px',
        fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
        letterSpacing: '0.3px'
      }}>
        {satellite.orbit}
      </div>

      {/* Telemetry Stats */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {/* Battery */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Zap size={15} color="#8B9DC3" strokeWidth={2} />
            <span style={{
              fontSize: '12px',
              color: '#8B9DC3',
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
              fontWeight: 500,
              letterSpacing: '0.3px'
            }}>
              Power
            </span>
            <span style={{
              marginLeft: 'auto',
              fontSize: '14px',
              color: '#E8EDF4',
              fontWeight: 600,
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
            }}>
              {telemetry.battery.toFixed(1)}%
            </span>
          </div>
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(100, 116, 139, 0.15)',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${telemetry.battery}%`,
              height: '100%',
              background: telemetry.battery > 50 
                ? 'linear-gradient(90deg, #6BB168, #7BC878)' 
                : 'linear-gradient(90deg, #E6A347, #E89B4C)',
              transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: '3px'
            }} />
          </div>
        </div>

        {/* Signal */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Radio size={15} color="#8B9DC3" strokeWidth={2} />
            <span style={{
              fontSize: '12px',
              color: '#8B9DC3',
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
              fontWeight: 500,
              letterSpacing: '0.3px'
            }}>
              Signal
            </span>
            <span style={{
              marginLeft: 'auto',
              fontSize: '14px',
              color: '#E8EDF4',
              fontWeight: 600,
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
            }}>
              {telemetry.signalStrength.toFixed(0)}%
            </span>
          </div>
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(100, 116, 139, 0.15)',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${telemetry.signalStrength}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #7B9EC9, #8BADD5)',
              transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              borderRadius: '3px'
            }} />
          </div>
        </div>

        {/* Activity Metrics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          paddingTop: '16px',
          borderTop: '1px solid rgba(100, 116, 139, 0.15)'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Activity size={13} color="#8B9DC3" strokeWidth={2} />
              <span style={{
                fontSize: '11px',
                color: '#647589',
                fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Velocity
              </span>
            </div>
            <span style={{
              fontSize: '15px',
              color: '#E8EDF4',
              fontWeight: 600,
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
            }}>
              {telemetry.velocity.toFixed(2)}
              <span style={{
                fontSize: '11px',
                color: '#8B9DC3',
                fontWeight: 500,
                marginLeft: '4px'
              }}>
                km/s
              </span>
            </span>
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <span style={{
              fontSize: '11px',
              color: '#647589',
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Altitude
            </span>
            <span style={{
              fontSize: '15px',
              color: '#E8EDF4',
              fontWeight: 600,
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
            }}>
              {telemetry.altitude.toFixed(0)}
              <span style={{
                fontSize: '11px',
                color: '#8B9DC3',
                fontWeight: 500,
                marginLeft: '4px'
              }}>
                km
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SatelliteCard;
