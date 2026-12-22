import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, Lock, CheckCircle, Activity, Server, Users, Sparkles, ChevronDown, Store, AlertTriangle } from 'lucide-react';
import './registro.css';

const TIPOS_COMERCIO = [
  'Restaurante',
  'Joyería',
  'Cosméticos',
  'Almacén de ropa',
  'Almacén de tecnología',
  'Panadería',
  'Comidas Rápidas',
  'Calzado y Marroquinería',
  'Supermercado / Minimarket',
  'Farmacia / Droguería',
  'Floristería',
  'Accesorios y Moda',
  'Papelería y Librería',
  'Belleza y Cuidado Personal',
  'Servicios Profesionales'
];

const getStrengthInfo = (pass: string) => {
  if (!pass || pass.length === 0) {
    return {
      text: 'Mínimo 8 caracteres',
      color: '#e2e8f0',
      textColor: '#94a3b8',
      barsFilled: 0,
      level: 0
    };
  }
  if (pass.length < 8) {
    return {
      text: 'Contraseña fácil (menos de 8 caracteres)',
      color: '#ef4444',
      textColor: '#ef4444',
      barsFilled: 2,
      level: 1
    };
  }
  if (pass.length <= 12) {
    return {
      text: 'Contraseña media (entre 8 y 12 caracteres)',
      color: '#f59e0b',
      textColor: '#d97706',
      barsFilled: 3,
      level: 2
    };
  }
  return {
    text: 'Contraseña difícil (más de 12 caracteres)',
    color: '#10b981',
    textColor: '#10b981',
    barsFilled: 4,
    level: 3
  };
};

