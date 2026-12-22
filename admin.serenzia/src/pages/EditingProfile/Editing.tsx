import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  Pencil,
  User,
  Mail,
  Phone,
  FileText,
  MapPin,
  Calendar,
  Building2,
  Box,
  Globe,
  Plus,
  Trash2,
  Check,
  X,
  AlertCircle,
  Lock,
  Eye,
  Search
} from 'lucide-react';
import { API_URL } from '../../config/api';
import {
  COUNTRY_PREFIXES,
  combinePhoneParts,
  filterLocalCities,
  formatDisplayDate,
  normalizeSearchText,
  parsePhoneParts,
  searchCitiesOnline
} from './locationData';
import './Editing.css';

export interface AdminUserPayload {
  id?: number;
  id_personal?: number | null;
  comercio_id?: number | null;
  comercio_slug?: string | null;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  department?: string;
  tipo_comercio?: string;
  documento?: string;
  ciudad?: string;
  fecha_nacimiento?: string;
  es_publico?: boolean;
  created_at?: string;
}

interface EmpresaData {
  id?: number | null;
  nombre: string;
  nit: string;
  tipo_comercio: string;
  telefono: string;
  direccion: string;
  sitio_web: string;
  descripcion: string;
  fecha_creacion?: string;
}

interface TrabajadorItem {
  id: number;
  nombre: string;
  cargo: string;
  correo?: string | null;
}

interface EditingProps {
  onUserUpdated?: (updatedUser: AdminUserPayload) => void;
}

