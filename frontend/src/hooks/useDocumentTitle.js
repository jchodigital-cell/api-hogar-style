/**
 * src/hooks/useDocumentTitle.js
 *
 * Actualiza el título del documento según la página activa.
 */

import { useEffect } from 'react';
import { APP_NAME } from '../config/constants';

/**
 * @param {string} title Título de la página.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : `${APP_NAME} | Control de Inventarios`;
  }, [title]);
}
