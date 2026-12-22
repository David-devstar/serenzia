import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, BarChart2, ShoppingCart, Users, Archive, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    
    try {
      const response = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/panel.admin/');
      } else {
        setErrorMsg(data.message || data.error || 'Credenciales inválidas');
      }
    } catch (error) {
      console.error('Error en fetch login:', error);
      setErrorMsg('Error de red al conectar con el servidor');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-split-container">
      {/* Left Panel: Branding & Info */}
      <div className="login-left-panel">
        <div className="left-panel-content">
          <div className="login-brand-header">
            <div className="brand-logo-icon">
              <BarChart2 size={24} color="white" />
            </div>
            <div className="brand-text">
              <h2>Serenzia</h2>
              <span>SISTEMA DE GESTIÓN</span>
            </div>
          </div>

          <div className="login-hero-text">
            <h1>Gestiona tu negocio<br /><span className="text-blue">con total control</span></h1>
            <p>Accede a ventas, inventario, clientes, pedidos y reportes en tiempo real desde un solo lugar.</p>
          </div>

          <div className="login-stats-grid">
            {/* Stat Card 1 */}
            <div className="stat-card">
              <span className="stat-title">VENTAS DEL MES</span>
              <div className="stat-value">$12.4M COP</div>
              <div className="stat-trend positive">+12.5% vs anterior</div>
              <svg className="stat-chart" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M0,25 Q20,25 30,15 T60,20 T100,5" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            
            {/* Stat Card 2 */}
            <div className="stat-card">
              <span className="stat-title">PEDIDOS ACTIVOS</span>
              <div className="stat-value">284</div>
              <div className="stat-trend positive">+8.3% esta semana</div>
              <svg className="stat-chart" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M0,25 Q15,20 25,22 T50,15 T80,10 T100,5" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Stat Card 3 */}
            <div className="stat-card">
              <span className="stat-title">CLIENTES NUEVOS</span>
              <div className="stat-value">156</div>
              <div className="stat-trend positive">+23.1% este mes</div>
              <svg className="stat-chart" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M0,25 Q30,25 40,20 T70,10 T100,5" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Stat Card 4 */}
            <div className="stat-card">
              <span className="stat-title">PRODUCTOS STOCK</span>
              <div className="stat-value">1,842</div>
              <div className="stat-trend negative">32 bajo mínimo</div>
              <svg className="stat-chart" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M0,5 Q20,10 30,20 T70,25 T100,25" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          <div className="login-modules-section">
            <span className="modules-title">MÓDULOS DISPONIBLES</span>
            <div className="modules-list">
              <div className="module-pill"><ShoppingCart size={14} /> Pedidos</div>
              <div className="module-pill"><Users size={14} /> Clientes</div>
              <div className="module-pill"><Archive size={14} /> Inventario</div>
              <div className="module-pill"><FileText size={14} /> Reportes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Login Form */}
      <div className="login-right-panel">
        <div className="login-form-container">
          <div className="form-header">
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus credenciales para acceder al panel</p>
          </div>

          {errorMsg && (
            <div className="login-error-message" style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem', border: '1px solid #fca5a5' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">CORREO ELECTRÓNICO</label>
              <div className="input-with-icon">
                <Mail className="icon-left" size={18} />
                <input 
                  type="email" 
                  id="email"
                  placeholder="correo@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">CONTRASEÑA</label>
                <span className="forgot-link" style={{cursor: 'pointer'}} onClick={() => navigate('/RecuperarClave/')}>¿Olvidaste tu contraseña?</span>
              </div>
              <div className="input-with-icon">
                <Lock className="icon-left" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  id="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
                <button type="button" className="icon-right toggle-password" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="remember-me">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Recordar mi sesión</label>
            </div>

            <button 
              type="submit" 
              className={`btn-primary ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="spinner"></div>
              ) : (
                <>
                  <span>Ingresar al panel</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="register-prompt">
              ¿No tienes una cuenta? <span className="register-link" onClick={() => navigate('/registro.admin/')}>Regístrate aquí</span>
            </div>
          </form>

          <div className="divider">
            <span>o accede con</span>
          </div>

          <button type="button" className="btn-google">
            <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Continuar con Google</span>
          </button>
        </div>

        <div className="form-footer">
          <p>¿Problemas para acceder? <a href="#">Contactar soporte</a></p>
          <p className="copyright">© 2026 Serenzia · Todos los derechos reservados</p>
        </div>
      </div>
    </div>
  );
}
