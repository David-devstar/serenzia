import { useState, useEffect } from 'react';
import { 
  Tag, CheckCircle2, Package, TrendingUp, Search, MoreVertical, 
  ChevronLeft, ChevronRight, Trash2, Plus, Check, X, AlertCircle, Edit2
} from 'lucide-react';
import './categorias.css';

export interface CategoriaItem {
  Id_Categoria: number;
  Categoria: string;
  Descripcion: string;
  Productos: number;
  Estado: 'Activo' | 'Inactivo';
  Creado: string;
}

const ITEMS_PER_PAGE = 5;

const avatarColors = ['blue', 'purple', 'green', 'orange', 'pink'];
const getAvatarColor = (index: number, name: string) => {
  const charCode = name ? name.charCodeAt(0) : index;
  return avatarColors[charCode % avatarColors.length];
};

const getTodayFormatted = () => {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
};

export default function Categorias() {
  const [categorias, setCategorias] = useState<CategoriaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  // Estado para el renglón interactivo de agregar categoría
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    Categoria: '',
    Descripcion: '',
    Productos: 0,
    Estado: 'Activo' as 'Activo' | 'Inactivo',
    Creado: getTodayFormatted(),
  });

  // Estado para la edición interactiva en el renglón
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({
    Categoria: '',
    Descripcion: '',
    Estado: 'Activo' as 'Activo' | 'Inactivo',
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Helper para enviar el Token JWT del administrador autenticado
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  // Cargar categorías privadas del Administrador desde la Base de Datos (Backend)
  const fetchCategorias = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5001/api/categorias', {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error('Sesión no autorizada o expirada. Inicia sesión de nuevo.');
        }
        throw new Error('No se pudieron obtener las categorías del servidor');
      }
      const data = await res.json();
      setCategorias(data);
    } catch (err: any) {
      console.error('Error fetching categorias:', err);
      setErrorBanner(err.message || 'No se pudo conectar con el servidor de la base de datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  // Resetear página al buscar o cambiar filtro
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.cat-actions')) {
        setActiveDropdown(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Timer para ocultar el toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const toggleDropdown = (id: number) => {
    setActiveDropdown(activeDropdown === id ? null : id);
  };

  // Iniciar la edición de una categoría
  const handleStartEdit = (cat: CategoriaItem) => {
    setActiveDropdown(null);
    setEditingId(cat.Id_Categoria);
    setEditFormData({
      Categoria: cat.Categoria,
      Descripcion: cat.Descripcion,
      Estado: cat.Estado,
    });
    setErrorBanner(null);
  };

  // Cancelar la edición
  const handleCancelEdit = () => {
    setEditingId(null);
    setErrorBanner(null);
  };

  // Guardar cambios de la categoría editada en PostgreSQL
  const handleSaveEdit = async (id: number) => {
    if (!editFormData.Categoria.trim()) {
      setErrorBanner('Por favor, ingresa el nombre de la categoría.');
      return;
    }

    try {
      setIsSavingEdit(true);
      setErrorBanner(null);

      const response = await fetch(`http://localhost:5001/api/categorias/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          Categoria: editFormData.Categoria.trim(),
          Descripcion: editFormData.Descripcion.trim() || 'Sin descripción adicional',
          Estado: editFormData.Estado,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar la categoría');
      }

      // Actualizar la lista en tiempo real
      setCategorias((prev) =>
        prev.map((c) => (c.Id_Categoria === id ? { ...c, ...data.categoria } : c))
      );
      setEditingId(null);
      setToastMessage(`Categoría "${data.categoria.Categoria}" actualizada exitosamente`);
    } catch (err: any) {
      console.error('Error actualizando categoría:', err);
      setErrorBanner(err.message || 'Error de conexión con la base de datos');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Activar el renglón para agregar
  const handleOpenAddRow = () => {
    setIsAdding(true);
    setEditingId(null);
    setErrorBanner(null);
    setFormData({
      Categoria: '',
      Descripcion: '',
      Productos: 0,
      Estado: 'Activo',
      Creado: getTodayFormatted(),
    });
    setCurrentPage(1); // Regresar a la página 1 para ver el nuevo renglón
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
    setErrorBanner(null);
  };

  // Guardar categoría en la base de datos
  const handleSaveCategory = async () => {
    if (!formData.Categoria.trim()) {
      setErrorBanner('Por favor, ingresa el nombre de la categoría.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorBanner(null);

      const response = await fetch('http://localhost:5001/api/categorias', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          Categoria: formData.Categoria.trim(),
          Descripcion: formData.Descripcion.trim() || 'Sin descripción adicional',
          Productos: Number(formData.Productos) || 0,
          Estado: formData.Estado,
          Creado: formData.Creado,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar la categoría');
      }

      // Agregar a la lista local en la primera posición
      setCategorias((prev) => [data.categoria, ...prev]);
      setIsAdding(false);
      setCurrentPage(1);
      setToastMessage(`Categoría "${data.categoria.Categoria}" guardada exitosamente`);
    } catch (err: any) {
      console.error('Error guardando categoría:', err);
      setErrorBanner(err.message || 'Error de conexión con la base de datos');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Eliminar categoría
  const handleDeleteCategory = async (id: number, name: string) => {
    try {
      setActiveDropdown(null);
      const res = await fetch(`http://localhost:5001/api/categorias/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error al eliminar');
      }
      setCategorias((prev) => {
        const updated = prev.filter((c) => c.Id_Categoria !== id);
        // Ajustar página si la actual queda vacía
        const maxPages = Math.ceil(updated.length / ITEMS_PER_PAGE) || 1;
        if (currentPage > maxPages) {
          setCurrentPage(maxPages);
        }
        return updated;
      });
      setToastMessage(`Categoría "${name}" eliminada.`);
    } catch (error: any) {
      console.error(error);
      setErrorBanner(error.message || 'No se pudo eliminar la categoría');
    }
  };

  // Filtros y búsquedas automáticas en tiempo real
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredCategorias = categorias.filter((c) => {
    const matchesFilter = filter === 'Todos' ? true : c.Estado === filter;
    
    if (!normalizedSearch) return matchesFilter;

    const catFormattedId = `cat-${String(c.Id_Categoria).padStart(3, '0')}`;
    const matchesSearch = 
      c.Categoria.toLowerCase().includes(normalizedSearch) ||
      (c.Descripcion && c.Descripcion.toLowerCase().includes(normalizedSearch)) ||
      catFormattedId.includes(normalizedSearch) ||
      String(c.Id_Categoria).includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  // Paginación dinámica (5 categorías por página)
  const totalItems = filteredCategorias.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategorias = filteredCategorias.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Métricas dinámicas calculadas
  const totalCategorias = categorias.length;
  const categoriasActivas = categorias.filter((c) => c.Estado === 'Activo').length;
  const categoriasInactivas = categorias.filter((c) => c.Estado === 'Inactivo').length;
  const totalProductos = categorias.reduce((acc, c) => acc + (Number(c.Productos) || 0), 0);
  
  // Categoría con más productos
  const masProductosCat = categorias.reduce<CategoriaItem | null>((prev, current) => {
    if (!prev) return current;
    return (Number(current.Productos) || 0) > (Number(prev.Productos) || 0) ? current : prev;
  }, null);

  return (
    <div className="categorias-container">
      {/* Toast de confirmación flotante */}
      {toastMessage && (
        <div className="cat-toast-notification">
          <CheckCircle2 size={18} className="toast-icon" />
          <span>{toastMessage}</span>
          <button className="toast-close" onClick={() => setToastMessage(null)}>×</button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="cat-kpi-grid">
        <div className="cat-kpi-card">
          <div className="cat-kpi-icon blue-bg">
            <Tag size={22} className="blue-text" />
          </div>
          <div className="cat-kpi-info">
            <span className="cat-kpi-title">TOTAL CATEGORÍAS</span>
            <span className="cat-kpi-value">{totalCategorias}</span>
            <span className="cat-kpi-sub">Registradas en el sistema</span>
          </div>
        </div>

        <div className="cat-kpi-card">
          <div className="cat-kpi-icon green-bg">
            <CheckCircle2 size={22} className="green-text" />
          </div>
          <div className="cat-kpi-info">
            <span className="cat-kpi-title">CATEGORÍAS ACTIVAS</span>
            <span className="cat-kpi-value">{categoriasActivas}</span>
            <span className="cat-kpi-sub">{categoriasInactivas} inactivas</span>
          </div>
        </div>

        <div className="cat-kpi-card">
          <div className="cat-kpi-icon purple-bg">
            <Package size={22} className="purple-text" />
          </div>
          <div className="cat-kpi-info">
            <span className="cat-kpi-title">TOTAL PRODUCTOS</span>
            <span className="cat-kpi-value">{totalProductos}</span>
            <span className="cat-kpi-sub">Distribuidos por categoría</span>
          </div>
        </div>

        <div className="cat-kpi-card">
          <div className="cat-kpi-icon orange-bg">
            <TrendingUp size={22} className="orange-text" />
          </div>
          <div className="cat-kpi-info">
            <span className="cat-kpi-title">MÁS PRODUCTOS</span>
            <span className="cat-kpi-value" style={{ fontSize: masProductosCat && masProductosCat.Productos > 0 ? '1.2rem' : '1.5rem', textTransform: 'capitalize' }}>
              {masProductosCat && masProductosCat.Productos > 0 ? masProductosCat.Categoria : 'Ninguna'}
            </span>
            <span className="cat-kpi-sub">
              {masProductosCat && masProductosCat.Productos > 0 ? `${masProductosCat.Productos} productos asignados` : '0 productos'}
            </span>
          </div>
        </div>
      </div>

      {/* Banner de error si ocurre */}
      {errorBanner && (
        <div className="cat-error-banner">
          <AlertCircle size={18} />
          <span>{errorBanner}</span>
          <button onClick={() => setErrorBanner(null)}>×</button>
        </div>
      )}

      {/* Main Card (Toolbar, Table, Pagination) */}
      <div className="cat-main-card">
        {/* Toolbar */}
        <div className="cat-toolbar">
          <div className="cat-toolbar-left">
            <div className="cat-search-box">
              <Search size={18} className="cat-search-icon" />
              <input 
                type="text" 
                placeholder="Buscar categoría..." 
                className="cat-search-input"
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>

            <button className="cat-add-btn" onClick={handleOpenAddRow}>
              <Plus size={18} />
              <span>Agregar Categoría</span>
            </button>
          </div>

          <div className="cat-filters">
            <button className={`cat-filter-btn ${filter === 'Todos' ? 'active' : ''}`} onClick={() => handleFilterChange('Todos')}>Todos</button>
            <button className={`cat-filter-btn ${filter === 'Activo' ? 'active' : ''}`} onClick={() => handleFilterChange('Activo')}>Activo</button>
            <button className={`cat-filter-btn ${filter === 'Inactivo' ? 'active' : ''}`} onClick={() => handleFilterChange('Inactivo')}>Inactivo</button>
          </div>
        </div>

        {/* Table */}
        <div className="cat-table-container">
          <table className="cat-table">
            <thead>
              <tr>
                <th>CATEGORÍA</th>
                <th>DESCRIPCIÓN</th>
                <th>PRODUCTOS</th>
                <th>ESTADO</th>
                <th>CREADO</th>
                <th style={{ textAlign: 'right' }}>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {/* RENGLÓN INTERACTIVO PARA AGREGAR NUEVA CATEGORÍA */}
              {isAdding && (
                <tr className="cat-inline-add-row">
                  <td>
                    <div className="cat-name-cell">
                      <div className={`cat-avatar bg-${getAvatarColor(99, formData.Categoria || 'N')} cat-avatar-preview`}>
                        {formData.Categoria.trim() ? formData.Categoria.trim().charAt(0).toUpperCase() : '+'}
                      </div>
                      <div className="cat-name-info" style={{ flex: 1 }}>
                        <input
                          type="text"
                          autoFocus
                          placeholder="Nombre de categoría..."
                          className="cat-input cat-input-name"
                          value={formData.Categoria}
                          onChange={(e) => setFormData({ ...formData, Categoria: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveCategory();
                            if (e.key === 'Escape') handleCancelAdd();
                          }}
                        />
                        <span className="cat-id-draft">CAT-NUEVO</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <input
                      type="text"
                      placeholder="Descripción breve..."
                      className="cat-input cat-input-desc"
                      value={formData.Descripcion}
                      onChange={(e) => setFormData({ ...formData, Descripcion: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveCategory();
                        if (e.key === 'Escape') handleCancelAdd();
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      className="cat-input cat-input-products"
                      value={formData.Productos}
                      onChange={(e) => setFormData({ ...formData, Productos: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveCategory();
                        if (e.key === 'Escape') handleCancelAdd();
                      }}
                    />
                  </td>
                  <td>
                    <select
                      className="cat-select-status"
                      value={formData.Estado}
                      onChange={(e) => setFormData({ ...formData, Estado: e.target.value as 'Activo' | 'Inactivo' })}
                    >
                      <option value="Activo">🟢 Activo</option>
                      <option value="Inactivo">⚪ Inactivo</option>
                    </select>
                  </td>
                  <td>
                    <span className="cat-date-auto">{formData.Creado}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="cat-inline-btn-group">
                      <button
                        className="cat-save-btn"
                        onClick={handleSaveCategory}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <span className="cat-btn-spinner"></span>
                        ) : (
                          <>
                            <Check size={16} />
                            <span>Guardar</span>
                          </>
                        )}
                      </button>
                      <button
                        className="cat-cancel-btn"
                        onClick={handleCancelAdd}
                        disabled={isSubmitting}
                        title="Cancelar"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* LISTA DE CATEGORÍAS PAGINADAS */}
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    Cargando tus categorías...
                  </td>
                </tr>
              ) : filteredCategorias.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    {searchTerm ? 'No se encontraron categorías con ese término.' : 'No tienes categorías registradas. Haz clic en "+ Agregar Categoría" para crear la primera.'}
                  </td>
                </tr>
              ) : (
                paginatedCategorias.map((cat, index) => {
                  const isEditingThisRow = editingId === cat.Id_Categoria;
                  const catFormattedId = `CAT-${String(cat.Id_Categoria).padStart(3, '0')}`;
                  const color = getAvatarColor(index, isEditingThisRow ? editFormData.Categoria : cat.Categoria);
                  const letter = (isEditingThisRow ? editFormData.Categoria : cat.Categoria)?.trim()?.charAt(0)?.toUpperCase() || 'C';

                  // Renglón en modo de edición interactiva
                  if (isEditingThisRow) {
                    return (
                      <tr key={cat.Id_Categoria} className="cat-inline-edit-row">
                        <td>
                          <div className="cat-name-cell">
                            <div className={`cat-avatar bg-${color} cat-avatar-preview`}>{letter}</div>
                            <div className="cat-name-info" style={{ flex: 1 }}>
                              <input
                                type="text"
                                autoFocus
                                className="cat-input cat-input-name"
                                value={editFormData.Categoria}
                                onChange={(e) => setEditFormData({ ...editFormData, Categoria: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveEdit(cat.Id_Categoria);
                                  if (e.key === 'Escape') handleCancelEdit();
                                }}
                              />
                              <span className="cat-id">{catFormattedId}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <input
                            type="text"
                            placeholder="Descripción..."
                            className="cat-input cat-input-desc"
                            value={editFormData.Descripcion}
                            onChange={(e) => setEditFormData({ ...editFormData, Descripcion: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit(cat.Id_Categoria);
                              if (e.key === 'Escape') handleCancelEdit();
                            }}
                          />
                        </td>
                        <td>
                          <span className="cat-products-badge">{cat.Productos}</span>
                        </td>
                        <td>
                          <select
                            className="cat-select-status"
                            value={editFormData.Estado}
                            onChange={(e) => setEditFormData({ ...editFormData, Estado: e.target.value as 'Activo' | 'Inactivo' })}
                          >
                            <option value="Activo">🟢 Activo</option>
                            <option value="Inactivo">⚪ Inactivo</option>
                          </select>
                        </td>
                        <td className="cat-date">{cat.Creado}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="cat-inline-btn-group">
                            <button
                              className="cat-save-btn"
                              onClick={() => handleSaveEdit(cat.Id_Categoria)}
                              disabled={isSavingEdit}
                              title="Guardar cambios"
                            >
                              {isSavingEdit ? (
                                <span className="cat-btn-spinner"></span>
                              ) : (
                                <>
                                  <Check size={16} />
                                  <span>Guardar</span>
                                </>
                              )}
                            </button>
                            <button
                              className="cat-cancel-btn"
                              onClick={handleCancelEdit}
                              disabled={isSavingEdit}
                              title="Cancelar edición"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  // Modo vista normal
                  return (
                    <tr key={cat.Id_Categoria}>
                      <td>
                        <div className="cat-name-cell">
                          <div className={`cat-avatar bg-${color}`}>{letter}</div>
                          <div className="cat-name-info">
                            <span className="cat-name">{cat.Categoria}</span>
                            <span className="cat-id">{catFormattedId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="cat-desc" title={cat.Descripcion}>{cat.Descripcion}</td>
                      <td>
                        <span className="cat-products-badge">{cat.Productos}</span>
                      </td>
                      <td>
                        <span className={`cat-status-badge ${cat.Estado === 'Activo' ? 'status-active' : 'status-inactive'}`}>
                          <span className="status-dot"></span>
                          {cat.Estado}
                        </span>
                      </td>
                      <td className="cat-date">{cat.Creado}</td>
                      <td className="cat-actions" style={{ position: 'relative', textAlign: 'right' }}>
                        <button 
                          className="action-btn" 
                          onClick={() => toggleDropdown(cat.Id_Categoria)}
                          title="Opciones"
                        >
                          <MoreVertical size={18} />
                        </button>
                        {activeDropdown === cat.Id_Categoria && (
                          <div className="cat-dropdown-menu">
                            <button 
                              className="cat-dropdown-item edit" 
                              onClick={() => handleStartEdit(cat)}
                            >
                              <Edit2 size={14} className="cat-dropdown-icon" />
                              Editar
                            </button>
                            <button 
                              className="cat-dropdown-item danger" 
                              onClick={() => handleDeleteCategory(cat.Id_Categoria, cat.Categoria)}
                            >
                              <Trash2 size={14} className="cat-dropdown-icon" />
                              Eliminar
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="cat-footer">
          <span className="cat-showing">
            {totalItems === 0
              ? 'Mostrando 0 de 0 categorías'
              : `Mostrando ${startIndex + 1} - ${Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} de ${totalItems} categorías`}
          </span>
          <div className="cat-pagination">
            <button 
              className="page-nav-btn" 
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={safeCurrentPage <= 1}
              title="Página anterior"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button 
                key={pageNum} 
                className={`page-num-btn ${safeCurrentPage === pageNum ? 'active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button 
              className="page-nav-btn" 
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={safeCurrentPage >= totalPages}
              title="Página siguiente"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
