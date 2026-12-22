import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  LayoutDashboard, Package, Building2, Users, FolderOpen,
  Archive, BarChart2, Settings, Search, Bell, TrendingUp, LogOut
} from 'lucide-react';
import './dashboard.css';
import Categorias from './categorias';
import Productos from './productos';
import Inventario from './inventario';
import Clientes from './clientes';
import Reportes from './reportes';
import EditarEmpresa from './editarEmpresa';
import Editing from '../EditingProfile/Editing';

const chartData = [
  { name: 'Ene', value: 2000000 },
  { name: 'Feb', value: 4500000 },
  { name: 'Mar', value: 3800000 },
  { name: 'Abr', value: 6500000 },
  { name: 'May', value: 7200000 },
  { name: 'Jun', value: 9500000 },
  { name: 'Jul', value: 12400000 },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  // Usuario dinámico desde localStorage
  const [user, setUser] = useState<{ id?: number; name?: string; email?: string; role?: string; department?: string } | null>(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    // Si no hay token en la sesión, redirigir al login por seguridad
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/InicioSesion/');
    }
  }, [navigate]);

  const getInitials = (name?: string) => {
    if (!name) return 'AD';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/InicioSesion/');
  };

  const getFormattedRole = (roleStr?: string, deptStr?: string) => {
    if (roleStr === 'president') return 'Presidenta de Serenzia';
    if (roleStr === 'engineer') return 'Ingeniero de Sistemas';
    if (roleStr === 'admin') return 'Administrador General';
    if (deptStr === 'ceo') return 'CEO & Dirección';
    if (deptStr === 'it') return 'Tecnología (TI)';
    return roleStr || deptStr || 'Administrador/a';
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div
          className={`user-profile-card ${activeTab === 'perfil' ? 'active' : ''}`}
          onClick={() => setActiveTab('perfil')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('perfil');
            }
          }}
          role="button"
          tabIndex={0}
          title="Ver y editar mi perfil"
        >
          <div className="user-avatar-initials" title={user?.name || 'Administrador'}>
            {getInitials(user?.name)}
          </div>
          <div className="user-info">
            <span className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'Administrador'}
            </span>
            <span className="user-role" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {getFormattedRole(user?.role, user?.department)}
            </span>
          </div>
          <button
            type="button"
            className="user-settings-btn"
            title="Ir a mi perfil"
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab('perfil');
            }}
          >
            <Settings size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <a href="#" className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'productos' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('productos'); }}>
            <Package size={20} />
            <span>Productos</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'editar-empresa' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('editar-empresa'); }}>
            <Building2 size={20} />
            <span>Editar Empresa</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'clientes' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('clientes'); }}>
            <Users size={20} />
            <span>Clientes</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'categorias' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('categorias'); }}>
            <FolderOpen size={20} />
            <span>Categorías</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'inventario' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('inventario'); }}>
            <Archive size={20} />
            <span>Inventario</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'reportes' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('reportes'); }}>
            <BarChart2 size={20} />
            <span>Reportes</span>
          </a>
          <a href="#" className="nav-item" style={{ marginTop: '20px' }} onClick={(e) => { e.preventDefault(); }}>
            <Settings size={20} />
            <span>Configuración</span>
          </a>
          
          <div className="sidebar-divider"></div>
          
          <a href="#" className="nav-item nav-item-logout" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
            <LogOut size={20} />
            <span>Cerrar sesión</span>
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Header */}
        {activeTab !== 'perfil' && (
          <header className="main-header">
            {activeTab === 'dashboard' ? (
              <div className="header-title">
                <h1>Dashboard</h1>
                <p>Bienvenido/a, <strong>{user?.name || 'Administrador'}</strong></p>
              </div>
            ) : (
              <div className="header-title" style={{ display: 'none' }}></div>
            )}
            
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input type="text" placeholder="Buscar transacción, pedido..." />
            </div>
            
            <div className="header-actions">
              <span className="date-display">Miercoles, 15 Octubre</span>
              <button className="notification-btn">
                <Bell size={20} />
                <span className="notification-dot"></span>
              </button>
            </div>
          </header>
        )}

        <div className="dashboard-content-scroll">
          {activeTab === 'dashboard' ? (
            <>
              {/* KPIs */}
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-title">Ventas del Mes <span className="trend positive">+12.5%</span></div>
                  <div className="kpi-value">$12,450,000 COP <TrendingUp size={16} className="trend-icon" /></div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-title">Pedidos Activos <span className="trend positive">+8.3%</span></div>
                  <div className="kpi-value">284</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-title">Clientes Nuevos <span className="trend positive">+23.1%</span></div>
                  <div className="kpi-value">156</div>
                </div>
                <div className="kpi-card warning-card">
                  <div className="kpi-title">Productos en Stock <span className="trend-badge">32 bajo stock</span></div>
                  <div className="kpi-value">1,842</div>
                </div>
              </div>

              {/* Middle Section */}
              <div className="middle-grid">
                {/* Chart */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">
                      <h2>Ventas Recientes</h2>
                      <p>Evolución de facturación mensual (Ene - Jul)</p>
                    </div>
                    <div className="chart-value">$12.4M Max</div>
                  </div>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#64748b', fontSize: 12 }} 
                          dy={10}
                        />
                        <YAxis hide domain={['dataMin - 1000000', 'dataMax + 1000000']} />
                        <Tooltip 
                          formatter={(value: number) => ['$' + value.toLocaleString() + ' COP', 'Ventas']}
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 0, fill: '#3b82f6' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="card">
                  <div className="card-header" style={{ marginBottom: '16px' }}>
                    <div className="card-title">
                      <h2>Pedidos Recientes</h2>
                      <p>Últimas transacciones registradas</p>
                    </div>
                  </div>
                  <div className="orders-list">
                    <div className="order-item">
                      <div className="order-info">
                        <h4>#PED-2084</h4>
                        <p>Alejandro Gómez</p>
                      </div>
                      <div className="order-meta">
                        <span className="status-badge completed">Completado</span>
                        <span className="order-amount">$124,500 COP</span>
                      </div>
                    </div>
                    <div className="order-item">
                      <div className="order-info">
                        <h4>#PED-2083</h4>
                        <p>Sofía Rodríguez</p>
                      </div>
                      <div className="order-meta">
                        <span className="status-badge processing">En proceso</span>
                        <span className="order-amount">$89,900 COP</span>
                      </div>
                    </div>
                    <div className="order-item">
                      <div className="order-info">
                        <h4>#PED-2082</h4>
                        <p>Mateo Pérez</p>
                      </div>
                      <div className="order-meta">
                        <span className="status-badge pending">Pendiente</span>
                        <span className="order-amount">$210,000 COP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Table */}
              <div className="card">
                <div className="card-header" style={{ marginBottom: '16px' }}>
                  <div className="card-title">
                    <h2>Productos Más Vendidos</h2>
                    <p>Análisis de rendimiento por artículo</p>
                  </div>
                </div>
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Ventas</th>
                      <th>Ingresos Totales</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="product-name">Vestido Gala Seda Laré</td>
                      <td>Vestidos</td>
                      <td>342</td>
                      <td className="product-revenue">$42,750,000 COP</td>
                    </tr>
                    <tr>
                      <td className="product-name">Conjunto Lino Terracota</td>
                      <td>Conjuntos</td>
                      <td>289</td>
                      <td className="product-revenue">$23,120,000 COP</td>
                    </tr>
                    <tr>
                      <td className="product-name">Blusa Satinada Esmeralda</td>
                      <td>Blusas</td>
                      <td>211</td>
                      <td className="product-revenue">$14,770,000 COP</td>
                    </tr>
                    <tr>
                      <td className="product-name">Chaqueta Cuero Italiana</td>
                      <td>Chaquetas</td>
                      <td>184</td>
                      <td className="product-revenue">$36,800,000 COP</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : activeTab === 'editar-empresa' ? (
            <EditarEmpresa />
          ) : activeTab === 'categorias' ? (
            <Categorias />
          ) : activeTab === 'productos' ? (
            <Productos />
          ) : activeTab === 'inventario' ? (
            <Inventario />
          ) : activeTab === 'clientes' ? (
            <Clientes />
          ) : activeTab === 'reportes' ? (
            <Reportes />
          ) : activeTab === 'perfil' ? (
            <Editing onUserUpdated={(updated) => setUser((prev) => ({ ...prev, ...updated }))} />
          ) : null}
        </div>
      </main>
    </div>
  );
}
