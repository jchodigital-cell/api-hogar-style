/**
 * src/pages/SettingsPage.jsx
 *
 * Configuración del sistema y del usuario: estado de la conexión con la API y
 * MySQL, información de la sesión, preferencias visuales y datos del proyecto.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  Info,
  LogOut,
  MonitorCog,
  RotateCcw,
  Server,
  Settings,
  ShieldCheck,
  UserRound,
  WifiOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { verificarEstadoSistema } from '../services/systemService';
import { API_BASE_URL, obtenerMensajeError } from '../config/api';
import {
  APP_NAME,
  APP_VERSION,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  SENA_EVIDENCE
} from '../config/constants';
import { fechaExpiracionToken } from '../utils/jwt';
import { formatDateTime } from '../utils/formatters';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Toggle from '../components/ui/Toggle';
import Avatar from '../components/ui/Avatar';

export default function SettingsPage() {
  const { user, token, logout } = useAuth();
  const { compact, showStockNotifications, setPreference, resetPreferences } = usePreferences();
  const toast = useToast();

  const [estado, setEstado] = useState(null);
  const [verificando, setVerificando] = useState(false);
  const [errorConexion, setErrorConexion] = useState('');
  const [ultimaVerificacion, setUltimaVerificacion] = useState(null);

  useDocumentTitle('Configuración');

  /** Consulta el estado real de la API y de MySQL. */
  const verificarConexion = useCallback(async () => {
    setVerificando(true);
    setErrorConexion('');
    try {
      const respuesta = await verificarEstadoSistema();
      setEstado(respuesta.datos);
      setUltimaVerificacion(new Date());
    } catch (error) {
      setEstado(null);
      setErrorConexion(obtenerMensajeError(error, 'No fue posible verificar la conexión.'));
    } finally {
      setVerificando(false);
    }
  }, []);

  useEffect(() => {
    verificarConexion();
  }, [verificarConexion]);

  const expiracion = token ? fechaExpiracionToken(token) : null;

  return (
    <div className="page">
      <PageHeader
        title="Configuración"
        subtitle="Estado del sistema, sesión actual y preferencias de la interfaz."
        icon={Settings}
      />

      <div className="settings-grid">
        <Card title="Información del sistema" subtitle="Datos de la aplicación y del entorno" className="settings-grid__wide">
          <dl className="info-grid">
            <div>
              <dt>Aplicación</dt>
              <dd>{APP_NAME} · Control de Inventarios</dd>
            </div>
            <div>
              <dt>Versión</dt>
              <dd>v{APP_VERSION}</dd>
            </div>
            <div>
              <dt>Evidencia SENA</dt>
              <dd>{SENA_EVIDENCE}</dd>
            </div>
            <div>
              <dt>Front-End</dt>
              <dd>React JS 18 + Vite + React Router</dd>
            </div>
            <div>
              <dt>Backend</dt>
              <dd>Node.js + Express + JWT</dd>
            </div>
            <div>
              <dt>Base de datos</dt>
              <dd>MySQL / MariaDB (local o nube)</dd>
            </div>
            <div>
              <dt>URL de la API</dt>
              <dd><code>{API_BASE_URL}</code></dd>
            </div>
            <div>
              <dt>Entorno de Vite</dt>
              <dd>{import.meta.env.MODE}</dd>
            </div>
          </dl>

          <div className="settings-note">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>
              El Front-End solo consume la API REST. Las credenciales de MySQL permanecen en el
              archivo <code>.env</code> del backend y nunca se incluyen en el navegador.
            </span>
          </div>
        </Card>

        <Card title="Conexión con el backend" subtitle="Verificación en tiempo real de API y MySQL">
          <div className="connection-status">
            <span className={`connection-status__icon ${estado?.base_datos === 'ok' ? 'is-ok' : 'is-error'}`}>
              {estado?.base_datos === 'ok' ? <Database size={22} /> : <WifiOff size={22} />}
            </span>
            <div>
              <strong>
                {estado?.base_datos === 'ok'
                  ? 'API y base de datos operativas'
                  : errorConexion
                    ? 'Sin conexión con la API'
                    : 'Verificando conexión...'}
              </strong>
              <p>
                {ultimaVerificacion
                  ? `Última verificación: ${formatDateTime(ultimaVerificacion)}`
                  : 'Aún no se ha verificado la conexión.'}
              </p>
            </div>
          </div>

          {estado && (
            <div className="connection-checks">
              <div>
                <span>API REST</span>
                <Badge tone={estado.api === 'ok' ? 'success' : 'danger'} dot>
                  {estado.api === 'ok' ? 'Operativa' : 'Con error'}
                </Badge>
              </div>
              <div>
                <span>MySQL</span>
                <Badge tone={estado.base_datos === 'ok' ? 'success' : 'danger'} dot>
                  {estado.base_datos === 'ok' ? 'Conectado' : 'Sin conexión'}
                </Badge>
              </div>
              <div>
                <span>Entorno</span>
                <Badge tone="info">{estado.entorno}</Badge>
              </div>
            </div>
          )}

          {errorConexion && (
            <div className="alert alert--danger" role="alert">
              <WifiOff size={18} aria-hidden="true" />
              <span>{errorConexion}</span>
            </div>
          )}

          <Button variant="outline" icon={Server} onClick={verificarConexion} loading={verificando}>
            Probar conexión
          </Button>
        </Card>

        <Card title="Sesión actual" subtitle="Datos del usuario autenticado">
          <div className="session-card">
            <Avatar name={user?.nombre || 'Usuario'} size="lg" />
            <div className="session-card__info">
              <strong>{user?.nombre}</strong>
              <span>@{user?.usuario}</span>
              <Badge tone="primary">{ROLE_LABELS[user?.rol] || user?.rol}</Badge>
            </div>
          </div>

          <p className="session-card__description">{ROLE_DESCRIPTIONS[user?.rol]}</p>

          <dl className="info-grid info-grid--single">
            <div>
              <dt>Identificador</dt>
              <dd>#{user?.id}</dd>
            </div>
            <div>
              <dt>Token expira</dt>
              <dd>
                <Clock size={14} aria-hidden="true" /> {expiracion ? formatDateTime(expiracion) : '—'}
              </dd>
            </div>
          </dl>

          <Button variant="danger" icon={LogOut} onClick={logout}>
            Cerrar sesión
          </Button>
        </Card>

        <Card title="Preferencias de la interfaz" subtitle="Se guardan en este navegador" className="settings-grid__wide">
          <div className="preferences-list">
            <Toggle
              id="pref-compact"
              checked={compact}
              onChange={(value) => setPreference('compact', value)}
              label="Modo compacto"
              description="Reduce la altura de las filas y el espaciado de las tablas."
            />
            <Toggle
              id="pref-notifications"
              checked={showStockNotifications}
              onChange={(value) => setPreference('showStockNotifications', value)}
              label="Notificaciones de stock"
              description="Muestra el contador de productos bajo stock mínimo en la barra superior."
            />
          </div>

          <div className="settings-actions">
            <Button
              variant="ghost"
              icon={RotateCcw}
              onClick={() => {
                resetPreferences();
                toast.info('Se restablecieron las preferencias de la interfaz.');
              }}
            >
              Restablecer preferencias
            </Button>
            <span className="settings-actions__note">
              <MonitorCog size={15} aria-hidden="true" />
              Los cambios se aplican de inmediato.
            </span>
          </div>
        </Card>

        <Card title="Acerca de la evidencia" subtitle="Proyecto formativo SENA" className="settings-grid__wide">
          <div className="about-grid">
            <div className="about-grid__item">
              <span className="about-grid__icon"><Info size={18} /></span>
              <div>
                <strong>Código de evidencia</strong>
                <p>{SENA_EVIDENCE} · Componente Front-End con React JS</p>
              </div>
            </div>
            <div className="about-grid__item">
              <span className="about-grid__icon"><BookOpen size={18} /></span>
              <div>
                <strong>Documentación</strong>
                <p>Consulta el informe técnico y el README del proyecto.</p>
              </div>
            </div>
            <div className="about-grid__item">
              <span className="about-grid__icon"><Bell size={18} /></span>
              <div>
                <strong>Módulos implementados</strong>
                <p>Login, dashboard, productos, categorías, inventario, alertas, reportes y usuarios.</p>
              </div>
            </div>
            <div className="about-grid__item">
              <span className="about-grid__icon"><CheckCircle2 size={18} /></span>
              <div>
                <strong>Control de versiones</strong>
                <p>Repositorio Git con commits descriptivos y .gitignore configurado.</p>
              </div>
            </div>
          </div>

          <div className="settings-note">
            <ExternalLink size={16} aria-hidden="true" />
            <span>
              Para ejecutar el proyecto: <code>npm run dev</code> en el backend y en la carpeta{' '}
              <code>frontend</code>. Consulta el informe técnico para el paso a paso completo.
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
