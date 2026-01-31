import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Satellite, Search, Filter, Activity, MapPin, Eye, Radio } from 'lucide-react';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5002';

const CatalogPage = () => {
  const navigate = useNavigate();
  const [satellites, setSatellites] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVisible, setFilterVisible] = useState('ALL');
  const [filteredSatellites, setFilteredSatellites] = useState([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Conectar al WebSocket
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true
    });

    socket.on('connect', () => {
      console.log('✅ Conectado al servidor');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('❌ Desconectado del servidor');
      setConnected(false);
    });

    socket.on('satellite_update', (data) => {
      console.log('📡 Datos recibidos:', data);
      if (data.satellites && Array.isArray(data.satellites)) {
        setSatellites(data.satellites);
        setLoading(false);
      }
    });

    // También obtener datos iniciales vía REST API
    fetch(`${SOCKET_URL}/api/satellites`)
      .then(response => response.json())
      .then(data => {
        if (data.success && data.data) {
          setSatellites(data.data);
          setLoading(false);
        }
      })
      .catch(error => {
        console.error('Error al cargar satélites:', error);
      });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    let filtered = satellites;

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(sat =>
        sat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sat.norad_id.toString().includes(searchTerm)
      );
    }

    // Filtrar por visibilidad
    if (filterVisible === 'VISIBLE') {
      filtered = filtered.filter(sat => sat.visibility?.is_visible === true);
    } else if (filterVisible === 'NOT_VISIBLE') {
      filtered = filtered.filter(sat => sat.visibility?.is_visible === false);
    }

    setFilteredSatellites(filtered);
  }, [searchTerm, filterVisible, satellites]);

  const handleSatelliteClick = (norad_id) => {
    navigate(`/satellite/${norad_id}`);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
      paddingTop: '80px'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(10, 10, 10, 0.95)',
        borderBottom: '1px solid rgba(100, 116, 139, 0.15)',
        padding: '18px 7.6923%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backdropFilter: 'blur(20px)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '1600px',
          margin: '0 auto'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px'
          }}>
            <Satellite size={28} color="#8B9DC3" strokeWidth={1.5} />
            <h1 style={{
              fontSize: '22px',
              fontWeight: 500,
              color: '#E8EDF4',
              margin: 0,
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
              letterSpacing: '0.5px'
            }}>
              Sature
            </h1>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              fontSize: '13px',
              color: '#8B9DC3',
              fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
              fontWeight: 500
            }}>
              {filteredSatellites.length} Active Satellites
            </div>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: connected ? '#6BB168' : '#E07B7B',
              boxShadow: connected ? '0 0 10px #6BB168' : '0 0 10px #E07B7B'
            }} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{
        maxWidth: '1600px',
        margin: '0 auto',
        padding: '40px 7.6923%'
      }}>
        {/* Page Title */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '42px',
            fontWeight: 600,
            color: '#E8EDF4',
            margin: '0 0 12px 0',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            letterSpacing: '-0.5px'
          }}>
            Orbital Catalog
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#8B9DC3',
            margin: 0,
            maxWidth: '600px',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            lineHeight: '1.6',
            fontWeight: 400
          }}>
            Real-time monitoring of artificial satellites in Earth orbit from Querétaro, Mexico
          </p>
        </div>

        {/* Filters */}
        <div style={{
          display: 'flex',
          gap: '16px',
          marginBottom: '40px',
          flexWrap: 'wrap'
        }}>
          {/* Search */}
          <div style={{
            position: 'relative',
            flex: '1',
            minWidth: '300px'
          }}>
            <Search
              size={18}
              color="#8B9DC3"
              strokeWidth={1.5}
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)'
              }}
            />
            <input
              type="text"
              placeholder="Search by name or NORAD ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px 14px 48px',
                background: 'rgba(30, 30, 30, 0.6)',
                border: '1px solid rgba(100, 116, 139, 0.2)',
                borderRadius: '12px',
                color: '#E8EDF4',
                fontSize: '15px',
                fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
                outline: 'none',
                transition: 'all 0.25s ease',
                fontWeight: 400
              }}
              onFocus={(e) => {
                e.target.style.background = 'rgba(30, 30, 30, 0.8)';
                e.target.style.borderColor = 'rgba(139, 157, 195, 0.4)';
              }}
              onBlur={(e) => {
                e.target.style.background = 'rgba(30, 30, 30, 0.6)';
                e.target.style.borderColor = 'rgba(100, 116, 139, 0.2)';
              }}
            />
          </div>

          {/* Visibility Filter */}
          <div style={{
            position: 'relative',
            minWidth: '220px'
          }}>
            <Filter
              size={18}
              color="#8B9DC3"
              strokeWidth={1.5}
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                zIndex: 1
              }}
            />
            <select
              value={filterVisible}
              onChange={(e) => setFilterVisible(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px 14px 48px',
                background: 'rgba(30, 30, 30, 0.6)',
                border: '1px solid rgba(100, 116, 139, 0.2)',
                borderRadius: '12px',
                color: '#E8EDF4',
                fontSize: '15px',
                fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
                outline: 'none',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                appearance: 'none',
                fontWeight: 400,
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'12\' height=\'8\' viewBox=\'0 0 12 8\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M1 1.5L6 6.5L11 1.5\' stroke=\'%238B9DC3\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 16px center'
              }}
              onFocus={(e) => {
                e.target.style.background = 'rgba(30, 30, 30, 0.8)';
                e.target.style.borderColor = 'rgba(139, 157, 195, 0.4)';
              }}
              onBlur={(e) => {
                e.target.style.background = 'rgba(30, 30, 30, 0.6)';
                e.target.style.borderColor = 'rgba(100, 116, 139, 0.2)';
              }}
            >
              <option value="ALL">All Satellites</option>
              <option value="VISIBLE">Visible Now</option>
              <option value="NOT_VISIBLE">Not Visible</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '100px 20px',
            color: '#8B9DC3',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '3px solid rgba(139, 157, 195, 0.2)',
              borderTop: '3px solid #8B9DC3',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 20px'
            }} />
            <style>
              {`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}
            </style>
            <p style={{ fontSize: '16px', margin: 0, fontWeight: 400 }}>
              Loading satellites...
            </p>
          </div>
        )}

        {/* Satellite Grid */}
        {!loading && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '24px'
          }}>
            {filteredSatellites.map(satellite => (
              <SatelliteCard
                key={satellite.norad_id}
                satellite={satellite}
                onClick={() => handleSatelliteClick(satellite.norad_id)}
              />
            ))}
          </div>
        )}

        {/* No results */}
        {!loading && filteredSatellites.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '100px 20px',
            color: '#8B9DC3',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
          }}>
            <Satellite 
              size={56} 
              color="rgba(139, 157, 195, 0.3)" 
              strokeWidth={1.5}
              style={{ marginBottom: '20px' }} 
            />
            <p style={{ 
              fontSize: '16px', 
              margin: 0,
              fontWeight: 400
            }}>
              No satellites found
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(100, 116, 139, 0.15)',
        padding: '32px 7.6923%',
        textAlign: 'center',
        color: '#647589',
        fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
        fontSize: '13px',
        marginTop: '80px',
        fontWeight: 400
      }}>
        <p style={{ margin: 0 }}>
          Orbital Command System v2.0 · Real-time Telemetry · Powered by WebSocket
        </p>
      </footer>
    </div>
  );
};

// Satellite Card Component
const SatelliteCard = ({ satellite, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getVisibilityStatus = () => {
    if (!satellite.visibility) return { text: 'Unknown', color: '#647589' };
    return satellite.visibility.is_visible
      ? { text: 'Visible', color: '#6BB168' }
      : { text: 'Below Horizon', color: '#E07B7B' };
  };

  const status = getVisibilityStatus();

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? 'rgba(30, 30, 30, 0.8)' : 'rgba(20, 20, 20, 0.7)',
        border: isHovered ? '1px solid rgba(139, 157, 195, 0.3)' : '1px solid rgba(100, 116, 139, 0.2)',
        borderRadius: '16px',
        padding: '24px',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        backdropFilter: 'blur(10px)',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: isHovered ? '0 12px 32px rgba(0, 0, 0, 0.4)' : '0 4px 16px rgba(0, 0, 0, 0.2)'
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '20px'
      }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#E8EDF4',
            margin: '0 0 8px 0',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            letterSpacing: '-0.2px',
            lineHeight: '1.3'
          }}>
            {satellite.name}
          </h3>
          <div style={{
            fontSize: '12px',
            color: '#8B9DC3',
            fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
            fontWeight: 500
          }}>
            NORAD: {satellite.norad_id}
          </div>
        </div>
        <div style={{
          padding: '6px 12px',
          background: `${status.color}20`,
          border: `1px solid ${status.color}40`,
          borderRadius: '8px',
          fontSize: '11px',
          fontWeight: 600,
          color: status.color,
          letterSpacing: '0.5px',
          fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
        }}>
          {status.text}
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px',
        marginBottom: '16px'
      }}>
        <StatItem
          icon={<Activity size={14} strokeWidth={2} />}
          label="Altitude"
          value={`${satellite.position?.altitude || 0} km`}
          color="#8BADD5"
        />
        <StatItem
          icon={<Radio size={14} strokeWidth={2} />}
          label="Velocity"
          value={`${satellite.position?.speed_kmps || 0} km/s`}
          color="#7B9EC9"
        />
        <StatItem
          icon={<MapPin size={14} strokeWidth={2} />}
          label="Latitude"
          value={`${satellite.position?.latitude || 0}°`}
          color="#9B8EC2"
        />
        <StatItem
          icon={<Eye size={14} strokeWidth={2} />}
          label="Elevation"
          value={`${satellite.visibility?.elevation || 0}°`}
          color="#6BB168"
        />
      </div>

      {/* Additional Info */}
      <div style={{
        borderTop: '1px solid rgba(100, 116, 139, 0.15)',
        paddingTop: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          fontSize: '11px',
          color: '#647589',
          fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
          fontWeight: 500
        }}>
          Period: {satellite.orbital?.period || 0} min
        </div>
        <div style={{
          fontSize: '11px',
          color: '#8B9DC3',
          fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          View Details →
        </div>
      </div>
    </div>
  );
};

// Stat Item Component
const StatItem = ({ icon, label, value, color }) => (
  <div style={{
    background: 'rgba(10, 10, 10, 0.4)',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid rgba(100, 116, 139, 0.1)'
  }}>
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      marginBottom: '6px',
      color: color
    }}>
      {icon}
      <span style={{
        fontSize: '10px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        fontWeight: 600,
        color: '#8B9DC3',
        fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
      }}>
        {label}
      </span>
    </div>
    <div style={{
      fontSize: '15px',
      fontWeight: 600,
      color: '#E8EDF4',
      fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
      letterSpacing: '-0.2px'
    }}>
      {value}
    </div>
  </div>
);

export default CatalogPage;