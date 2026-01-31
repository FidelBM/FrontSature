import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Zap,
  Radio,
  Thermometer,
  Gauge,
  MapPin,
  Activity,
  Terminal,
  Sun,
  Compass,
  Eye,
  Info,
  Satellite as SatIcon
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import io from 'socket.io-client';

// --- CONFIGURACIÓN DE DATOS ESTÁTICOS (IMÁGENES Y TEXTOS) ---
const SATELLITE_DATA = {
  // Estaciones Espaciales
  25544: { // ISS
    category: "Estaciones Espaciales",
    description: "Laboratorio tripulado permanente para investigación en microgravedad.",
    image: "https://upload.wikimedia.org/wikipedia/commons/0/04/International_Space_Station_after_undocking_of_STS-132.jpg",
    color: "#6BB168"
  },

  // Observatorios Astronómicos
  20580: { // Hubble
    category: "Observatorios Astronómicos",
    description: "Telescopios que miran hacia el espacio exterior (no a la Tierra) para estudiar el universo.",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
    color: "#9B8EC2"
  },

  // Observación Terrestre
  40697: { // Sentinel-2A
    category: "Observación Terrestre (Científica)",
    description: "Vigilan la salud del planeta, recursos naturales, agricultura y desastres.",
    image: "https://upload.wikimedia.org/wikipedia/commons/8/82/Sentinel-2_artist_view.jpg",
    color: "#7B9EC9"
  },
  39634: { // Sentinel-1A
    category: "Observación Terrestre (Científica)",
    description: "Vigilan la salud del planeta, recursos naturales, agricultura y desastres.",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/25/Sentinel-1_artist_view.jpg",
    color: "#7B9EC9"
  },
  25994: { // Terra
    category: "Observación Terrestre (Científica)",
    description: "Vigilan la salud del planeta, recursos naturales, agricultura y desastres.",
    image: "https://upload.wikimedia.org/wikipedia/commons/8/87/Terra_satellite.jpg",
    color: "#7B9EC9"
  },
  27424: { // Aqua
    category: "Observación Terrestre (Científica)",
    description: "Vigilan la salud del planeta, recursos naturales, agricultura y desastres.",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f0/Aqua_satellite.jpg",
    color: "#7B9EC9"
  },

  // Meteorológicos
  25338: { // NOAA 15
    category: "Meteorológicos (Operacionales)",
    description: "Monitoreo específico del clima y predicción del tiempo diario.",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/NOAA-N_Prime.jpg",
    color: "#E6A347"
  },
  28654: { // NOAA 18
    category: "Meteorológicos (Operacionales)",
    description: "Monitoreo específico del clima y predicción del tiempo diario.",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/NOAA-N_Prime.jpg",
    color: "#E6A347"
  },
  33591: { // NOAA 19
    category: "Meteorológicos (Operacionales)",
    description: "Monitoreo específico del clima y predicción del tiempo diario.",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/NOAA-N_Prime.jpg",
    color: "#E6A347"
  },

  // Comunicaciones
  44713: { // Starlink 1007 (Ejemplo genérico de Starlink)
    category: "Comunicaciones",
    description: "Proveen servicios de telefonía, internet y datos (constelaciones masivas).",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/29/Starlink_v1_0.jpg",
    color: "#E8EDF4"
  }
};

const DEFAULT_SATELLITE = {
  category: "Satélite General",
  description: "Satélite artificial en órbita terrestre.",
  image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/NASA_TDRS-K_rendering.jpg/1280px-NASA_TDRS-K_rendering.jpg",
  color: "#8B9DC3"
};

// Fix for leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// WebSocket URL del backend
const SOCKET_URL = 'http://localhost:5002';

const SatelliteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [satellite, setSatellite] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [mapKey, setMapKey] = useState(0);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Obtener info estática basada en el ID
  const staticInfo = SATELLITE_DATA[id] || DEFAULT_SATELLITE;

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true
    });

    socket.on('connect', () => {
      setConnected(true);
      addLog('INFO', 'Conexión establecida');
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('satellite_update', (data) => {
      const satelliteData = data.satellites.find(
        sat => sat.norad_id === parseInt(id)
      );

      if (satelliteData) {
        setSatellite(satelliteData);
        setTelemetry(satelliteData);
        setLoading(false);
        setError(null);

        setChartData(prev => {
          const newData = [...prev];
          if (newData.length >= 10) newData.shift();
          newData.push({
            time: new Date().toLocaleTimeString(),
            velocity: satelliteData.position.speed_kmps,
            altitude: satelliteData.position.altitude
          });
          return newData;
        });

        if (satelliteData.visibility.is_visible) {
            addLog('OK', `Visible - Elevación: ${satelliteData.visibility.elevation.toFixed(1)}°`);
        }
      } else {
        setTimeout(() => {
          if (!satellite) setError(`Satélite ${id} no encontrado en telemetría`);
        }, 3000);
      }
    });

    return () => socket.disconnect();
  }, [id]);

  const addLog = (status, message) => {
    setLogs(prev => [{
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      status, message
    }, ...prev.slice(0, 9)]);
  };

  if (loading || !satellite || !telemetry) {
    return (
        <div style={{
            minHeight: '100vh',
            background: '#0a0a0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#8B9DC3'
        }}>
            {error ? error : "Cargando satélite..."}
        </div>
    );
  }

  const getStatusColor = () => satellite.visibility.is_visible ? '#6BB168' : '#E07B7B';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
      color: '#E8EDF4',
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(10, 10, 10, 0.95)',
        borderBottom: '1px solid rgba(100, 116, 139, 0.15)',
        padding: '18px 40px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(20px)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
      }}>
        <button
            onClick={() => navigate('/')}
            style={{
              background: 'rgba(139, 157, 195, 0.08)',
              border: '1px solid rgba(139, 157, 195, 0.25)',
              color: '#8B9DC3',
              padding: '10px 12px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={18} />
          </button>
        <div>
          <div style={{ 
              fontSize: '11px', 
              color: staticInfo.color, 
              fontWeight: 700, 
              textTransform: 'uppercase', 
              letterSpacing: '1px',
              marginBottom: '4px' 
          }}>
            {staticInfo.category}
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, margin: 0 }}>
            {satellite.name}
          </h1>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{
                padding: '6px 12px',
                background: `${getStatusColor()}20`,
                border: `1px solid ${getStatusColor()}40`,
                borderRadius: '6px',
                color: getStatusColor(),
                fontSize: '12px',
                fontWeight: 600
            }}>
                {satellite.visibility.is_visible ? 'VISIBLE' : 'NO VISIBLE'}
            </div>
            <div style={{
              width: '10px', height: '10px', borderRadius: '50%',
              background: connected ? '#6BB168' : '#E07B7B',
              boxShadow: `0 0 10px ${connected ? '#6BB168' : '#E07B7B'}`
            }} />
        </div>
      </header>

      {/* Main Content */}
      <div style={{ padding: '40px', maxWidth: '1600px', margin: '0 auto' }}>

        {/* Top Section: Image & Description */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: '24px',
          marginBottom: '24px'
        }}>
          {/* Image Card */}
          <div style={{
            background: 'rgba(20, 20, 20, 0.7)',
            border: '1px solid rgba(100, 116, 139, 0.2)',
            borderRadius: '16px',
            overflow: 'hidden',
            position: 'relative',
            minHeight: '400px'
          }}>
            <img 
                src={staticInfo.image} 
                alt={satellite.name}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'brightness(0.9)'
                }} 
            />
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                padding: '40px 28px 28px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <Info size={16} color={staticInfo.color} />
                    <span style={{ color: staticInfo.color, fontWeight: 600, fontSize: '13px' }}>
                        FUNCIÓN PRINCIPAL
                    </span>
                </div>
                <p style={{ margin: 0, fontSize: '16px', lineHeight: '1.5', color: '#E8EDF4' }}>
                    {staticInfo.description}
                </p>
            </div>
          </div>

          {/* Orbital Info */}
          <div style={{
            background: 'rgba(20, 20, 20, 0.7)',
            border: '1px solid rgba(100, 116, 139, 0.2)',
            borderRadius: '16px',
            padding: '28px'
          }}>
            <h3 style={{ fontSize: '16px', color: '#E8EDF4', margin: '0 0 24px 0' }}>
              Orbital Parameters
            </h3>
            <div style={{ display: 'grid', gap: '16px' }}>
              <InfoRow label="NORAD ID" value={satellite.norad_id} />
              <InfoRow label="Inclinación" value={`${satellite.orbital.inclination}°`} />
              <InfoRow label="Excentricidad" value={satellite.orbital.eccentricity} />
              <InfoRow label="Período" value={`${satellite.orbital.period} min`} />
              <InfoRow label="Apogeo" value={`${satellite.orbital.apogee} km`} />
              <InfoRow label="Perigeo" value={`${satellite.orbital.perigee} km`} />
            </div>

            <div style={{ marginTop: '24px', padding: '20px', background: 'rgba(139, 157, 195, 0.05)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#8B9DC3' }}>
                    <SatIcon size={16} />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>TIPO DE ÓRBITA</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 600, color: '#E8EDF4' }}>
                    {satellite.orbital.period > 1400 ? 'GEO' : satellite.orbital.period > 200 ? 'MEO' : 'LEO'}
                </div>
                <div style={{ fontSize: '13px', color: '#647589', marginTop: '4px' }}>
                    {satellite.orbital.period > 1400 
                        ? 'Órbita Geoestacionaria' 
                        : satellite.orbital.period > 200 
                            ? 'Órbita Terrestre Media' 
                            : 'Órbita Terrestre Baja'}
                </div>
            </div>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '24px'
        }}>
          <TelemetryCard icon={<MapPin size={18} />} label="Latitud" value={`${telemetry.position.latitude.toFixed(4)}°`} color="#9B8EC2" />
          <TelemetryCard icon={<MapPin size={18} />} label="Longitud" value={`${telemetry.position.longitude.toFixed(4)}°`} color="#9B8EC2" />
          <TelemetryCard icon={<Activity size={18} />} label="Altitud" value={`${telemetry.position.altitude.toFixed(2)} km`} color="#8BADD5" />
          <TelemetryCard icon={<Gauge size={18} />} label="Velocidad" value={`${telemetry.position.speed_kmps.toFixed(2)} km/s`} color="#7B9EC9" />
        </div>

        {/* Visibility */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '24px'
        }}>
          <TelemetryCard icon={<Compass size={18} />} label="Azimut" value={`${telemetry.visibility.azimuth.toFixed(1)}°`} color="#7BC878" />
          <TelemetryCard icon={<Eye size={18} />} label="Elevación" value={`${telemetry.visibility.elevation.toFixed(1)}°`} color="#6BB168" />
          <TelemetryCard icon={<Radio size={18} />} label="Distancia" value={`${telemetry.visibility.distance.toFixed(0)} km`} color="#8BADD5" />
          <TelemetryCard icon={<Sun size={18} />} label="Luz Solar" value={telemetry.illumination.sunlit ? "Iluminado" : "Sombra"} color={telemetry.illumination.sunlit ? "#E8B563" : "#647589"} />
        </div>

        {/* Charts and Map */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginBottom: '24px'
        }}>
            <div style={{ background: 'rgba(20, 20, 20, 0.7)', borderRadius: '16px', padding: '28px', border: '1px solid rgba(100, 116, 139, 0.2)' }}>
                <h3 style={{ fontSize: '16px', color: '#E8EDF4', marginBottom: '24px' }}>Historial de Velocidad</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.15)" vertical={false} />
                        <XAxis dataKey="time" stroke="#647589" tick={{fontSize: 11}} tickLine={false} axisLine={false} />
                        <YAxis stroke="#647589" tick={{fontSize: 11}} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #333' }} />
                        <Line type="monotone" dataKey="velocity" stroke="#7B9EC9" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div style={{ background: 'rgba(20, 20, 20, 0.7)', borderRadius: '16px', padding: '28px', border: '1px solid rgba(100, 116, 139, 0.2)' }}>
                <h3 style={{ fontSize: '16px', color: '#E8EDF4', marginBottom: '24px' }}>Posición Global</h3>
                <div style={{ height: '300px', borderRadius: '12px', overflow: 'hidden' }}>
                    <MapContainer key={mapKey} center={[telemetry.position.latitude, telemetry.position.longitude]} zoom={2} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                        <Marker position={[telemetry.position.latitude, telemetry.position.longitude]} />
                        <Circle center={[telemetry.position.latitude, telemetry.position.longitude]} radius={2000000} pathOptions={{ color: staticInfo.color, fillColor: staticInfo.color, fillOpacity: 0.2 }} />
                    </MapContainer>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const InfoRow = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(100, 116, 139, 0.15)' }}>
    <span style={{ color: '#8B9DC3', fontSize: '13px' }}>{label}</span>
    <span style={{ color: '#E8EDF4', fontSize: '13px', fontWeight: 600 }}>{value}</span>
  </div>
);

const TelemetryCard = ({ icon, label, value, color }) => (
  <div style={{
    background: 'rgba(20, 20, 20, 0.7)',
    border: '1px solid rgba(100, 116, 139, 0.2)',
    borderRadius: '12px',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color }}>
      {icon}
      <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{label}</span>
    </div>
    <div style={{ fontSize: '20px', fontWeight: 600, color: '#E8EDF4' }}>{value}</div>
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '2px', background: `linear-gradient(90deg, ${color}, transparent)` }} />
  </div>
);

export default SatelliteDetail;