const getInitials = (name?: string): string => {
  if (!name || !name.trim()) return 'AD';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatDisplayRole = (role?: string): string => {
  if (!role) return 'Propietario';
  const normalized = role.trim().toLowerCase();
  if (normalized === 'administrador' || normalized === 'admin' || normalized === 'president') {
    return 'Propietario';
  }
  if (normalized === 'engineer') return 'Ingeniero de Sistemas';
  return role;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export default function Editing({ onUserUpdated }: EditingProps) {
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Datos del administrador
  const [adminData, setAdminData] = useState<AdminUserPayload>(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const initialPhone = parsePhoneParts(adminData.phone);
  const [personalForm, setPersonalForm] = useState({
    name: adminData.name || '',
    email: adminData.email || '',
    phonePrefix: initialPhone.prefix,
    phoneNumber: initialPhone.number,
    documento: adminData.documento || '',
    ciudad: adminData.ciudad || '',
    fecha_nacimiento: adminData.fecha_nacimiento || '',
    es_publico: Boolean(adminData.es_publico)
  });
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);

  // Smart city autocomplete state
  const [citySuggestions, setCitySuggestions] = useState<string[]>(() => filterLocalCities(''));
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [highlightedCityIndex, setHighlightedCityIndex] = useState(-1);
  const cityWrapperRef = useRef<HTMLDivElement>(null);

  // Datos de la empresa
  const [empresaData, setEmpresaData] = useState<EmpresaData>({
    nombre: '',
    nit: '',
    tipo_comercio: '',
    telefono: '',
    direccion: '',
    sitio_web: '',
    descripcion: ''
  });
  const [empresaForm, setEmpresaForm] = useState<EmpresaData>({
    nombre: '',
    nit: '',
    tipo_comercio: '',
    telefono: '',
    direccion: '',
    sitio_web: '',
    descripcion: ''
  });
  const [isEditingEmpresa, setIsEditingEmpresa] = useState(false);
  const [savingEmpresa, setSavingEmpresa] = useState(false);

  // Equipo de trabajo
  const [trabajadores, setTrabajadores] = useState<TrabajadorItem[]>([]);
  const [yearsActive, setYearsActive] = useState<number>(1);
  const [newWorker, setNewWorker] = useState({
    nombre: '',
    cargo: '',
    correo: ''
  });
  const [addingWorker, setAddingWorker] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(event.target as Node)) {
        setShowCityDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isEditingPersonal || !showCityDropdown) return;

    const query = personalForm.ciudad;
    const localMatches = filterLocalCities(query, 8);
    setCitySuggestions(localMatches);
    setHighlightedCityIndex(-1);

    if (query.trim().length < 3) {
      setLoadingCities(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoadingCities(true);
        const onlineMatches = await searchCitiesOnline(query, controller.signal);
        if (onlineMatches.length > 0) {
          const seen = new Set(localMatches.map(normalizeSearchText));
          const merged = [...localMatches];
          for (const city of onlineMatches) {
            const key = normalizeSearchText(city);
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(city);
            }
          }
          setCitySuggestions(merged.slice(0, 10));
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          // Silencioso: mantenemos sugerencias locales si falla la red
        }
      } finally {
        setLoadingCities(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [personalForm.ciudad, isEditingPersonal, showCityDropdown]);

  const loadPerfil = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/perfil`, {
        headers: getAuthHeaders()
      });

      if (!res.ok) {
        throw new Error('No se pudo cargar la información del perfil');
      }

      const data = await res.json();
      const adm: AdminUserPayload = data.admin || {};
      const emp = data.empresa || {};
      const parsedPhone = parsePhoneParts(adm.phone);

      setAdminData(adm);
      setPersonalForm({
        name: adm.name || '',
        email: adm.email || '',
        phonePrefix: parsedPhone.prefix,
        phoneNumber: parsedPhone.number,
        documento: adm.documento || '',
        ciudad: adm.ciudad || '',
        fecha_nacimiento: adm.fecha_nacimiento || '',
        es_publico: Boolean(adm.es_publico)
      });

      const normalizedEmpresa: EmpresaData = {
        id: emp.id ?? null,
        nombre: emp.nombre || adm.name || '',
        nit: emp.nit || '',
        tipo_comercio: emp.tipo_comercio || adm.tipo_comercio || adm.department || '',
        telefono: emp.telefono || adm.phone || '',
        direccion: emp.direccion || '',
        sitio_web: emp.sitio_web || '',
        descripcion: emp.descripcion || '',
        fecha_creacion: emp.fecha_creacion
      };

      setEmpresaData(normalizedEmpresa);
      setEmpresaForm(normalizedEmpresa);
      setTrabajadores(Array.isArray(data.trabajadores) ? data.trabajadores : []);
      setYearsActive(data.stats?.aniosActivo || 1);
    } catch (error: any) {
      console.error('Error cargando perfil:', error);
      const fallbackPhone = parsePhoneParts(adminData.phone);
      // Fallback con los datos en localStorage si el backend no responde
      setPersonalForm((prev) => ({
        ...prev,
        name: adminData.name || '',
        email: adminData.email || '',
        phonePrefix: fallbackPhone.prefix,
        phoneNumber: fallbackPhone.number,
        documento: adminData.documento || '',
        ciudad: adminData.ciudad || '',
        fecha_nacimiento: adminData.fecha_nacimiento || '',
        es_publico: Boolean(adminData.es_publico)
      }));
      setEmpresaData((prev) => ({
        ...prev,
        nombre: prev.nombre || adminData.name || '',
        tipo_comercio: prev.tipo_comercio || adminData.tipo_comercio || adminData.department || ''
      }));
      setEmpresaForm((prev) => ({
        ...prev,
        nombre: prev.nombre || adminData.name || '',
        tipo_comercio: prev.tipo_comercio || adminData.tipo_comercio || adminData.department || ''
      }));
      showToast('error', error?.message || 'Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerfil();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalForm.name.trim() || !personalForm.email.trim()) {
      showToast('error', 'El nombre completo y el correo son obligatorios.');
      return;
    }

    const fullPhone = combinePhoneParts(personalForm.phonePrefix, personalForm.phoneNumber);

    try {
      setSavingPersonal(true);
      const res = await fetch(`${API_URL}/api/perfil/personal`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: personalForm.name,
          email: personalForm.email,
          phone: fullPhone,
          documento: personalForm.documento,
          ciudad: personalForm.ciudad,
          fecha_nacimiento: personalForm.fecha_nacimiento,
          es_publico: personalForm.es_publico
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'No se pudieron guardar los datos personales');
      }

      const updatedAdmin: AdminUserPayload = { ...adminData, ...data.admin };
      const parsedPhone = parsePhoneParts(updatedAdmin.phone);
      setAdminData(updatedAdmin);
      setPersonalForm({
        name: updatedAdmin.name || '',
        email: updatedAdmin.email || '',
        phonePrefix: parsedPhone.prefix,
        phoneNumber: parsedPhone.number,
        documento: updatedAdmin.documento || '',
        ciudad: updatedAdmin.ciudad || '',
        fecha_nacimiento: updatedAdmin.fecha_nacimiento || '',
        es_publico: Boolean(updatedAdmin.es_publico)
      });

      // Sincronizar localStorage y barra lateral
      try {
        const stored = localStorage.getItem('user');
        const parsed = stored ? JSON.parse(stored) : {};
        const merged = { ...parsed, ...updatedAdmin };
        localStorage.setItem('user', JSON.stringify(merged));
        onUserUpdated?.(merged);
      } catch {
        onUserUpdated?.(updatedAdmin);
      }

      setIsEditingPersonal(false);
      setShowCityDropdown(false);
      showToast('success', 'Datos personales actualizados correctamente');
    } catch (error: any) {
      showToast('error', error?.message || 'Error al guardar los datos personales');
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleTogglePublico = async () => {
    const nextValue = !personalForm.es_publico;

    if (isEditingPersonal) {
      setPersonalForm((prev) => ({ ...prev, es_publico: nextValue }));
      return;
    }

    try {
      setSavingVisibility(true);
      const res = await fetch(`${API_URL}/api/perfil/personal/visibilidad`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ es_publico: nextValue })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'No se pudo actualizar la visibilidad pública');
      }

      const updatedAdmin: AdminUserPayload = {
        ...adminData,
        es_publico: Boolean(data.es_publico),
        id_personal: data.id_personal ?? adminData.id_personal,
        comercio_id: data.comercio_id ?? adminData.comercio_id,
        comercio_slug: data.comercio_slug ?? adminData.comercio_slug
      };
      setAdminData(updatedAdmin);
      setPersonalForm((prev) => ({ ...prev, es_publico: Boolean(data.es_publico) }));

      try {
        const stored = localStorage.getItem('user');
        const parsed = stored ? JSON.parse(stored) : {};
        localStorage.setItem('user', JSON.stringify({ ...parsed, ...updatedAdmin }));
      } catch {
        // ignore storage errors
      }

      showToast('success', data.message || 'Visibilidad actualizada');
    } catch (error: any) {
      showToast('error', error?.message || 'Error al cambiar la visibilidad pública');
    } finally {
      setSavingVisibility(false);
    }
  };

  const handleCancelPersonal = () => {
    const parsedPhone = parsePhoneParts(adminData.phone);
    setPersonalForm({
      name: adminData.name || '',
      email: adminData.email || '',
      phonePrefix: parsedPhone.prefix,
      phoneNumber: parsedPhone.number,
      documento: adminData.documento || '',
      ciudad: adminData.ciudad || '',
      fecha_nacimiento: adminData.fecha_nacimiento || '',
      es_publico: Boolean(adminData.es_publico)
    });
    setIsEditingPersonal(false);
    setShowCityDropdown(false);
  };

  const handleSaveEmpresa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresaForm.nombre.trim()) {
      showToast('error', 'La razón social de la empresa es obligatoria.');
      return;
    }

    try {
      setSavingEmpresa(true);
      const res = await fetch(`${API_URL}/api/perfil/empresa`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(empresaForm)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'No se pudo actualizar la información de la empresa');
      }

      const savedEmpresa: EmpresaData = {
        id: data.empresa?.id ?? empresaData.id,
        nombre: data.empresa?.nombre || empresaForm.nombre,
        nit: data.empresa?.nit || '',
        tipo_comercio: data.empresa?.tipo_comercio || '',
        telefono: data.empresa?.telefono || '',
        direccion: data.empresa?.direccion || '',
        sitio_web: data.empresa?.sitio_web || '',
        descripcion: data.empresa?.descripcion || '',
        fecha_creacion: data.empresa?.fecha_creacion
      };

      setEmpresaData(savedEmpresa);
      setEmpresaForm(savedEmpresa);
      setIsEditingEmpresa(false);
      showToast('success', 'Información de la empresa actualizada');
    } catch (error: any) {
      showToast('error', error?.message || 'Error al actualizar la empresa');
    } finally {
      setSavingEmpresa(false);
    }
  };

  const handleCancelEmpresa = () => {
    setEmpresaForm(empresaData);
    setIsEditingEmpresa(false);
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorker.nombre.trim() || !newWorker.cargo.trim()) {
      showToast('error', 'Ingresa el nombre y el cargo del trabajador.');
      return;
    }

    try {
      setAddingWorker(true);
      const res = await fetch(`${API_URL}/api/perfil/trabajadores`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newWorker)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'No se pudo agregar al trabajador');
      }

      setTrabajadores((prev) => [...prev, data.trabajador]);
      setNewWorker({ nombre: '', cargo: '', correo: '' });
      showToast('success', 'Trabajador agregado al equipo');
    } catch (error: any) {
      showToast('error', error?.message || 'Error al agregar trabajador');
    } finally {
      setAddingWorker(false);
    }
  };

  const handleDeleteWorker = async (workerId: number) => {
    try {
      const res = await fetch(`${API_URL}/api/perfil/trabajadores/${workerId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'No se pudo eliminar al trabajador');
      }

      setTrabajadores((prev) => prev.filter((w) => w.id !== workerId));
      showToast('success', 'Trabajador eliminado del equipo');
    } catch (error: any) {
      showToast('error', error?.message || 'Error al eliminar trabajador');
    }
  };

  const displayName = adminData.name || personalForm.name || 'Administrador';
  const displayCompany = empresaData.nombre || displayName;
  const displayEmail = adminData.email || personalForm.email || 'correo@empresa.co';
  const displayCity = adminData.ciudad || personalForm.ciudad || 'Sin ciudad';
  const displayPhone = combinePhoneParts(personalForm.phonePrefix, personalForm.phoneNumber);
  const todayIso = new Date().toISOString().split('T')[0];
  const canAddWorker = newWorker.nombre.trim().length > 0 && newWorker.cargo.trim().length > 0;
  const hasExactCityMatch = citySuggestions.some(
    (c) => normalizeSearchText(c) === normalizeSearchText(personalForm.ciudad)
  );

  return (
    <div className="editing-profile-page">
      {toast && (
        <div className={`profile-toast ${toast.type}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Encabezado superior */}
      <header className="profile-top-header">
        <div className="profile-top-title">
          <h1>Mi perfil</h1>
          <p>Gestiona tu información, tu equipo y tu empresa</p>
        </div>

        <button className="profile-bell-btn" type="button" aria-label="Notificaciones">
          <Bell size={19} />
          <span className="profile-bell-dot" />
        </button>
      </header>

      {/* Banner azul degradado del administrador */}
      <section className="profile-hero-banner">
        <div className="profile-hero-left">
          <div className="profile-hero-avatar">
            {getInitials(displayName)}
          </div>

          <div className="profile-hero-info">
            <h2>{displayName}</h2>
            <p className="profile-hero-subtitle">
              {formatDisplayRole(adminData.role)} · {displayCompany}
            </p>
            <div className="profile-hero-pills">
              <span className="profile-hero-pill">{displayEmail}</span>
              <span className="profile-hero-pill">{displayCity}</span>
            </div>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="profile-stat-box">
            <span className="profile-stat-value">{trabajadores.length}</span>
            <span className="profile-stat-label">
              {trabajadores.length === 1 ? 'Trabajador' : 'Trabajadores'}
            </span>
          </div>
          <div className="profile-stat-box">
            <span className="profile-stat-value">{yearsActive}</span>
            <span className="profile-stat-label">
              {yearsActive === 1 ? 'Año activo' : 'Años activo'}
            </span>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="profile-loading-state">Cargando información del perfil...</div>
      ) : (
        <>
          {/* Tarjetas centrales: Datos personales + Información de la empresa */}
          <div className="profile-cards-grid">
            {/* Tarjeta Datos personales */}
            <form className="profile-card" onSubmit={handleSavePersonal}>
              <div className="profile-card-header">
                <div>
                  <h3>Datos personales</h3>
                  <p>Tu información como titular de la cuenta</p>
                </div>

                {!isEditingPersonal ? (
                  <button
                    type="button"
                    className="profile-edit-btn"
                    onClick={() => setIsEditingPersonal(true)}
                  >
                    <Pencil size={14} />
                    <span>Editar</span>
                  </button>
                ) : (
                  <div className="profile-edit-actions">
                    <button
                      type="button"
                      className="profile-cancel-btn"
                      onClick={handleCancelPersonal}
                      disabled={savingPersonal}
                    >
                      <X size={14} />
                      <span>Cancelar</span>
                    </button>
                    <button
                      type="submit"
                      className="profile-save-btn"
                      disabled={savingPersonal}
                    >
                      <Check size={14} />
                      <span>{savingPersonal ? 'Guardando...' : 'Guardar'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="profile-fields-grid">
                <div className="profile-field">
                  <label className="profile-field-label">
                    <User size={14} />
                    <span>NOMBRE COMPLETO</span>
                  </label>
                  {isEditingPersonal ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={personalForm.name}
                      onChange={(e) => setPersonalForm({ ...personalForm, name: e.target.value })}
                      placeholder="Nombre completo o nombre de la empresa"
                      required
                    />
                  ) : (
                    <div className={`profile-field-value ${!personalForm.name ? 'is-empty' : ''}`}>
                      {personalForm.name || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Mail size={14} />
                    <span>CORREO</span>
                  </label>
                  {isEditingPersonal ? (
                    <input
                      type="email"
                      className="profile-field-input"
                      value={personalForm.email}
                      onChange={(e) => setPersonalForm({ ...personalForm, email: e.target.value })}
                      placeholder="Correo personal o corporativo"
                      required
                    />
                  ) : (
                    <div className={`profile-field-value ${!personalForm.email ? 'is-empty' : ''}`}>
                      {personalForm.email || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Phone size={14} />
                    <span>TELÉFONO</span>
                  </label>
                  {isEditingPersonal ? (
                    <div className="profile-phone-group">
                      <select
                        className="profile-field-select"
                        aria-label="Prefijo de país"
                        value={personalForm.phonePrefix}
                        onChange={(e) =>
                          setPersonalForm({ ...personalForm, phonePrefix: e.target.value })
                        }
                      >
                        {COUNTRY_PREFIXES.map((item) => (
                          <option key={`${item.iso}-${item.code}`} value={item.code}>
                            {item.iso} {item.code} ({item.country})
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        inputMode="tel"
                        className="profile-field-input"
                        value={personalForm.phoneNumber}
                        onChange={(e) =>
                          setPersonalForm({
                            ...personalForm,
                            phoneNumber: e.target.value.replace(/[^\d\s-]/g, '')
                          })
                        }
                        placeholder="300 000 0000"
                      />
                    </div>
                  ) : (
                    <div className={`profile-field-value ${!displayPhone ? 'is-empty' : ''}`}>
                      {displayPhone || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <FileText size={14} />
                    <span>DOCUMENTO</span>
                  </label>
                  {isEditingPersonal ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={personalForm.documento}
                      onChange={(e) => setPersonalForm({ ...personalForm, documento: e.target.value })}
                      placeholder="Número de identificación"
                    />
                  ) : (
                    <div className={`profile-field-value ${!personalForm.documento ? 'is-empty' : ''}`}>
                      {personalForm.documento || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field profile-city-field" ref={cityWrapperRef}>
                  <label className="profile-field-label">
                    <MapPin size={14} />
                    <span>CIUDAD</span>
                  </label>
                  {isEditingPersonal ? (
                    <div className="profile-autocomplete-wrapper">
                      <div className="profile-autocomplete-input-box">
                        <Search size={14} className="profile-autocomplete-icon" />
                        <input
                          type="text"
                          className="profile-field-input profile-autocomplete-input"
                          value={personalForm.ciudad}
                          onChange={(e) => {
                            setPersonalForm({ ...personalForm, ciudad: e.target.value });
                            setShowCityDropdown(true);
                          }}
                          onFocus={() => setShowCityDropdown(true)}
                          onKeyDown={(e) => {
                            if (!showCityDropdown) return;
                            if (e.key === 'ArrowDown') {
                              e.preventDefault();
                              setHighlightedCityIndex((prev) =>
                                prev < citySuggestions.length - 1 ? prev + 1 : 0
                              );
                            } else if (e.key === 'ArrowUp') {
                              e.preventDefault();
                              setHighlightedCityIndex((prev) =>
                                prev > 0 ? prev - 1 : citySuggestions.length - 1
                              );
                            } else if (e.key === 'Enter' && highlightedCityIndex >= 0) {
                              e.preventDefault();
                              const chosen = citySuggestions[highlightedCityIndex];
                              if (chosen) {
                                setPersonalForm({ ...personalForm, ciudad: chosen });
                                setShowCityDropdown(false);
                              }
                            } else if (e.key === 'Escape') {
                              setShowCityDropdown(false);
                            }
                          }}
                          placeholder="Escribe tu ciudad (ej. Bogotá, Madrid...)"
                          autoComplete="off"
                        />
                      </div>

                      {showCityDropdown && (
                        <div className="profile-autocomplete-dropdown" role="listbox">
                          {loadingCities && (
                            <div className="profile-autocomplete-status">
                              Buscando ciudades y países...
                            </div>
                          )}
                          {citySuggestions.map((cityLabel, idx) => (
                            <button
                              key={cityLabel}
                              type="button"
                              role="option"
                              aria-selected={personalForm.ciudad === cityLabel}
                              className={`profile-autocomplete-option ${
                                idx === highlightedCityIndex ? 'is-highlighted' : ''
                              } ${personalForm.ciudad === cityLabel ? 'is-selected' : ''}`}
                              onClick={() => {
                                setPersonalForm({ ...personalForm, ciudad: cityLabel });
                                setShowCityDropdown(false);
                              }}
                            >
                              <MapPin size={13} />
                              <span>{cityLabel}</span>
                            </button>
                          ))}
                          {personalForm.ciudad.trim().length > 0 && !hasExactCityMatch && (
                            <button
                              type="button"
                              className="profile-autocomplete-option profile-autocomplete-custom"
                              onClick={() => setShowCityDropdown(false)}
                            >
                              <Check size={13} />
                              <span>Usar "{personalForm.ciudad.trim()}"</span>
                            </button>
                          )}
                          {!loadingCities &&
                            citySuggestions.length === 0 &&
                            personalForm.ciudad.trim().length === 0 && (
                              <div className="profile-autocomplete-status">
                                Escribe para buscar ciudad y país
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={`profile-field-value ${!personalForm.ciudad ? 'is-empty' : ''}`}>
                      {personalForm.ciudad || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Calendar size={14} />
                    <span>FECHA DE NACIMIENTO</span>
                  </label>
                  {isEditingPersonal ? (
                    <input
                      type="date"
                      max={todayIso}
                      className="profile-field-input"
                      value={personalForm.fecha_nacimiento}
                      onChange={(e) =>
                        setPersonalForm({ ...personalForm, fecha_nacimiento: e.target.value })
                      }
                    />
                  ) : (
                    <div
                      className={`profile-field-value ${
                        !personalForm.fecha_nacimiento ? 'is-empty' : ''
                      }`}
                    >
                      {formatDisplayDate(personalForm.fecha_nacimiento) || 'Sin registrar'}
                    </div>
                  )}
                </div>

                {/* Selector de visibilidad pública */}
                <div className="profile-field profile-field-full">
                  <div
                    className={`profile-visibility-card ${
                      personalForm.es_publico ? 'is-public' : 'is-private'
                    }`}
                  >
                    <div className="profile-visibility-content">
                      <div className="profile-visibility-title-row">
                        {personalForm.es_publico ? (
                          <Eye size={16} className="profile-visibility-icon public" />
                        ) : (
                          <Lock size={16} className="profile-visibility-icon private" />
                        )}
                        <span className="profile-visibility-prompt">
                          Si quieres que tus datos personales estén públicos entonces habilita el selector
                        </span>
                      </div>
                      <p className="profile-visibility-hint">
                        {personalForm.es_publico
                          ? 'Habilitado: tu Teléfono, Correo y Ciudad (Sede Principal) se muestran automáticamente en la pestaña Contacto de tu tienda en Serenzia. Tu documento y fecha de nacimiento siempre son privados.'
                          : 'Deshabilitado: tus datos personales son confidenciales y no se muestran en la pestaña Contacto de tu tienda en Serenzia.'}
                      </p>
                    </div>

                    <div className="profile-visibility-control">
                      <span
                        className={`profile-visibility-badge ${
                          personalForm.es_publico ? 'public' : 'private'
                        }`}
                      >
                        {personalForm.es_publico ? 'Público' : 'Confidencial'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={personalForm.es_publico}
                        aria-label="Habilitar datos personales públicos en Contacto de Serenzia"
                        className={`profile-switch ${personalForm.es_publico ? 'is-on' : ''}`}
                        onClick={handleTogglePublico}
                        disabled={savingVisibility || savingPersonal}
                      >
                        <span className="profile-switch-thumb" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>

            {/* Tarjeta Información de la empresa */}
            <form className="profile-card" onSubmit={handleSaveEmpresa}>
              <div className="profile-card-header">
                <div>
                  <h3>Información de la empresa</h3>
                  <p>Datos legales y de contacto de tu negocio</p>
                </div>

                {!isEditingEmpresa ? (
                  <button
                    type="button"
                    className="profile-edit-btn"
                    onClick={() => setIsEditingEmpresa(true)}
                  >
                    <Pencil size={14} />
                    <span>Editar</span>
                  </button>
                ) : (
                  <div className="profile-edit-actions">
                    <button
                      type="button"
                      className="profile-cancel-btn"
                      onClick={handleCancelEmpresa}
                      disabled={savingEmpresa}
                    >
                      <X size={14} />
                      <span>Cancelar</span>
                    </button>
                    <button
                      type="submit"
                      className="profile-save-btn"
                      disabled={savingEmpresa}
                    >
                      <Check size={14} />
                      <span>{savingEmpresa ? 'Guardando...' : 'Guardar'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="profile-fields-grid">
                <div className="profile-field">
                  <label className="profile-field-label">
                    <Building2 size={14} />
                    <span>RAZÓN SOCIAL</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.nombre}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, nombre: e.target.value })}
                      placeholder="Nombre de tu empresa"
                      required
                    />
                  ) : (
                    <div className={`profile-field-value ${!empresaForm.nombre ? 'is-empty' : ''}`}>
                      {empresaForm.nombre || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <FileText size={14} />
                    <span>NIT</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.nit}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, nit: e.target.value })}
                      placeholder="901.234.567-8"
                    />
                  ) : (
                    <div className={`profile-field-value ${!empresaForm.nit ? 'is-empty' : ''}`}>
                      {empresaForm.nit || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Box size={14} />
                    <span>SECTOR</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.tipo_comercio}
                      onChange={(e) =>
                        setEmpresaForm({ ...empresaForm, tipo_comercio: e.target.value })
                      }
                      placeholder="Comercio minorista"
                    />
                  ) : (
                    <div
                      className={`profile-field-value ${
                        !empresaForm.tipo_comercio ? 'is-empty' : ''
                      }`}
                    >
                      {empresaForm.tipo_comercio || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Phone size={14} />
                    <span>TELÉFONO</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.telefono}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, telefono: e.target.value })}
                      placeholder="+57 601 000 0000"
                    />
                  ) : (
                    <div
                      className={`profile-field-value ${!empresaForm.telefono ? 'is-empty' : ''}`}
                    >
                      {empresaForm.telefono || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <MapPin size={14} />
                    <span>DIRECCIÓN</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.direccion}
                      onChange={(e) =>
                        setEmpresaForm({ ...empresaForm, direccion: e.target.value })
                      }
                      placeholder="Cra. 15 #93-47, Bogotá"
                    />
                  ) : (
                    <div
                      className={`profile-field-value ${!empresaForm.direccion ? 'is-empty' : ''}`}
                    >
                      {empresaForm.direccion || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field">
                  <label className="profile-field-label">
                    <Globe size={14} />
                    <span>SITIO WEB</span>
                  </label>
                  {isEditingEmpresa ? (
                    <input
                      type="text"
                      className="profile-field-input"
                      value={empresaForm.sitio_web}
                      onChange={(e) =>
                        setEmpresaForm({ ...empresaForm, sitio_web: e.target.value })
                      }
                      placeholder="www.tuempresa.co"
                    />
                  ) : (
                    <div
                      className={`profile-field-value ${!empresaForm.sitio_web ? 'is-empty' : ''}`}
                    >
                      {empresaForm.sitio_web || 'Sin registrar'}
                    </div>
                  )}
                </div>

                <div className="profile-field profile-field-full">
                  <label className="profile-field-label">
                    <FileText size={14} />
                    <span>DESCRIPCIÓN</span>
                  </label>
                  {isEditingEmpresa ? (
                    <textarea
                      className="profile-field-textarea is-editing"
                      value={empresaForm.descripcion}
                      onChange={(e) =>
                        setEmpresaForm({ ...empresaForm, descripcion: e.target.value })
                      }
                      placeholder="Describe brevemente los productos o servicios de tu negocio..."
                      rows={3}
                    />
                  ) : (
                    <textarea
                      className={`profile-field-textarea ${
                        !empresaForm.descripcion ? 'is-empty' : ''
                      }`}
                      value={
                        empresaForm.descripcion ||
                        'Sin descripción registrada. Haz clic en Editar para agregar una descripción de tu comercio.'
                      }
                      readOnly
                      rows={3}
                    />
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Tarjeta inferior: Equipo de trabajo */}
          <section className="profile-card profile-team-card">
            <div className="profile-card-header">
              <div>
                <h3>Equipo de trabajo</h3>
                <p>Agrega a las personas que trabajan contigo</p>
              </div>

              <span className="team-active-badge">
                {trabajadores.length} {trabajadores.length === 1 ? 'activo' : 'activos'}
              </span>
            </div>

            <form className="team-add-bar" onSubmit={handleAddWorker}>
              <input
                type="text"
                className="team-add-input"
                placeholder="Nombre del trabajador"
                value={newWorker.nombre}
                onChange={(e) => setNewWorker({ ...newWorker, nombre: e.target.value })}
              />
              <input
                type="text"
                className="team-add-input"
                placeholder="Cargo (ej. Vendedor)"
                value={newWorker.cargo}
                onChange={(e) => setNewWorker({ ...newWorker, cargo: e.target.value })}
              />
              <input
                type="email"
                className="team-add-input"
                placeholder="Correo (opcional)"
                value={newWorker.correo}
                onChange={(e) => setNewWorker({ ...newWorker, correo: e.target.value })}
              />
              <button
                type="submit"
                className={`team-add-btn ${canAddWorker ? 'ready' : ''}`}
                disabled={addingWorker}
              >
                <Plus size={16} />
                <span>{addingWorker ? 'Agregando...' : 'Agregar'}</span>
              </button>
            </form>

            {trabajadores.length === 0 ? (
              <div className="team-empty-state">
                Aún no has agregado trabajadores a tu equipo. Usa el formulario superior para registrar tu personal.
              </div>
            ) : (
              <div className="team-members-grid">
                {trabajadores.map((worker) => (
                  <div key={worker.id} className="team-member-card">
                    <div className="team-member-left">
                      <div className="team-member-avatar">{getInitials(worker.nombre)}</div>
                      <div className="team-member-info">
                        <h4>{worker.nombre}</h4>
                        <p>
                          {worker.cargo}
                          {worker.correo ? ` · ${worker.correo}` : ''}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="team-member-delete"
                      title={`Eliminar a ${worker.nombre}`}
                      onClick={() => handleDeleteWorker(worker.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
