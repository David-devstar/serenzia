import React, { useState } from 'react';
import { Mail, Shield, CheckCircle2, Lock, ArrowRight, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './recuperacioncontraseña.css';

export default function RecuperacionContrasena() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const navigate = useNavigate();

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:5001/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
      } else {
        setErrorMsg(data.message || 'Error al solicitar código');
      }
    } catch (err) {
      setErrorMsg('Error de red al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:5001/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo: code })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(3);
      } else {
        setErrorMsg(data.message || 'Código inválido');
      }
    } catch (err) {
      setErrorMsg('Error de red al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden');
      return;
    }
    
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:5001/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo: code, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Contraseña actualizada exitosamente');
        setTimeout(() => {
          navigate('/InicioSesion/');
        }, 3000);
      } else {
        setErrorMsg(data.message || 'Error al actualizar contraseña');
      }
    } catch (err) {
      setErrorMsg('Error de red al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="recovery-split-container">
      {/* Panel Izquierdo */}
      <div className="recovery-left-panel">
        <div className="left-panel-content">
          <div className="recovery-brand-header">
            <div className="brand-logo-icon">
              <div className="logo-bars">
                <span></span><span></span><span></span>
              </div>
            </div>
            <div className="brand-text">
              <h2>Serenzia</h2>
              <span>SISTEMA DE GESTIÓN</span>
            </div>
          </div>

          <div className="recovery-hero-content">
            <div className="icon-wrapper">
              <Mail size={28} color="#60a5fa" />
            </div>
            <h1>Recupera tu acceso</h1>
            <p>
              Ingresa tu correo registrado y te enviaremos un código de verificación para restablecer tu contraseña de forma segura.
            </p>

            <div className="spam-alert">
              <Mail size={18} className="spam-icon" />
              <span>Revisa también tu carpeta de spam si no ves el correo.</span>
            </div>

            <div className="step-indicator-container">
              <div className="step-bars">
                <div className={`step-bar ${step >= 1 ? 'active' : ''}`}></div>
                <div className={`step-bar ${step >= 2 ? 'active' : ''}`}></div>
                <div className={`step-bar ${step >= 3 ? 'active' : ''}`}></div>
              </div>
              <span className="step-text">Paso {step} de 3</span>
            </div>
          </div>

          <div className="security-section">
            <span className="security-title">SEGURIDAD</span>
            <div className="security-pills">
              <div className="security-pill">
                <CheckCircle2 size={14} color="#10b981" /> Cifrado SSL
              </div>
              <div className="security-pill">
                <Shield size={14} color="#10b981" /> 2FA activo
              </div>
              <div className="security-pill">
                <CheckCircle2 size={14} color="#10b981" /> GDPR
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panel Derecho */}
      <div className="recovery-right-panel">
        <div className="recovery-form-container">
          
          {errorMsg && (
            <div className="alert-message error">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="alert-message success">
              <CheckCircle2 size={20} />
              <span>{successMsg}</span>
              <p>Redirigiendo al inicio de sesión...</p>
            </div>
          )}

          {!successMsg && step === 1 && (
            <form onSubmit={handleRequestCode} className="fade-in">
              <div className="form-header">
                <span className="pre-title">RECUPERAR CONTRASEÑA</span>
                <h2>¿Olvidaste tu contraseña?</h2>
                <p>Ingresa el correo asociado a tu cuenta y te enviaremos un código de verificación.</p>
              </div>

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
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button type="submit" className={`btn-primary ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                {isLoading ? <div className="spinner"></div> : (
                  <>
                    <span>Enviar código de verificación</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="form-footer-link">
                ¿Ya la recordaste? <span className="link-text" onClick={() => navigate('/InicioSesion/')}>Iniciar sesión</span>
              </div>
            </form>
          )}

          {!successMsg && step === 2 && (
            <form onSubmit={handleVerifyCode} className="fade-in">
              <div className="form-header">
                <span className="pre-title">CÓDIGO DE VERIFICACIÓN</span>
                <h2>Revisa tu correo</h2>
                <p>Ingresa el código de 6 dígitos que enviamos a <strong>{email}</strong>.</p>
              </div>

              <div className="form-group">
                <label htmlFor="code">CÓDIGO DE 6 DÍGITOS</label>
                <input 
                  type="text" 
                  id="code"
                  placeholder="Ej: 123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="code-input"
                  maxLength={6}
                  required 
                  disabled={isLoading}
                />
              </div>

              <button type="submit" className={`btn-primary ${isLoading ? 'loading' : ''}`} disabled={isLoading || code.length !== 6}>
                {isLoading ? <div className="spinner"></div> : (
                  <>
                    <span>Verificar código</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="form-footer-link">
                <span className="link-text" onClick={() => setStep(1)}><ArrowLeft size={16} style={{display:'inline', verticalAlign:'middle', marginRight:'4px'}}/> Volver atrás</span>
              </div>
            </form>
          )}

          {!successMsg && step === 3 && (
            <form onSubmit={handleResetPassword} className="fade-in">
              <div className="form-header">
                <span className="pre-title">NUEVA CONTRASEÑA</span>
                <h2>Crea tu nueva contraseña</h2>
                <p>Por favor, ingresa una contraseña segura para tu cuenta.</p>
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">NUEVA CONTRASEÑA</label>
                <div className="input-with-icon">
                  <Lock className="icon-left" size={18} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    id="newPassword"
                    placeholder="Mínimo 8 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required 
                    disabled={isLoading}
                    minLength={8}
                  />
                  <button type="button" className="icon-right" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">CONFIRMAR CONTRASEÑA</label>
                <div className="input-with-icon">
                  <Lock className="icon-left" size={18} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    id="confirmPassword"
                    placeholder="Repite la contraseña"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required 
                    disabled={isLoading}
                    minLength={8}
                  />
                </div>
              </div>

              <button type="submit" className={`btn-primary ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                {isLoading ? <div className="spinner"></div> : (
                  <>
                    <span>Actualizar contraseña</span>
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
