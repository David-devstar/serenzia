import React, { useState } from 'react';
import { 
  DollarSign, UserCheck, TrendingUp, Zap, Globe, Award
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, Legend,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import './reportes.css';

const areaData = [
  { name: 'Ene', Ingresos: 50000 },
  { name: 'Feb', Ingresos: 55000 },
  { name: 'Mar', Ingresos: 65000 },
  { name: 'Abr', Ingresos: 70000 },
  { name: 'May', Ingresos: 72000 },
  { name: 'Jun', Ingresos: 85000 },
  { name: 'Jul', Ingresos: 105000 },
  { name: 'Ago', Ingresos: 115000 },
  { name: 'Sep', Ingresos: 120000 },
  { name: 'Oct', Ingresos: 135000 },
  { name: 'Nov', Ingresos: 150000 },
  { name: 'Dic', Ingresos: 175000 },
];

const pieData = [
  { name: 'Activos', value: 58, color: '#6366f1' },
  { name: 'Prospectos', value: 25, color: '#f59e0b' },
  { name: 'Inactivos', value: 17, color: '#10b981' },
];

const barData = [
  { name: 'Q1', Ingresos: 300000, Gastos: 200000, Utilidad: 100000 },
  { name: 'Q2', Ingresos: 380000, Gastos: 240000, Utilidad: 140000 },
  { name: 'Q3', Ingresos: 450000, Gastos: 280000, Utilidad: 170000 },
  { name: 'Q4', Ingresos: 600000, Gastos: 320000, Utilidad: 280000 },
];

const radarData = [
  { subject: 'Retención', A: 85, fullMark: 100 },
  { subject: 'Satisfacción', A: 90, fullMark: 100 },
  { subject: 'Crecimiento', A: 70, fullMark: 100 },
  { subject: 'Referidos', A: 65, fullMark: 100 },
  { subject: 'Ticket medio', A: 80, fullMark: 100 },
];

const paisesData = [
  { pais: 'Paraguay', facturacion: 'USD 304,000', porcentaje: 27, color: '#6366f1' },
  { pais: 'Perú', facturacion: 'USD 211,000', porcentaje: 19, color: '#8b5cf6' },
  { pais: 'Ecuador', facturacion: 'USD 165,400', porcentaje: 15, color: '#0ea5e9' },
  { pais: 'México', facturacion: 'USD 128,000', porcentaje: 11, color: '#10b981' },
  { pais: 'Colombia', facturacion: 'USD 94,500', porcentaje: 8, color: '#f59e0b' },
  { pais: 'Venezuela', facturacion: 'USD 88,700', porcentaje: 8, color: '#ef4444' },
  { pais: 'Costa Rica', facturacion: 'USD 77,300', porcentaje: 7, color: '#6366f1' },
  { pais: 'Chile', facturacion: 'USD 37,200', porcentaje: 3, color: '#8b5cf6' },
  { pais: 'Bolivia', facturacion: 'USD 19,800', porcentaje: 2, color: '#0ea5e9' }
];

const topClientesData = [
  { rank: 1, initials: 'FS', name: 'Felipe Santos', empresa: 'CodeBridge', amount: 'USD 304,000', status: 'Activo', color: '#0ea5e9' },
  { rank: 2, initials: 'AP', name: 'Andrés Peña', empresa: 'SolveCore', amount: 'USD 211,000', status: 'Activo', color: '#ef4444' },
  { rank: 3, initials: 'MH', name: 'Mateo Herrera', empresa: 'StackLabs', amount: 'USD 165,400', status: 'Activo', color: '#ec4899' },
  { rank: 4, initials: 'SR', name: 'Sofía Ramírez', empresa: 'NexaTech MX', amount: 'USD 128,000', status: 'Activo', color: '#8b5cf6' },
  { rank: 5, initials: 'CM', name: 'Carlos Mendoza', empresa: 'Vertex Group', amount: 'USD 94,500', status: 'Activo', color: '#0ea5e9' }
];

const adquisicionData = [
  { name: 'Ene', value: 1 },
  { name: 'Feb', value: 2 },
  { name: 'Mar', value: 1 },
  { name: 'Abr', value: 2 },
  { name: 'May', value: 3 },
  { name: 'Jun', value: 2 },
  { name: 'Jul', value: 1 },
  { name: 'Ago', value: 2 },
  { name: 'Sep', value: 3 },
  { name: 'Oct', value: 2 },
  { name: 'Nov', value: 1 },
  { name: 'Dic', value: 2 },
];

export default function Reportes() {
  const [timeFilter, setTimeFilter] = useState('12 meses');

  return (
    <div className="reportes-container">
      {/* Header */}
      <div className="rep-header">
        <div>
          <h2 className="rep-title">Reportes y Analítica</h2>
          <p className="rep-subtitle">Resumen de desempeño - Año fiscal 2023-2024</p>
        </div>
        <div className="rep-time-filters">
          <button 
            className={`rep-time-btn ${timeFilter === '6 meses' ? 'active' : ''}`}
            onClick={() => setTimeFilter('6 meses')}
          >
            6 meses
          </button>
          <button 
            className={`rep-time-btn ${timeFilter === '12 meses' ? 'active' : ''}`}
            onClick={() => setTimeFilter('12 meses')}
          >
            12 meses
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="rep-kpi-grid">
        <div className="rep-kpi-card">
          <div className="rep-kpi-top">
            <div className="rep-icon-wrapper purple-light">
              <DollarSign size={20} className="purple-text" />
            </div>
            <span className="rep-trend positive">↗ +18.4%</span>
          </div>
          <div className="rep-kpi-bottom">
            <span className="rep-kpi-value">USD 1,125,900</span>
            <span className="rep-kpi-label">Ingresos totales</span>
            <span className="rep-kpi-sub">vs. año anterior</span>
          </div>
        </div>
        
        <div className="rep-kpi-card">
          <div className="rep-kpi-top">
            <div className="rep-icon-wrapper green-light">
              <UserCheck size={20} className="green-text" />
            </div>
            <span className="rep-trend positive">↗ +3 nuevos</span>
          </div>
          <div className="rep-kpi-bottom">
            <span className="rep-kpi-value">7</span>
            <span className="rep-kpi-label">Clientes activos</span>
            <span className="rep-kpi-sub">este trimestre</span>
          </div>
        </div>

        <div className="rep-kpi-card">
          <div className="rep-kpi-top">
            <div className="rep-icon-wrapper purple-light">
              <TrendingUp size={20} className="purple-text" />
            </div>
            <span className="rep-trend negative">↘ -2.1%</span>
          </div>
          <div className="rep-kpi-bottom">
            <span className="rep-kpi-value">USD 125,100</span>
            <span className="rep-kpi-label">Ticket promedio</span>
            <span className="rep-kpi-sub">vs. mes anterior</span>
          </div>
        </div>

        <div className="rep-kpi-card">
          <div className="rep-kpi-top">
            <div className="rep-icon-wrapper orange-light">
              <Zap size={20} className="orange-text" />
            </div>
            <span className="rep-trend positive">↗ +1.2pp</span>
          </div>
          <div className="rep-kpi-bottom">
            <span className="rep-kpi-value">87.5%</span>
            <span className="rep-kpi-label">Tasa de retención</span>
            <span className="rep-kpi-sub">últimos 90 días</span>
          </div>
        </div>
      </div>

      {/* Middle Charts Row */}
      <div className="rep-charts-row grid-2-1">
        {/* Area Chart */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">INGRESOS MENSUALES</span>
              <h3 className="rep-card-title">USD 1,125,900</h3>
              <span className="rep-trend-inline positive">↗ +18.4% vs año anterior</span>
            </div>
            <div className="rep-legend">
              <span className="rep-legend-item"><span className="dot purple"></span> Ingresos</span>
              <span className="rep-legend-item"><span className="dot blue-light"></span> Meta</span>
            </div>
          </div>
          <div style={{ height: 260, marginTop: '20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(value) => `$${value}`} />
                <Area type="monotone" dataKey="Ingresos" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorIngresos)" activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">DISTRIBUCIÓN DE CLIENTES</span>
              <h3 className="rep-card-title">12 clientes</h3>
            </div>
          </div>
          <div style={{ height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="rep-custom-legend-pie">
            {pieData.map((item, index) => (
              <div key={index} className="rep-legend-row">
                <div className="rep-legend-label">
                  <span className="dot" style={{ backgroundColor: item.color }}></span>
                  {item.name}
                </div>
                <div className="rep-legend-values">
                  <div className="rep-progress-bar">
                    <div className="rep-progress-fill" style={{ width: `${item.value}%`, backgroundColor: item.color }}></div>
                  </div>
                  <span className="rep-pct">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Charts Row */}
      <div className="rep-charts-row grid-2-1">
        {/* Bar Chart */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">RESULTADOS TRIMESTRALES</span>
              <h3 className="rep-card-title" style={{ fontSize: '1.1rem', marginTop: '4px' }}>Ingresos · Gastos · Utilidad</h3>
            </div>
            <div className="rep-legend">
              <span className="rep-legend-item"><span className="dot purple"></span> Ingresos</span>
              <span className="rep-legend-item"><span className="dot pink"></span> Gastos</span>
              <span className="rep-legend-item"><span className="dot green"></span> Utilidad</span>
            </div>
          </div>
          <div style={{ height: 260, marginTop: '20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={6} barSize={12}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(value) => `$${value}`} cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="Ingresos" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Gastos" fill="#ec4899" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Utilidad" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">ÍNDICE DE DESEMPEÑO</span>
              <h3 className="rep-card-title" style={{ fontSize: '1.1rem', marginTop: '4px', color: '#6366f1' }}>Score global: 74.8 / 100</h3>
            </div>
          </div>
          <div style={{ height: 240, marginTop: '10px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Third Row (Countries and Top Clients) */}
      <div className="rep-charts-row grid-2-1">
        {/* Countries */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">FACTURACIÓN POR PAÍS</span>
              <h3 className="rep-card-title" style={{ fontSize: '1.1rem', marginTop: '4px' }}>Distribución geográfica de ingresos</h3>
            </div>
          </div>
          <div className="rep-paises-list">
            {paisesData.map((item, index) => (
              <div key={index} className="rep-pais-row">
                <div className="rep-pais-name">
                  <Globe size={14} className="rep-pais-icon" />
                  {item.pais}
                </div>
                <div className="rep-pais-bar-container">
                  <div className="rep-pais-bar-fill" style={{ width: `${item.porcentaje}%`, backgroundColor: item.color }}></div>
                </div>
                <div className="rep-pais-amount">{item.facturacion}</div>
                <div className="rep-pais-pct">{item.porcentaje}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Clientes */}
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">TOP CLIENTES</span>
              <h3 className="rep-card-title" style={{ fontSize: '1.1rem', marginTop: '4px' }}>Por volumen de facturación</h3>
            </div>
            <Award size={20} className="orange-text" />
          </div>
          <div className="rep-top-clients-list">
            {topClientesData.map((client, index) => (
              <div key={index} className="rep-top-client-row">
                <div className="rep-rank orange-text">#{client.rank}</div>
                <div className="cli-avatar" style={{ backgroundColor: client.color, width: 32, height: 32, fontSize: '0.8rem' }}>
                  {client.initials}
                </div>
                <div className="rep-top-client-info">
                  <span className="rep-top-client-name">{client.name}</span>
                  <span className="rep-top-client-empresa">{client.empresa}</span>
                </div>
                <div className="rep-top-client-stats">
                  <span className="rep-top-client-amount">{client.amount}</span>
                  <span className="cli-status-badge status-activo" style={{ transform: 'scale(0.85)', transformOrigin: 'right center' }}>
                    <span className="status-dot"></span>
                    {client.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fourth Row (New Clients Monthly) */}
      <div className="rep-charts-row">
        <div className="rep-card">
          <div className="rep-card-header">
            <div>
              <span className="rep-card-subtitle">NUEVOS CLIENTES POR MES</span>
              <h3 className="rep-card-title" style={{ fontSize: '1.1rem', marginTop: '4px' }}>Adquisición mensual · Año completo</h3>
            </div>
          </div>
          <div style={{ height: 260, marginTop: '20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adquisicionData} margin={{ top: 10, right: 10, left: -30, bottom: 0 }} barSize={16}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dx={-10} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