export default function RegistroAdmin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    prefix: '+57',
    phone: '',
    role: 'Administrador',
    tipo_comercio: '',
    department: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showTipoDropdown, setShowTipoDropdown] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const passStrength = getStrengthInfo(formData.password);
  const confirmStrength = getStrengthInfo(formData.confirmPassword);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowTipoDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSelectTipo = (tipo: string) => {
    setFormData(prev => ({ ...prev, tipo_comercio: tipo, department: tipo }));
    setShowTipoDropdown(false);
    if (error) setError('');
  };

  const filteredTipos = TIPOS_COMERCIO.filter(t => 
    t.toLowerCase().includes(formData.tipo_comercio.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (!formData.tipo_comercio.trim()) {
      setError('Por favor indica tu Tipo de Comercio.');
      return;
    }

    try {
      setLoading(true);
      const fullPhone = `${formData.prefix} ${formData.phone}`;
      
      const response = await fetch('http://localhost:5001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: fullPhone,
          role: 'Administrador',
          tipo_comercio: formData.tipo_comercio,
          department: formData.tipo_comercio,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }

        setSuccess(`¡Registro exitoso! Bienvenido/a ${data.user?.name || formData.name}. Redirigiendo a tu panel privado...`);
        
        // Redirección automática directa al panel del administrador
        setTimeout(() => {
          navigate('/panel.admin/');
        }, 1500);
      } else {
        const errorMsg = data.message || data.error || 'Error al registrar el usuario.';
        setError(errorMsg);
      }
    } catch (err) {
      console.error('Error al registrar:', err);
      setError('Error de conexión con el servidor. Verifica tu backend.');
    } finally {
      setLoading(false);
    }
  };

  // Dinámica progresiva de campos
  const showStep2 = formData.name.trim().length > 0 && formData.email.trim().length > 0;
  const showStep3 = showStep2 && formData.phone.trim().length > 0 && formData.role.trim().length > 0 && formData.tipo_comercio.trim().length > 0;

  return (
    <div className="registro-container">
      <aside className="registro-sidebar">
        <div className="sidebar-content">
          <div className="brand">
            <Shield className="brand-icon" size={24} />
            <span className="brand-text">SENTRY CORE</span>
          </div>
          
          <div className="portal-badge">PORTAL DE CONTROL</div>
          
          <h1 className="sidebar-title">Panel de Administración</h1>
          
          <p className="sidebar-desc">
            Gestiona tu plataforma de forma segura y eficiente. <br/><br/>
            Configura tu cuenta con el máximo nivel de protección de datos empresarial.
          </p>

          <div className="security-features">
            <div className="feature">
              <Server size={18} />
              <span>Infraestructura Dedicada</span>
            </div>
            <div className="feature">
              <Activity size={18} />
              <span>Monitoreo 24/7</span>
            </div>
            <div className="feature">
              <Users size={18} />
              <span>Control de Accesos</span>
            </div>
          </div>

          <div className="encryption-badge">
            <div className="shield-glow">
              <svg width="200" height="100" viewBox="0 0 200 100" className="glow-effect">
                <ellipse cx="100" cy="50" rx="80" ry="30" fill="url(#glowGradient)" />
                <circle cx="20" cy="20" r="2" fill="#3b82f6" opacity="0.5"/>
                <circle cx="80" cy="45" r="3" fill="#3b82f6" opacity="0.8"/>
                <circle cx="120" cy="30" r="2" fill="#3b82f6" opacity="0.6"/>
                <circle cx="180" cy="60" r="2" fill="#3b82f6" opacity="0.4"/>
                <circle cx="50" cy="80" r="2" fill="#3b82f6" opacity="0.5"/>
                <circle cx="90" cy="55" r="3" fill="#3b82f6" opacity="0.9"/>
                <circle cx="130" cy="70" r="2" fill="#3b82f6" opacity="0.5"/>
                
                <defs>
                  <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(59, 130, 246, 0.15)" />
                    <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
            <div className="lock-circle">
              <Lock size={28} />
            </div>
            <div className="encryption-text">
              <CheckCircle size={14} className="check" />
              <span>Encriptación AES-256 Activa</span>
            </div>
          </div>

          <footer className="sidebar-footer">
            <span>v2.8.4 Enterprise</span>
            <span>Soporte TI 24/7</span>
          </footer>
        </div>
      </aside>

      <main className="registro-main">
        <div className="registro-form-container">
          {success ? (
            <div style={{
              textAlign: 'center',
              padding: '50px 30px',
              backgroundColor: '#f0fdf4',
              borderRadius: '16px',
              border: '1px solid #bbf7d0',
              boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.1)',
              animation: 'fadeIn 0.5s ease-in-out'
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: '#dcfce7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <Sparkles size={36} color="#16a34a" />
              </div>
              <h2 style={{ color: '#14532d', marginBottom: '12px', fontSize: '24px', fontWeight: 700 }}>¡Registro Exitoso!</h2>
              <p style={{ color: '#166534', marginBottom: '24px', fontSize: '1.05rem', lineHeight: '1.6' }}>{success}</p>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 20px',
                backgroundColor: '#16a34a',
                color: 'white',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem'
              }}>
                <span>Ingresando al Panel</span>
                <div className="spinner-white" style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
              </div>
            </div>
          ) : (
            <>
              <h2 className="title-serenzia">SERENZIA ADMIN</h2>
              <p className="subtitle">Completa el formulario paso a paso para configurar tu acceso.</p>

              <form onSubmit={handleSubmit}>
                {error && (
                  <div style={{
                    color: '#991b1b',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    fontSize: '0.92rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#dc2626' }}></div>
                    <span>{error}</span>
                  </div>
                )}

                <div className="form-group" style={{ transition: 'all 0.3s ease' }}>
                  <label className="form-label">Nombre Completo / Nombre Empresa <span className="required">*</span></label>
                  <input 
                    type="text" 
                    name="name" 
                    value={formData.name} 
                    onChange={handleChange} 
                    className="input-field" 
                    placeholder="Ej. Alejandro Fernández o Serenzia Store S.A.S." 
                    required 
                  />
                </div>

                <div className="form-group" style={{ transition: 'all 0.3s ease' }}>
                  <label className="form-label">Correo Electrónico Corporativo <span className="required">*</span></label>
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    className="input-field" 
                    placeholder="alejandro@empresa.com" 
                    required 
                  />
                </div>

                {showStep2 && (
                  <div style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Teléfono <span className="required">*</span></label>
                        <div className="phone-input-group">
                          <select name="prefix" value={formData.prefix} onChange={handleChange} className="input-field phone-prefix">
                            <option value="+34">+34</option>
                            <option value="+52">+52</option>
                            <option value="+57">+57</option>
                          </select>
                          <input 
                            type="tel" 
                            name="phone" 
                            value={formData.phone} 
                            onChange={handleChange} 
                            className="input-field" 
                            placeholder="320 365 2091" 
                            required 
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Cargo / Rol <span className="required">*</span></label>
                        <select name="role" value={formData.role} onChange={handleChange} className="input-field" required>
                          <option value="Administrador">Administrador</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group" ref={dropdownRef} style={{ position: 'relative' }}>
                      <label className="form-label">Tipo de Comercio <span className="required">*</span></label>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <Store size={18} style={{ position: 'absolute', left: '14px', color: '#64748b', pointerEvents: 'none' }} />
                        <input 
                          type="text" 
                          name="tipo_comercio" 
                          value={formData.tipo_comercio} 
                          onChange={(e) => {
                            handleChange(e);
                            setShowTipoDropdown(true);
                          }}
                          onFocus={() => setShowTipoDropdown(true)}
                          className="input-field" 
                          placeholder="Digita o selecciona: Restaurante, Joyería, Almacén de ropa..." 
                          style={{ paddingLeft: '42px', paddingRight: '40px' }}
                          autoComplete="off"
                          required 
                        />
                        <button
                          type="button"
                          onClick={() => setShowTipoDropdown(!showTipoDropdown)}
                          style={{
                            position: 'absolute',
                            right: '12px',
                            background: 'none',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px'
                          }}
                        >
                          <ChevronDown size={18} />
                        </button>
                      </div>

                      {showTipoDropdown && (
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          backgroundColor: '#ffffff',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
                          maxHeight: '220px',
                          overflowY: 'auto',
                          zIndex: 50,
                          marginTop: '4px'
                        }}>
                          {filteredTipos.length > 0 ? (
                            filteredTipos.map((tipo) => (
                              <div
                                key={tipo}
                                onClick={() => handleSelectTipo(tipo)}
                                style={{
                                  padding: '10px 16px',
                                  cursor: 'pointer',
                                  fontSize: '0.9rem',
                                  color: '#1e293b',
                                  transition: 'background-color 0.15s ease',
                                  backgroundColor: formData.tipo_comercio === tipo ? '#eff6ff' : 'transparent',
                                  fontWeight: formData.tipo_comercio === tipo ? 600 : 400
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = formData.tipo_comercio === tipo ? '#eff6ff' : 'transparent')}
                              >
                                {tipo}
                              </div>
                            ))
                          ) : (
                            <div
                              onClick={() => {
                                handleSelectTipo(formData.tipo_comercio);
                              }}
                              style={{
                                padding: '12px 16px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                color: '#2563eb',
                                backgroundColor: '#f8fafc'
                              }}
                            >
                              + Usar: <strong>"{formData.tipo_comercio}"</strong>
                            </div>
                          )}
                        </div>
                      )}
                      <small style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '4px', display: 'block' }}>
                        Digita o selecciona el tipo de negocio que verán tus clientes.
                      </small>
                    </div>
                  </div>
                )}

                {showStep3 && (
                  <div style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
                    <div className="form-group">
                      <label className="form-label">Contraseña <span className="required">*</span></label>
                      <div className="input-wrapper">
                        <input 
                          type={showPassword ? "text" : "password"} 
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className="input-field" 
                          placeholder="••••••••••••" 
                          required
                        />
                        <button 
                          type="button" 
                          className="password-toggle"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <div className="password-strength">
                        {[0, 1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className="strength-bar"
                            style={{
                              backgroundColor: idx < passStrength.barsFilled ? passStrength.color : '#e2e8f0'
                            }}
                          />
                        ))}
                      </div>
                      <div className="strength-text" style={{ color: passStrength.textColor }}>
                        {passStrength.level === 0 && <span style={{ color: '#94a3b8' }}>Ingresa al menos 8 caracteres</span>}
                        {passStrength.level === 1 && <><AlertTriangle size={13} /> {passStrength.text}</>}
                        {passStrength.level === 2 && <><Shield size={13} /> {passStrength.text}</>}
                        {passStrength.level === 3 && <><CheckCircle size={13} /> {passStrength.text}</>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Confirmar Contraseña <span className="required">*</span></label>
                      <div className="input-wrapper">
                        <input 
                          type={showConfirmPassword ? "text" : "password"} 
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="input-field" 
                          placeholder="••••••••••••" 
                          required
                        />
                        <button 
                          type="button" 
                          className="password-toggle"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <div className="password-strength">
                        {[0, 1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className="strength-bar"
                            style={{
                              backgroundColor: idx < confirmStrength.barsFilled ? confirmStrength.color : '#e2e8f0'
                            }}
                          />
                        ))}
                      </div>
                      <div className="strength-text" style={{ color: confirmStrength.textColor }}>
                        {confirmStrength.level === 0 && <span style={{ color: '#94a3b8' }}>Confirma tu contraseña</span>}
                        {confirmStrength.level === 1 && (
                          <>
                            <AlertTriangle size={13} /> 
                            {confirmStrength.text}
                            {formData.confirmPassword && formData.password && formData.confirmPassword !== formData.password && (
                              <span style={{ color: '#ef4444', marginLeft: '6px' }}>· No coincide</span>
                            )}
                          </>
                        )}
                        {confirmStrength.level === 2 && (
                          <>
                            <Shield size={13} /> 
                            {confirmStrength.text}
                            {formData.confirmPassword === formData.password ? (
                              <span style={{ color: '#10b981', marginLeft: '6px', fontWeight: 600 }}>· Coincide con la contraseña</span>
                            ) : (
                              <span style={{ color: '#ef4444', marginLeft: '6px' }}>· No coincide</span>
                            )}
                          </>
                        )}
                        {confirmStrength.level === 3 && (
                          <>
                            <CheckCircle size={13} /> 
                            {confirmStrength.text}
                            {formData.confirmPassword === formData.password ? (
                              <span style={{ color: '#10b981', marginLeft: '6px', fontWeight: 600 }}>· Coincide con la contraseña</span>
                            ) : (
                              <span style={{ color: '#ef4444', marginLeft: '6px' }}>· No coincide</span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="terms-group">
                      <input type="checkbox" id="terms" className="checkbox" defaultChecked required />
                      <label htmlFor="terms" className="terms-text">
                        Acepto los <Link to="#">Términos de Servicio</Link> y la <Link to="#">Política de Privacidad</Link>
                      </label>
                    </div>

                    <button type="submit" className="submit-btn" disabled={loading}>
                      {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
                    </button>
                  </div>
                )}

                <div className="login-link">
                  ¿Ya tienes una cuenta? <Link to="/InicioSesion/">Inicia Sesión</Link>
                </div>
              </form>

              <footer className="main-footer">
                <Lock size={14} /> Conexión segura - Datos encriptados
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}