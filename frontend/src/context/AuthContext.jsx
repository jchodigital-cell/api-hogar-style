/**
 * src/context/AuthContext.jsx
 *
 * Contexto global de autenticación. Administra el usuario y el token JWT,
 * los persiste en localStorage y expone helpers de permisos por rol.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../config/constants';
import { tokenExpirado } from '../utils/jwt';
import { tienePermiso } from '../config/permissions';

const AuthContext = createContext(null);

/**
 * Recupera la sesión guardada validando la expiración del token.
 *
 * @returns {{user: object|null, token: string|null}} Sesión inicial.
 */
function obtenerSesionInicial() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const userJson = localStorage.getItem(USER_STORAGE_KEY);

  if (!token || !userJson || tokenExpirado(token)) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { user: null, token: null };
  }

  try {
    return { user: JSON.parse(userJson), token };
  } catch {
    return { user: null, token: null };
  }
}

/**
 * Proveedor de autenticación para toda la aplicación.
 */
export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(obtenerSesionInicial);
  const [autenticando, setAutenticando] = useState(false);

  /**
   * Inicia sesión contra la API y almacena la sesión.
   *
   * @param {string} usuario Nombre de usuario.
   * @param {string} password Contraseña.
   * @returns {Promise<object>} Usuario autenticado.
   */
  const login = useCallback(async (usuario, password) => {
    setAutenticando(true);
    try {
      const respuesta = await authService.iniciarSesion({ usuario, password });
      const datos = respuesta.datos;
      const usuarioSesion = {
        id: datos.id,
        nombre: datos.nombre,
        usuario: datos.usuario,
        rol: datos.rol,
        expira_en: datos.expira_en
      };

      localStorage.setItem(TOKEN_STORAGE_KEY, datos.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuarioSesion));
      setSesion({ user: usuarioSesion, token: datos.token });

      return usuarioSesion;
    } finally {
      setAutenticando(false);
    }
  }, []);

  /** Cierra la sesión y elimina los datos almacenados. */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setSesion({ user: null, token: null });
  }, []);

  // El interceptor de Axios emite este evento cuando el token ya no es válido.
  useEffect(() => {
    const manejarSesionExpirada = () => {
      setSesion({ user: null, token: null });
    };

    window.addEventListener('hogarstyle:unauthorized', manejarSesionExpirada);
    return () => window.removeEventListener('hogarstyle:unauthorized', manejarSesionExpirada);
  }, []);

  const value = useMemo(
    () => ({
      user: sesion.user,
      token: sesion.token,
      autenticando,
      isAuthenticated: Boolean(sesion.user && sesion.token),
      login,
      logout,
      /** Comprueba un permiso del usuario actual. */
      can: (permiso) => (sesion.user ? tienePermiso(sesion.user.rol, permiso) : false),
      /** Comprueba si el usuario tiene uno de los roles indicados. */
      hasRole: (...roles) => (sesion.user ? roles.includes(sesion.user.rol) : false)
    }),
    [sesion, autenticando, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook de acceso al contexto de autenticación.
 *
 * @returns {object} Contexto de autenticación.
 */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  }
  return contexto;
}
