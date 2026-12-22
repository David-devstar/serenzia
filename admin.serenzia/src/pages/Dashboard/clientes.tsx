import React, { useState, useEffect } from 'react';
import {
  Users, UserCheck, UserMinus, DollarSign, Search, Plus, Check, X, Trash2, Edit2, Briefcase
} from 'lucide-react';
import './clientes.css';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

interface Cliente {
  Id_Cliente: number;
  Cliente: string;
  Nacionalidad: string;
  Empresa: string;
  contacto: string;
  Estado: string;
  Facturacion: string;
  Alta: string;
}

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [filter, setFilter] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');

  // UI States
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-hide toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Form State for new/edit
  const [formData, setFormData] = useState({
    Cliente: '',
    Nacionalidad: '',
    Empresa: '',
    contacto: '',
    Estado: 'Activo',
    Facturacion: ''
  });

  // Fetch Clientes
  const fetchClientes = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5001/api/clientes', {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Error al obtener los clientes');
      const data = await res.json();
      setClientes(data);
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.Cliente.trim()) {
      setErrorBanner('El nombre del cliente es obligatorio');
      return;
    }
    setErrorBanner(null);

    try {
      const isEdit = editingId !== null;
      const url = isEdit
        ? `http://localhost:5001/api/clientes/${editingId}`
        : `http://localhost:5001/api/clientes`;

      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al guardar cliente');
      const data = await res.json();

      if (isEdit) {
        setClientes(prev => prev.map(c => c.Id_Cliente === editingId ? data.cliente : c));
        setToastMessage(`Cliente "${data.cliente.Cliente}" actualizado exitosamente`);
      } else {
        setClientes(prev => [data.cliente, ...prev]);
        setToastMessage(`Cliente "${data.cliente.Cliente}" guardado exitosamente`);
      }

      handleCancel();
    } catch (err: any) {
      setErrorBanner(err.message);
    }
  };

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null; name: string; extraInfo: string }>({
    isOpen: false,
    id: null,
    name: '',
    extraInfo: ''
  });

  const confirmDelete = (id: number, name: string, extraInfo: string) => {
    setDeleteModal({ isOpen: true, id, name, extraInfo });
  };

  const executeDelete = async () => {
    if (!deleteModal.id) return;
    try {
      const res = await fetch(`http://localhost:5001/api/clientes/${deleteModal.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Error al eliminar cliente');
      setClientes(prev => prev.filter(c => c.Id_Cliente !== deleteModal.id));
      setToastMessage(`Cliente "${deleteModal.name}" eliminado exitosamente`);
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setDeleteModal({ isOpen: false, id: null, name: '', extraInfo: '' });
    }
  };

  const handleEdit = (cliente: Cliente) => {
    setEditingId(cliente.Id_Cliente);
    setIsAdding(false);
    setFormData({
      Cliente: cliente.Cliente,
      Nacionalidad: cliente.Nacionalidad || '',
      Empresa: cliente.Empresa || '',
      contacto: cliente.contacto || '',
      Estado: cliente.Estado || 'Activo',
      Facturacion: cliente.Facturacion || ''
    });
  };

  const handleAddNew = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      Cliente: '',
      Nacionalidad: '',
      Empresa: '',
      contacto: '',
      Estado: 'Activo',
      Facturacion: ''
    });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setErrorBanner(null);
  };

  // Filtrado
  const filteredClientes = clientes.filter(c => {
    const matchesFilter = filter === 'Todos' || c.Estado === filter;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm ||
      c.Cliente.toLowerCase().includes(searchLower) ||
      (c.Empresa && c.Empresa.toLowerCase().includes(searchLower)) ||
      (c.contacto && c.contacto.toLowerCase().includes(searchLower));

    return matchesFilter && matchesSearch;
  });

  // KPIs
  const total = clientes.length;
  const activos = clientes.filter(c => c.Estado === 'Activo').length;
  const inactivos = clientes.filter(c => c.Estado === 'Inactivo').length;
  const totalFacturacion = clientes.reduce((acc, c) => {
    // Si la facturaciÃ³n viene como "USD 1000" u otros formatos, tratar de limpiarla
    const num = parseFloat((c.Facturacion || '0').replace(/[^0-9.-]+/g, ""));
    return acc + (isNaN(num) ? 0 : num);
  }, 0);

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#ef4444', '#0ea5e9', '#3b82f6', '#6366f1', '#06b6d4', '#f97316', '#a855f7'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="clientes-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="cat-toast-notification">
          <Check size={18} className="toast-icon" />
          <span>{toastMessage}</span>
          <button className="toast-close" onClick={() => setToastMessage(null)}>Ã—</button>
        </div>
      )}

      {errorBanner && (
        <div className="cat-error-banner" style={{ background: '#fef2f2', color: '#991b1b', padding: '12px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #f87171' }}>
          {errorBanner}
        </div>
      )}

      {/* Header */}
      <div className="cli-header">
        <div>
          <h2 className="cli-title">Gestión de Clientes</h2>
          <p className="cli-subtitle">{filteredClientes.length} clientes encontrados</p>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="cli-kpi-grid">
        <div className="cli-kpi-card">
          <div className="cli-icon-wrapper purple-light-bg">
            <Users size={20} className="purple-text" />
          </div>
          <div className="cli-kpi-info">
            <span className="cli-kpi-label">Total clientes</span>
            <span className="cli-kpi-value">{total}</span>
          </div>
        </div>

        <div className="cli-kpi-card">
          <div className="cli-icon-wrapper green-light-bg">
            <UserCheck size={20} className="green-text" />
          </div>
          <div className="cli-kpi-info">
            <span className="cli-kpi-label">Clientes activos</span>
            <span className="cli-kpi-value">{activos}</span>
          </div>
        </div>

        <div className="cli-kpi-card">
          <div className="cli-icon-wrapper gray-light-bg">
            <UserMinus size={20} className="gray-text" />
          </div>
          <div className="cli-kpi-info">
            <span className="cli-kpi-label">Inactivos</span>
            <span className="cli-kpi-value">{inactivos}</span>
          </div>
        </div>

        <div className="cli-kpi-card">
          <div className="cli-icon-wrapper purple-light-bg">
            <DollarSign size={20} className="purple-text" />
          </div>
          <div className="cli-kpi-info">
            <span className="cli-kpi-label">Facturación total</span>
            <span className="cli-kpi-value">USD {totalFacturacion.toLocaleString('en-US')}</span>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="cli-main-card">
        {/* Toolbar */}
        <div className="cli-toolbar">
          <div className="cli-toolbar-left">
            <div className="cli-search-box">
              <Search size={18} className="cli-search-icon" />
              <input
                type="text"
                placeholder="Buscar cliente, empresa..."
                className="cli-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button className="cli-add-btn" onClick={handleAddNew} disabled={isAdding}>
              <Plus size={18} />
              <span>Nuevo Cliente</span>
            </button>
          </div>

          <div className="cli-filters">
            <button className={`cli-filter-btn ${filter === 'Todos' ? 'active' : ''}`} onClick={() => setFilter('Todos')}>Todos</button>
            <button className={`cli-filter-btn ${filter === 'Activo' ? 'active' : ''}`} onClick={() => setFilter('Activo')}>Activo</button>
            <button className={`cli-filter-btn ${filter === 'Inactivo' ? 'active' : ''}`} onClick={() => setFilter('Inactivo')}>Inactivo</button>
            <button className={`cli-filter-btn ${filter === 'Prospecto' ? 'active' : ''}`} onClick={() => setFilter('Prospecto')}>Prospecto</button>
          </div>
        </div>

        {/* Table Section */}
        <div className="cli-table-container">
          <table className="cli-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Empresa</th>
                <th>Contacto</th>
                <th>Estado</th>
                <th>Facturación</th>
                <th>Alta</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>

              {/* INLINE ADD/EDIT ROW */}
              {(isAdding || editingId !== null) && (
                <tr className="cli-edit-row" style={{ background: '#f8fafc' }}>
                  <td>
                    <input
                      type="text"
                      name="Cliente"
                      value={formData.Cliente}
                      onChange={handleInputChange}
                      placeholder="Nombre del cliente"
                      className="cat-input"
                      autoFocus
                      style={{ marginBottom: 8, width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    />
                    <input
                      type="text"
                      name="Nacionalidad"
                      value={formData.Nacionalidad}
                      onChange={handleInputChange}
                      placeholder="Nacionalidad"
                      className="cat-input"
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="Empresa"
                      value={formData.Empresa}
                      onChange={handleInputChange}
                      placeholder="Empresa"
                      className="cat-input"
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="contacto"
                      value={formData.contacto}
                      onChange={handleInputChange}
                      placeholder="Email o TelÃ©fono"
                      className="cat-input"
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    />
                  </td>
                  <td>
                    <select
                      name="Estado"
                      value={formData.Estado}
                      onChange={handleInputChange}
                      className="cat-input"
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                      <option value="Prospecto">Prospecto</option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      name="Facturacion"
                      value={formData.Facturacion}
                      onChange={handleInputChange}
                      placeholder="USD 0"
                      className="cat-input"
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    />
                  </td>
                  <td>-</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={handleSave} className="cat-btn-save" style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        Guardar
                      </button>
                      <button onClick={handleCancel} className="cat-btn-cancel" style={{ background: 'white', color: '#64748b', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* LIST OF CLIENTS */}
              {loading && !isAdding && clientes.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>Cargando clientes...</td></tr>
              ) : filteredClientes.length === 0 && !isAdding && editingId === null ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>No hay clientes registrados.</td></tr>
              ) : (
                filteredClientes.map((cliente) => {
                  if (editingId === cliente.Id_Cliente) return null; // hide original row while editing

                  return (
                    <tr key={cliente.Id_Cliente}>
                      <td>
                        <div className="cli-user-cell">
                          <div
                            className="cli-avatar"
                            style={{ backgroundColor: getAvatarColor(cliente.Cliente) }}
                          >
                            {getInitials(cliente.Cliente)}
                          </div>
                          <div className="cli-user-info">
                            <span className="cli-user-name">{cliente.Cliente}</span>
                            <span className="cli-user-country">{cliente.Nacionalidad || '-'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="cli-empresa">{cliente.Empresa || '-'}</td>
                      <td>
                        <div className="cli-contact-info">
                          <span className="cli-email">{cliente.contacto || '-'}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`cli-status-badge status-${(cliente.Estado || 'activo').toLowerCase()}`}>
                          <span className="status-dot"></span>
                          {cliente.Estado || 'Activo'}
                        </span>
                      </td>
                      <td className="cli-facturacion">{cliente.Facturacion || '-'}</td>
                      <td className="cli-alta">{cliente.Alta}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleEdit(cliente)}
                            style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}
                            title="Editar"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => confirmDelete(cliente.Id_Cliente, cliente.Cliente, cliente.Empresa || 'Sin empresa')}
                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          MODAL: CONFIRMAR ELIMINACIÓN
          ========================================================================= */}
      {deleteModal.isOpen && (
        <div className="prod-modal-overlay" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>
          <div className="prod-modal-card delete-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon red-bg">
              <Trash2 size={28} className="red-text" />
            </div>
            <h3 className="delete-modal-title">Eliminar Cliente</h3>
            <p className="delete-modal-text">
              Â¿EstÃ¡s seguro de que deseas eliminar permanentemente el cliente <strong>"{deleteModal.name}"</strong>?
            </p>
            <div className="delete-modal-stock-alert">
              <Briefcase size={16} />
              <span>Empresa: <strong>{deleteModal.extraInfo}</strong></span>
            </div>
            <p className="delete-modal-warning">Esta acción no se puede deshacer.</p>

            <div className="delete-modal-actions">
              <button
                className="modal-btn-cancel"
                onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}
              >
                Cancelar
              </button>
              <button
                className="modal-btn-delete-confirm"
                onClick={executeDelete}
              >
                SÃ­, eliminar cliente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

