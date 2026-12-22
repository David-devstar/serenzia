import React, { useState, useEffect } from 'react';
import { 
  Package, ArrowDownCircle, ShoppingCart, AlertTriangle, Plus 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import './inventario.css';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

interface FlowPoint {
  name: string;
  Entradas: number;
  Ventas: number;
  Dañados: number;
}

export default function Inventario() {
  const [stats, setStats] = useState({
    totalStock: 0,
    valorTotal: 0,
    bajoMinimo: 0,
    agotados: 0,
    totalBajas: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [listaInventario, setListaInventario] = useState<any[]>([]);
  const [loadingLista, setLoadingLista] = useState(true);
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<Record<number, string>>({});
  const [filter, setFilter] = useState('Todos');
  const [flowData, setFlowData] = useState<FlowPoint[]>([]);
  const [entradasMes, setEntradasMes] = useState(0);
  const [ventasMes, setVentasMes] = useState(0);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const resLista = await fetch('http://localhost:5001/api/inventario/lista', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resLista.ok) {
        const dataLista = await resLista.json();
        setListaInventario(Array.isArray(dataLista) ? dataLista : []);
      }
    } catch(e) {
      console.error('Error fetching list:', e);
    } finally {
      setLoadingLista(false);
    }

    try {
      const res = await fetch('http://localhost:5001/api/inventario/estadisticas', {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.kpis) {
          setStats(data.kpis);
        }
      }
    } catch (e) {
      console.error('Error fetching stats:', e);
    } finally {
      setLoading(false);
    }

    // Fetch real monthly flow from backend
    try {
      const resFlujo = await fetch('http://localhost:5001/api/inventario/flujo-mensual', {
        headers: getAuthHeaders()
      });
      if (resFlujo.ok) {
        const dataFlujo = await resFlujo.json();
        if (dataFlujo && Array.isArray(dataFlujo.flujo)) {
          setFlowData(dataFlujo.flujo);
          const last = dataFlujo.flujo[dataFlujo.flujo.length - 1];
          if (last) {
            setEntradasMes(last.Entradas || 0);
            setVentasMes(last.Ventas || 0);
          }
        }
      }
    } catch (e) {
      console.error('Error fetching flujo mensual:', e);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const ventasReales = ventasMes;
  const danyosReales = Number(stats?.totalBajas || 0);
  const totalPie = ventasReales + danyosReales;

  const pieData = totalPie > 0
    ? [
        {
          name: 'Vendidos',
          value: ventasReales,
          percentage: Math.round((ventasReales / totalPie) * 100) + '%',
          color: '#3b82f6'
        },
        {
          name: 'Dañados',
          value: danyosReales,
          percentage: Math.round((danyosReales / totalPie) * 100) + '%',
          color: '#ef4444'
        },
      ]
    : [{ name: 'Sin datos', value: 1, percentage: '0%', color: '#e2e8f0' }];

  const categoryStock = [
    { name: 'Catálogo Activo', value: stats?.totalStock || 0, color: '#8b5cf6', percentage: 100 },
  ];

  const listaFiltrada = (Array.isArray(listaInventario) ? listaInventario : []).filter(item => {
    if (filter === 'Todos') return true;
    if (filter === 'Activo') return item.Stock > 0;
    if (filter === 'Inactivo') return item.Stock <= 0;
    return true;
  });

  const mesActual = new Date().toLocaleString('es-ES', { month: 'short' }).toUpperCase();
  const hayDatosFlujo = flowData.some(d => d.Entradas > 0 || d.Ventas > 0 || d.Dañados > 0);

  return (
    <div className="inventario-container">
      <div className="inv-header">
        <div className="inv-header-title">
          <div className="inv-icon-box blue-bg">
            <Package size={24} className="blue-text" />
          </div>
          <div>
            <h2>Inventario</h2>
            <p>Entradas, salidas y control de stock</p>
          </div>
        </div>
        <button className="btn-primary">
          <Plus size={18} />
          Registrar movimiento
        </button>
      </div>

      <div className="inv-kpi-grid">
        <div className="inv-kpi-card">
          <div className="inv-kpi-icon purple-bg">
            <Package size={20} className="purple-text" />
          </div>
          <div className="inv-kpi-info">
            <span className="inv-kpi-value">{loading ? '...' : (stats?.totalStock || 0)}</span>
            <span className="inv-kpi-title">STOCK TOTAL</span>
            <span className="inv-kpi-sub">{stats?.bajoMinimo || 0} bajo mínimo · {stats?.agotados || 0} agotados</span>
          </div>
        </div>
        
        <div className="inv-kpi-card">
          <div className="inv-kpi-header">
            <div className="inv-kpi-icon green-bg">
              <ArrowDownCircle size={20} className="green-text" />
            </div>
          </div>
          <div className="inv-kpi-info">
            <span className="inv-kpi-value">{loading ? '...' : entradasMes}</span>
            <span className="inv-kpi-title">ENTRADAS ({mesActual})</span>
            <span className="inv-kpi-sub">Unidades ingresadas este mes</span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-header">
            <div className="inv-kpi-icon blue-bg">
              <ShoppingCart size={20} className="blue-text" />
            </div>
          </div>
          <div className="inv-kpi-info">
            <span className="inv-kpi-value">{loading ? '...' : ventasMes}</span>
            <span className="inv-kpi-title">VENTAS ({mesActual})</span>
            <span className="inv-kpi-sub">Unidades vendidas este mes</span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-header">
            <div className="inv-kpi-icon red-bg">
              <AlertTriangle size={20} className="red-text" />
            </div>
            <span className="inv-kpi-trend negative">~</span>
          </div>
          <div className="inv-kpi-info">
            <span className="inv-kpi-value">{loading ? '...' : (stats?.totalBajas || 0)}</span>
            <span className="inv-kpi-title">MERMAS (Total)</span>
            <span className="inv-kpi-sub">Dañados / Mala calidad</span>
          </div>
        </div>
      </div>

      {(stats?.agotados > 0) && (
        <div className="inv-alert-bar">
          <AlertTriangle size={16} />
          <span><strong>{stats.agotados} productos agotados</strong> Revisa tu catálogo en la sección de Productos.</span>
        </div>
      )}

      <div className="inv-charts-grid">
        <div className="inv-card chart-card line-chart-card">
          <div className="inv-card-header">
            <div>
              <h3>Flujo mensual de inventario</h3>
              <p>Entradas vs salidas — últimos 6 meses</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item"><span className="dot green"></span> Entradas</span>
              <span className="legend-item"><span className="dot blue"></span> Ventas</span>
              <span className="legend-item"><span className="dot red"></span> Dañados</span>
            </div>
          </div>
          <div className="chart-container" style={{ height: 300 }}>
            {!hayDatosFlujo ? (
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                gap: '8px'
              }}>
                <Package size={40} style={{ opacity: 0.3 }} />
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Sin movimientos registrados aún</p>
                <p style={{ margin: 0, fontSize: '0.8rem' }}>Agrega productos para ver el flujo de inventario</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={flowData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    itemStyle={{ fontSize: '13px', fontWeight: 500 }}
                    labelStyle={{ color: '#64748b', marginBottom: '4px', fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="Entradas" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Ventas" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Dañados" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="inv-card-column">
          <div className="inv-card chart-card">
            <div className="inv-card-header">
              <div>
                <h3>Salidas (Mes actual)</h3>
              </div>
            </div>
            <div className="pie-container">
              <div className="pie-chart-wrapper">
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={totalPie > 0 ? 5 : 0}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="pie-legend">
                {totalPie > 0 ? pieData.map((item, index) => (
                  <div key={index} className="pie-legend-item">
                    <div className="pie-legend-color-box" style={{ backgroundColor: item.color }}></div>
                    <div className="pie-legend-text">
                      <span className="pie-legend-name">{item.name}</span>
                      <span className="pie-legend-value">{item.value} unds ({item.percentage})</span>
                    </div>
                  </div>
                )) : (
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', margin: '8px 0' }}>
                    Sin ventas ni mermas registradas
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="inv-card progress-card">
            <div className="inv-card-header">
              <div>
                <h3>Valorización del Inventario</h3>
              </div>
              <span className="inv-total-value">USD {Number(stats?.valorTotal || 0).toLocaleString('en-US')}</span>
            </div>
            <div className="stock-list">
              {categoryStock.map((cat, index) => (
                <div key={index} className="stock-item">
                  <div className="stock-item-header">
                    <span className="stock-item-name">{cat.name}</span>
                    <span className="stock-item-value">{cat.value} unds</span>
                  </div>
                  <div className="stock-progress-bg">
                    <div 
                      className="stock-progress-fill" 
                      style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="inv-main-card" style={{ marginTop: '30px' }}>
        <div className="inv-toolbar">
          <div className="inv-toolbar-left">
            <h3 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>Detalle de Inventario</h3>
          </div>
          <div className="inv-filters">
            <button className={`inv-filter-btn ${filter === 'Todos' ? 'active' : ''}`} onClick={() => setFilter('Todos')}>Todos</button>
            <button className={`inv-filter-btn ${filter === 'Activo' ? 'active' : ''}`} onClick={() => setFilter('Activo')}>Activo</button>
            <button className={`inv-filter-btn ${filter === 'Inactivo' ? 'active' : ''}`} onClick={() => setFilter('Inactivo')}>Inactivo</button>
          </div>
        </div>
        
        <div className="inv-table-container">
          <table className="inv-table">
            <thead>
              <tr>
                <th>Id</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Stock Total</th>
                <th>Estado</th>
                <th>Precio</th>
                <th>Proveedor</th>
                <th>Actualizado</th>
              </tr>
            </thead>
            <tbody>
              {loadingLista ? (
                <tr><td colSpan={8} style={{textAlign: 'center', padding: '20px'}}>Cargando...</td></tr>
              ) : listaFiltrada.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{textAlign: 'center', padding: '40px', color: '#94a3b8'}}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Package size={32} style={{ opacity: 0.3 }} />
                      <span>No hay productos en el inventario.</span>
                      <span style={{ fontSize: '0.85rem' }}>Agrega productos desde la sección de Productos.</span>
                    </div>
                  </td>
                </tr>
              ) : listaFiltrada.map((item) => (
                <tr key={item.Id_Inventario}>
                  <td style={{fontWeight: 600}}>#{item.Id_Inventario}</td>
                  <td style={{fontWeight: 600, color: '#0f172a'}}>{item.Producto}</td>
                  <td><span className="inv-category-tag">{item.Categoria}</span></td>
                  <td style={{fontWeight: 600}}>{item.Stock} unds</td>
                  <td style={{ width: '220px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <select 
                        className="inv-state-select"
                        value={estadoSeleccionado[item.Id_Inventario] || 'Stock Disponible'}
                        onChange={(e) => setEstadoSeleccionado({...estadoSeleccionado, [item.Id_Inventario]: e.target.value})}
                      >
                        <option value="Stock Disponible">Stock Disponible</option>
                        <option value="Vendido">Vendido</option>
                        <option value="Dañado">Dañado</option>
                        <option value="Mala Calidad">Mala Calidad</option>
                      </select>
                      
                      {(() => {
                        const state = estadoSeleccionado[item.Id_Inventario] || 'Stock Disponible';
                        let val = 0;
                        let color = '#3b82f6';
                        const total = Number(item.Stock || 0) + Number(item.Vendido || 0) + Number(item.Danado || 0) + Number(item.MalaCalidad || 0);
                        
                        if (total === 0 || isNaN(total)) return <div className="inv-prog-bar-empty" style={{fontSize:'0.75rem', color:'#94a3b8'}}>Sin unidades</div>;

                        if (state === 'Stock Disponible') { val = Number(item.Stock || 0); color = '#3b82f6'; }
                        if (state === 'Vendido') { val = Number(item.Vendido || 0); color = '#10b981'; }
                        if (state === 'Dañado') { val = Number(item.Danado || 0); color = '#ef4444'; }
                        if (state === 'Mala Calidad') { val = Number(item.MalaCalidad || 0); color = '#f59e0b'; }

                        const pct = Math.max(0, Math.min(100, Math.round((val / total) * 100))) || 0;

                        return (
                          <div className="inv-prog-container">
                            <div className="inv-prog-header">
                              <span style={{fontSize: '0.75rem', color: '#64748b'}}>{val} unds</span>
                              <span style={{fontSize: '0.75rem', fontWeight: 600, color: color}}>{pct}%</span>
                            </div>
                            <div className="inv-prog-bg">
                              <div className="inv-prog-fill" style={{ width: `${pct}%`, backgroundColor: color }}></div>
                            </div>
                          </div>
                        )
                      })()}
                    </div>
                  </td>
                  <td>$ {Number(item.Precio || 0).toLocaleString('es-CO')}</td>
                  <td style={{color: '#64748b'}}>{item.Proveedor}</td>
                  <td style={{color: '#64748b'}}>{new Date(item.Actualizado).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}