import React, { useState, useEffect, useRef } from 'react';
import { 
  Package, CheckCircle2, AlertCircle, DollarSign, 
  Search, Grid, List, Star, MoreVertical, 
  Trash2, Plus, X, Upload, Check, ImageIcon
} from 'lucide-react';
import './productos.css';

export interface ProductoItem {
  Id_Producto: number;
  Nombre_Producto: string;
  Imagen: string;
  Descripcion: string;
  Precio: number;
  Stock: number;
  Ide_Categoria?: number;
  Categoria?: string;
}

export interface CategoriaItem {
  Id_Categoria: number;
  Categoria: string;
}

export default function Productos() {
  const [productos, setProductos] = useState<ProductoItem[]>([]);
  const [categorias, setCategorias] = useState<CategoriaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  // Estados de la Modal "Nuevo producto"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Formulario del nuevo producto
  const [formData, setFormData] = useState({
    Nombre_Producto: '',
    Imagen: '',
    Descripcion: '',
    Precio: '',
    Stock: '',
    Ide_Categoria: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cargar productos desde el backend PostgreSQL
  const fetchProductos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [resProd, resCat] = await Promise.all([
        fetch('http://localhost:5001/api/productos', {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch('http://localhost:5001/api/categorias', {
          headers: { 'Authorization': `Bearer ${token}` },
        })
      ]);

      if (!resProd.ok) {
        throw new Error('Error al cargar productos');
      }
      
      const dataProd = await resProd.ok ? await resProd.json() : [];
      setProductos(dataProd);

      if (resCat.ok) {
        const dataCat = await resCat.json();
        setCategorias(dataCat);
      }
    } catch (err) {
      console.error('Error fetching productos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  // Timer para notificación toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Manejar selección de imagen (drag & drop o file input)
  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor, selecciona un archivo de imagen válido (PNG, JPG, WebP, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setFormData((prev) => ({ ...prev, Imagen: base64 }));
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleOpenModal = () => {
    setErrorMsg(null);
    setFormData({
      Nombre_Producto: '',
      Imagen: '',
      Descripcion: '',
      Precio: '',
      Stock: '',
      Ide_Categoria: '',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!isSubmitting) {
      setIsModalOpen(false);
      setErrorMsg(null);
    }
  };

  // Guardar nuevo producto en PostgreSQL
  const handleSaveProducto = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.Nombre_Producto.trim()) {
      setErrorMsg('Ingresa el nombre del producto.');
      return;
    }

    const numPrecio = parseInt(formData.Precio.toString().replace(/[^0-9]/g, ''), 10);
    if (isNaN(numPrecio) || numPrecio < 0) {
      setErrorMsg('Ingresa un precio válido mayor o igual a 0.');
      return;
    }

    const numStock = parseInt(formData.Stock.toString().replace(/[^0-9]/g, ''), 10);
    if (isNaN(numStock) || numStock < 0) {
      setErrorMsg('Ingresa una cantidad de stock válida.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const payload = {
        Nombre_Producto: formData.Nombre_Producto.trim(),
        Imagen: formData.Imagen || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
        Descripcion: formData.Descripcion.trim() || 'Sin descripción adicional',
        Precio: numPrecio,
        Stock: numStock,
        Ide_Categoria: formData.Ide_Categoria ? parseInt(formData.Ide_Categoria, 10) : undefined,
      };

      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/productos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al guardar el producto');
      }

      // Agregar el nuevo producto al inicio del catálogo visible
      setProductos((prev) => [data.producto, ...prev]);
      setIsModalOpen(false);
      setToastMessage(`Producto "${data.producto.Nombre_Producto}" guardado exitosamente`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error de conexión al guardar el producto');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Estado para confirmación de eliminación
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null; name: string; stock: number }>({
    isOpen: false,
    id: null,
    name: '',
    stock: 0,
  });

  // Estado para reporte de bajas (Dañado / Mala Calidad)
  const [bajaModal, setBajaModal] = useState<{ isOpen: boolean; id: number | null; name: string; motivo: string; cantidad: number }>({
    isOpen: false,
    id: null,
    name: '',
    motivo: '',
    cantidad: 1,
  });

  const confirmBaja = (id: number, name: string, motivo: string) => {
    setBajaModal({ isOpen: true, id, name, motivo, cantidad: 1 });
  };

  const executeBaja = async () => {
    if (!bajaModal.id) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/inventario/baja/${bajaModal.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          motivo: bajaModal.motivo,
          cantidad: bajaModal.cantidad
        })
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al registrar baja');
      }
      
      const data = await res.json();
      
      // Update local state stock
      setProductos((prev) => prev.map((p) => 
        p.Id_Producto === bajaModal.id 
          ? { ...p, Stock: data.newStock } 
          : p
      ));
      
      setToastMessage(`Se descontaron ${bajaModal.cantidad} unidades de "${bajaModal.name}".`);
    } catch (error: any) {
      console.error(error);
      setErrorBanner(error.message || 'Hubo un error al registrar la baja.');
    } finally {
      setBajaModal({ isOpen: false, id: null, name: '', motivo: '', cantidad: 1 });
    }
  };

  // Eliminar producto
  const confirmDelete = (id: number, name: string, stock: number) => {
    setActiveDropdown(null);
    setDeleteModal({ isOpen: true, id, name, stock });
  };

  const executeDelete = async () => {
    if (!deleteModal.id) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/productos/${deleteModal.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Error al eliminar');
      }
      setProductos((prev) => prev.filter((p) => p.Id_Producto !== deleteModal.id));
      setToastMessage(`Producto "${deleteModal.name}" eliminado.`);
    } catch (error) {
      console.error(error);
      alert('Hubo un error al intentar eliminar el producto.');
    } finally {
      setDeleteModal({ isOpen: false, id: null, name: '', stock: 0 });
    }
  };

  // Paginación
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  // Cálculos dinámicos de KPIs basados en la Base de Datos
  const totalProductos = productos.length;
  const activos = productos.filter((p) => Number(p.Stock) > 0).length;
  const inactivos = productos.filter((p) => Number(p.Stock) === 0).length;
  const valorInventario = productos.reduce(
    (sum, p) => sum + (Number(p.Precio) * Number(p.Stock) || 0), 
    0
  );

  // Filtrado
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredProductos = productos.filter((prod) => {
    const isActivo = Number(prod.Stock) > 0;
    const matchesFilter = 
      filter === 'Todos' || 
      (filter === 'Activo' && isActivo) || 
      (filter === 'Inactivo' && !isActivo);
    
    if (!normalizedSearch) return matchesFilter;

    const matchesSearch = 
      (prod.Nombre_Producto && prod.Nombre_Producto.toLowerCase().includes(normalizedSearch)) ||
      (prod.Descripcion && prod.Descripcion.toLowerCase().includes(normalizedSearch)) ||
      (prod.Categoria && prod.Categoria.toLowerCase().includes(normalizedSearch)) ||
      String(prod.Id_Producto).includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  // Paginación dinámica
  const totalItems = filteredProductos.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProductos = filteredProductos.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filter]);

  return (
    <div className="productos-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="prod-toast-notification">
          <CheckCircle2 size={18} className="toast-icon" />
          <span>{toastMessage}</span>
          <button className="toast-close" onClick={() => setToastMessage(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* View Header */}
      <div className="prod-header">
        <div className="prod-header-title">
          <div className="prod-icon-box blue-bg">
            <Package size={24} className="blue-text" />
          </div>
          <div>
            <h2>Productos</h2>
            <p>Gestión del catálogo de productos</p>
          </div>
        </div>
        <button className="btn-primary" onClick={handleOpenModal}>
          <Plus size={18} />
          Nuevo producto
        </button>
      </div>

      {/* KPI Cards Dinámicos */}
      <div className="prod-kpi-grid">
        <div className="prod-kpi-card">
          <div className="prod-kpi-icon blue-bg">
            <Package size={20} className="blue-text" />
          </div>
          <div className="prod-kpi-info">
            <span className="prod-kpi-title">TOTAL PRODUCTOS</span>
            <span className="prod-kpi-value">{loading ? '...' : totalProductos}</span>
            <span className="prod-kpi-sub">En el catálogo</span>
          </div>
        </div>
        
        <div className="prod-kpi-card">
          <div className="prod-kpi-icon green-bg">
            <CheckCircle2 size={20} className="green-text" />
          </div>
          <div className="prod-kpi-info">
            <span className="prod-kpi-title">ACTIVOS</span>
            <span className="prod-kpi-value">{loading ? '...' : activos}</span>
            <span className="prod-kpi-sub">Disponibles para venta</span>
          </div>
        </div>

        <div className="prod-kpi-card">
          <div className="prod-kpi-icon red-bg">
            <AlertCircle size={20} className="red-text" />
          </div>
          <div className="prod-kpi-info">
            <span className="prod-kpi-title">INACTIVOS</span>
            <span className="prod-kpi-value">{loading ? '...' : inactivos}</span>
            <span className="prod-kpi-sub">Fuera de inventario (Stock 0)</span>
          </div>
        </div>

        <div className="prod-kpi-card">
          <div className="prod-kpi-icon purple-bg">
            <DollarSign size={20} className="purple-text" />
          </div>
          <div className="prod-kpi-info">
            <span className="prod-kpi-title">VALOR EN INVENTARIO</span>
            <span className="prod-kpi-value">
              {loading ? '...' : `$ ${valorInventario.toLocaleString('es-CO')}`}
            </span>
            <span className="prod-kpi-sub">Precio x stock total</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="prod-toolbar-container">
        <div className="prod-toolbar-top">
          <div className="prod-search-box">
            <Search size={18} className="prod-search-icon" />
            <input 
              type="text" 
              placeholder="Buscar producto..." 
              className="prod-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="prod-toolbar-actions">
            <div className="prod-filters">
              <button 
                className={`prod-filter-btn ${filter === 'Todos' ? 'active' : ''}`} 
                onClick={() => setFilter('Todos')}
              >
                Todos
              </button>
              <button 
                className={`prod-filter-btn ${filter === 'Activo' ? 'active' : ''}`} 
                onClick={() => setFilter('Activo')}
              >
                Activo
              </button>
              <button 
                className={`prod-filter-btn ${filter === 'Inactivo' ? 'active' : ''}`} 
                onClick={() => setFilter('Inactivo')}
              >
                Inactivo
              </button>
            </div>
            
            <div className="prod-view-toggles">
              <button 
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} 
                onClick={() => setViewMode('grid')}
                title="Vista en cuadrícula"
              >
                <Grid size={16} />
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} 
                onClick={() => setViewMode('list')}
                title="Vista en lista"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid / List */}
      {loading ? (
        <div className="prod-empty-state">
          <p>Cargando productos desde la base de datos...</p>
        </div>
      ) : filteredProductos.length === 0 ? (
        <div className="prod-empty-state">
          <div className="empty-icon-circle">
            <Package size={36} />
          </div>
          <h3>No hay productos registrados</h3>
          <p>
            {searchTerm 
              ? 'No se encontraron productos con el término buscado.' 
              : 'Empieza agregando tu primer producto haciendo clic en "+ Nuevo producto".'}
          </p>
          {!searchTerm && (
            <button className="btn-primary" onClick={handleOpenModal}>
              <Plus size={18} />
              Crear primer producto
            </button>
          )}
        </div>
      ) : (
        <div className={`prod-content ${viewMode === 'list' ? 'list-view' : 'grid-view'}`}>
          {paginatedProductos.map((prod) => {
            const isActivo = Number(prod.Stock) > 0;
            return (
              <div key={prod.Id_Producto} className="prod-card">
                {/* Image Area */}
                <div 
                  className="prod-card-image" 
                  style={{ backgroundImage: `url(${prod.Imagen})` }}
                >
                  <div className="prod-badges-top">
                    <div className="prod-badges-left">
                      <span className={`prod-status-badge ${isActivo ? 'status-active' : 'status-inactive'}`}>
                        <span className="status-dot"></span>
                        {isActivo ? 'Activo' : 'Inactivo'}
                      </span>
                      {isActivo && (
                        <span className="prod-featured-badge">
                          <Star size={12} className="star-icon" />
                          Disponible
                        </span>
                      )}
                    </div>
                    <div style={{ position: 'relative' }}>
                      <button 
                        className="prod-menu-btn"
                        onClick={() => setActiveDropdown(activeDropdown === prod.Id_Producto ? null : prod.Id_Producto)}
                      >
                        <MoreVertical size={16} />
                      </button>
                      
                      {activeDropdown === prod.Id_Producto && (
                        <div className="prod-dropdown-menu" style={{ position: 'absolute', top: '100%', right: 0, background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px', zIndex: 10, width: '140px' }}>
                          <button 
                            className="prod-dropdown-item" 
                            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', borderRadius: '4px', fontSize: '14px' }}
                            onClick={() => { setActiveDropdown(null); confirmBaja(prod.Id_Producto, prod.Nombre_Producto, 'Dañado'); }}
                          >
                            Dañado
                          </button>
                          <button 
                            className="prod-dropdown-item" 
                            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', borderRadius: '4px', fontSize: '14px' }}
                            onClick={() => { setActiveDropdown(null); confirmBaja(prod.Id_Producto, prod.Nombre_Producto, 'Mala Calidad'); }}
                          >
                            Mala Calidad
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Info Area */}
                <div className="prod-card-info">
                  <h3 className="prod-name">{prod.Nombre_Producto}</h3>
                  <p className="prod-desc">{prod.Descripcion}</p>
                  
                  <div className="prod-price-row">
                    <span className="prod-price">
                      $ {Number(prod.Precio).toLocaleString('es-CO')}
                    </span>
                    <span className="prod-category-tag">{prod.Categoria || 'General'}</span>
                  </div>
                </div>

                {/* Footer Area */}
                <div className="prod-card-footer">
                  <span className="prod-stock">
                    Stock: <strong>{prod.Stock}</strong>
                  </span>
                  <div className="prod-actions">
                    <button 
                      className="prod-action-btn delete" 
                      title="Eliminar producto"
                      onClick={() => confirmDelete(prod.Id_Producto, prod.Nombre_Producto, prod.Stock)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="prod-pagination">
          <button 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          >
            Anterior
          </button>
          
          <div className="prod-page-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
              <button
                key={pageNum}
                className={currentPage === pageNum ? 'active' : ''}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button 
            disabled={currentPage === totalPages} 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          >
            Siguiente
          </button>
        </div>
      )}

      {/* =========================================================================
          MODAL: NUEVO PRODUCTO
          ========================================================================= */}
      {isModalOpen && (
        <div className="prod-modal-overlay" onClick={handleCloseModal}>
          <div className="prod-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="prod-modal-header">
              <div className="modal-header-info">
                <div className="modal-header-icon blue-bg">
                  <Package size={22} className="blue-text" />
                </div>
                <div>
                  <h3>Nuevo Producto</h3>
                  <p>Ingresa los detalles para registrarlo en el catálogo</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn" 
                onClick={handleCloseModal}
                disabled={isSubmitting}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSaveProducto} className="prod-modal-body">
              {errorMsg && (
                <div className="modal-error-banner">
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Carga de Imagen (Adjuntar foto) */}
              <div className="modal-form-group">
                <label className="modal-label">FOTO DEL PRODUCTO</label>
                <div 
                  className={`prod-dropzone ${formData.Imagen ? 'has-image' : ''}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    style={{ display: 'none' }} 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageFile(e.target.files[0]);
                      }
                    }}
                  />

                  {formData.Imagen ? (
                    <div className="dropzone-preview">
                      <img src={formData.Imagen} alt="Vista previa" className="preview-img" />
                      <div className="dropzone-change-overlay">
                        <Upload size={18} />
                        <span>Cambiar fotografía</span>
                      </div>
                    </div>
                  ) : (
                    <div className="dropzone-placeholder">
                      <div className="upload-icon-circle">
                        <ImageIcon size={28} />
                      </div>
                      <p className="dropzone-main-text">
                        <strong>Haz clic para subir</strong> o arrastra y suelta tu foto aquí
                      </p>
                      <span className="dropzone-subtext">PNG, JPG, WebP o GIF (máx. 10MB)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Nombre del Producto */}
              <div className="modal-form-group">
                <label className="modal-label">NOMBRE DEL PRODUCTO</label>
                <input
                  type="text"
                  autoFocus
                  required
                  placeholder="Ej: Chaqueta de Cuero Premium"
                  className="modal-input"
                  value={formData.Nombre_Producto}
                  onChange={(e) => setFormData({ ...formData, Nombre_Producto: e.target.value })}
                />
              </div>

              {/* Fila: Precio y Stock */}
              <div className="modal-form-row">
                <div className="modal-form-group" style={{ flex: 1 }}>
                  <label className="modal-label">PRECIO ($ COP)</label>
                  <div className="modal-input-prefix-container">
                    <span className="input-prefix">$</span>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="Ej: 520000"
                      className="modal-input with-prefix"
                      value={formData.Precio}
                      onChange={(e) => setFormData({ ...formData, Precio: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-form-group" style={{ flex: 1 }}>
                  <label className="modal-label">STOCK (CANTIDAD)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Ej: 25"
                    className="modal-input"
                    value={formData.Stock}
                    onChange={(e) => setFormData({ ...formData, Stock: e.target.value })}
                  />
                </div>
              </div>

              {/* Categoría */}
              <div className="modal-form-group">
                <label className="modal-label">CATEGORÍA</label>
                <select
                  required
                  className="modal-input"
                  value={formData.Ide_Categoria}
                  onChange={(e) => setFormData({ ...formData, Ide_Categoria: e.target.value })}
                >
                  <option value="" disabled>-- Selecciona una Categoría --</option>
                  {categorias.map(cat => (
                    <option key={cat.Id_Categoria} value={cat.Id_Categoria}>
                      {cat.Categoria}
                    </option>
                  ))}
                </select>
              </div>

              {/* Descripción */}
              <div className="modal-form-group">
                <label className="modal-label">DESCRIPCIÓN Y CARACTERÍSTICAS</label>
                <textarea
                  rows={3}
                  placeholder="Describe las características, materiales, tallas o especificaciones..."
                  className="modal-textarea"
                  value={formData.Descripcion}
                  onChange={(e) => setFormData({ ...formData, Descripcion: e.target.value })}
                />
              </div>

              {/* Modal Footer / Botones */}
              <div className="prod-modal-footer">
                <button
                  type="button"
                  className="modal-btn-cancel"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="modal-btn-save"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="modal-btn-spinner"></span>
                  ) : (
                    <>
                      <Check size={18} />
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CONFIRMAR ELIMINACIÓN
          ========================================================================= */}
      {deleteModal.isOpen && (
        <div className="prod-modal-overlay" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>
          <div className="prod-modal-card delete-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon red-bg">
              <Trash2 size={28} className="red-text" />
            </div>
            <h3 className="delete-modal-title">Eliminar Producto</h3>
            <p className="delete-modal-text">
              ¿Estás seguro de que deseas eliminar permanentemente el producto <strong>"{deleteModal.name}"</strong>?
            </p>
            <div className="delete-modal-stock-alert">
              <Package size={16} />
              <span>Stock actual: <strong>{deleteModal.stock} unidades</strong></span>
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
                Sí, eliminar producto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: REPORTAR BAJA (DAÑADO / MALA CALIDAD)
          ========================================================================= */}
      {bajaModal.isOpen && (
        <div className="prod-modal-overlay" onClick={() => setBajaModal({ ...bajaModal, isOpen: false })}>
          <div className="prod-modal-card delete-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon red-bg">
              <AlertCircle size={28} className="red-text" />
            </div>
            <h3 className="delete-modal-title">Reportar {bajaModal.motivo}</h3>
            <p className="delete-modal-text">
              Ingresa la cantidad de unidades de <strong>"{bajaModal.name}"</strong> que vas a dar de baja por {bajaModal.motivo.toLowerCase()}.
            </p>
            
            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '8px' }}>Cantidad de ejemplares:</label>
              <input 
                type="number" 
                min="1" 
                value={bajaModal.cantidad} 
                onChange={(e) => setBajaModal({ ...bajaModal, cantidad: parseInt(e.target.value) || 1 })}
                style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '1rem' }}
              />
            </div>

            <p className="delete-modal-warning" style={{ color: '#64748b', fontSize: '0.85rem', margin: 0, paddingBottom: '16px' }}>
              Esta cantidad se descontará automáticamente del stock.
            </p>
            
            <div className="delete-modal-actions">
              <button 
                className="modal-btn-cancel" 
                onClick={() => setBajaModal({ ...bajaModal, isOpen: false })}
              >
                Cancelar
              </button>
              <button 
                className="modal-btn-delete-confirm" 
                onClick={executeBaja}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
