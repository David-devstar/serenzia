import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import './editarEmpresa.css';

const STUDIO_LAUNCH_DURATION_MS = 1250;

export default function EditarEmpresa() {
  const navigate = useNavigate();
  const [isLaunching, setIsLaunching] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpenStudio = () => {
    if (isLaunching) return;
    setIsLaunching(true);

    timerRef.current = window.setTimeout(() => {
      navigate('/studio/');
    }, STUDIO_LAUNCH_DURATION_MS);
  };

  return (
    <section className="editar-empresa-container" aria-label="Editar Empresa">
      <div className="editar-empresa-header">
        <div>
          <h2 className="editar-empresa-title">Editar Empresa</h2>
          <p className="editar-empresa-subtitle">
            Administración e identidad corporativa de tu negocio
          </p>
        </div>
      </div>

      <div className="studio-notice-wrapper">
        <div className="studio-notice-card" role="status">
          <div className="studio-notice-accent" aria-hidden="true" />

          <div className="studio-notice-header">
            <div className="studio-notice-icon-box">
              <Building2 size={26} />
            </div>
            <button
              type="button"
              className={`studio-notice-badge ${isLaunching ? 'is-loading' : ''}`}
              onClick={handleOpenStudio}
              disabled={isLaunching}
              aria-busy={isLaunching}
              aria-label="Ingresar a Serenzia Studio"
            >
              <span className="studio-badge-progress" aria-hidden="true" />
              <span className="studio-badge-content">
                <Sparkles size={14} className="studio-badge-sparkle" />
                <span>{isLaunching ? 'Abriendo Serenzia Studio...' : 'Serenzia Studio'}</span>
                <ArrowRight size={13} className="studio-badge-arrow" />
              </span>
            </button>
          </div>

          <div className="studio-notice-body">
            <h3>Ingresar a Serenzia Studio</h3>
            <p>
              La configuración avanzada, identidad visual y edición general de la
              empresa se gestionan directamente desde{' '}
              <strong>Serenzia Studio</strong>. Por favor, accede a esa
              plataforma para realizar actualizaciones corporativas.
            </p>
          </div>

          <div className="studio-notice-footer">
            <div className="studio-notice-meta">
              <ShieldCheck size={16} />
              <span>Entorno centralizado de gestión empresarial</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
