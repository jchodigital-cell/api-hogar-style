/**
 * src/pages/LoginPage.jsx
 *
 * Pantalla de inicio de sesión. Consume POST /api/auth/login, guarda el token
 * JWT y redirige al dashboard o a la ruta solicitada originalmente.
 */

import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  TrendingUp,
  TriangleAlert,
  UserRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { obtenerMensajeError } from '../config/api';
import { SENA_EVIDENCE } from '../config/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Button from '../components/ui/Button';

const CREDENCIALES_DEMO = [
  { label: 'Administrador', usuario: 'admin', password: 'admin123' },
  { label: 'Vendedor', usuario: 'vendedor1', password: 'vendedor123' }
];

export default function LoginPage() {
  const { login, isAuthenticated, autenticando } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ usuario: '', password: '' });
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [erroresCampo, setErroresCampo] = useState({});

  useDocumentTitle('Iniciar sesión');

  const destino = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    setError('');
  }, [form.usuario, form.password]);

  if (isAuthenticated) {
    return <Navigate to={destino} replace />;
  }

  /**
   * Actualiza un campo del formulario.
   *
   * @param {import('react').ChangeEvent<HTMLInputElement>} event Evento.
   */
  const manejarCambio = (event) => {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
  };

  /** Valida y envía las credenciales. */
  const manejarEnvio = async (event) => {
    event.preventDefault();
    setError('');

    const errores = {};
    if (!form.usuario.trim()) errores.usuario = 'Ingresa tu nombre de usuario.';
    if (!form.password) errores.password = 'Ingresa tu contraseña.';

    setErroresCampo(errores);
    if (Object.keys(errores).length > 0) return;

    try {
      await login(form.usuario.trim(), form.password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(obtenerMensajeError(err, 'No fue posible iniciar sesión.'));
    }
  };

  /**
   * Completa el formulario con las credenciales de demostración.
   *
   * @param {{usuario: string, password: string}} credenciales Credenciales.
   */
  const usarCredencialesDemo = (credenciales) => {
    setForm({ usuario: credenciales.usuario, password: credenciales.password });
    setErroresCampo({});
  };

  return (
    <div className="login-page">
      <section className="login-hero" aria-labelledby="login-hero-title">
        <div className="login-hero__content">
          <span className="login-hero__brand">
            <span className="login-hero__logo" aria-hidden="true">
              HS
            </span>
            Hogar Style
          </span>

          <h1 className="login-hero__title" id="login-hero-title">
            Control total de tu inventario, en un solo lugar.
          </h1>
          <p className="login-hero__description">
            Sistema de gestión de productos, entradas, salidas, alertas de stock mínimo y
            reportes para la miscelánea <strong>Hogar Style</strong>.
          </p>

          <ul className="login-hero__features">
            <li>
              <Boxes size={18} aria-hidden="true" />
              Inventario actualizado en tiempo real
            </li>
            <li>
              <TriangleAlert size={18} aria-hidden="true" />
              Alertas automáticas de stock mínimo
            </li>
            <li>
              <TrendingUp size={18} aria-hidden="true" />
              Reportes para la toma de decisiones
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              Acceso seguro con roles y token JWT
            </li>
          </ul>

          <div className="login-hero__footer">
            <CheckCircle2 size={16} aria-hidden="true" />
            Evidencia {SENA_EVIDENCE} · React JS + API REST + MySQL
          </div>
        </div>

        <div className="login-hero__decoration" aria-hidden="true">
          <span className="login-hero__circle login-hero__circle--one" />
          <span className="login-hero__circle login-hero__circle--two" />
          <span className="login-hero__grid" />
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <header className="login-card__header">
            <span className="login-card__eyebrow">Bienvenido de nuevo</span>
            <h2 className="login-card__title">Inicia sesión en Hogar Style</h2>
            <p className="login-card__subtitle">
              Ingresa con las credenciales asignadas por el administrador del sistema.
            </p>
          </header>

          {error && (
            <div className="alert alert--danger" role="alert">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={manejarEnvio} noValidate>
            <div className={`form-field ${erroresCampo.usuario ? 'has-error' : ''}`.trim()}>
              <label className="form-field__label" htmlFor="usuario">
                Usuario
                <span className="form-field__required" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon">
                <span className="input-wrap__icon" aria-hidden="true">
                  <UserRound size={17} />
                </span>
                <input
                  id="usuario"
                  name="usuario"
                  className={`input ${erroresCampo.usuario ? 'is-invalid' : ''}`.trim()}
                  type="text"
                  autoComplete="username"
                  placeholder="Ej. admin"
                  value={form.usuario}
                  onChange={manejarCambio}
                  autoFocus
                />
              </div>
              {erroresCampo.usuario && <p className="form-field__error">{erroresCampo.usuario}</p>}
            </div>

            <div className={`form-field ${erroresCampo.password ? 'has-error' : ''}`.trim()}>
              <label className="form-field__label" htmlFor="password">
                Contraseña
                <span className="form-field__required" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon input-wrap--action">
                <span className="input-wrap__icon" aria-hidden="true">
                  <LockKeyhole size={17} />
                </span>
                <input
                  id="password"
                  name="password"
                  className={`input ${erroresCampo.password ? 'is-invalid' : ''}`.trim()}
                  type={mostrarPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={manejarCambio}
                />
                <button
                  type="button"
                  className="input-wrap__action"
                  onClick={() => setMostrarPassword((visible) => !visible)}
                  aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {erroresCampo.password && <p className="form-field__error">{erroresCampo.password}</p>}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={autenticando}
              iconRight={ArrowRight}
              fullWidth
            >
              Ingresar al sistema
            </Button>
          </form>

          <div className="login-demo">
            <p className="login-demo__label">Credenciales de demostración</p>
            <div className="login-demo__buttons">
              {CREDENCIALES_DEMO.map((credencial) => (
                <button
                  key={credencial.usuario}
                  type="button"
                  className="login-demo__button"
                  onClick={() => usarCredencialesDemo(credencial)}
                >
                  <strong>{credencial.label}</strong>
                  <span>
                    {credencial.usuario} / {credencial.password}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="login-card__legal">
            © {new Date().getFullYear()} Miscelánea Hogar Style · Proyecto formativo SENA
          </p>
        </div>
      </section>
    </div>
  );
}
