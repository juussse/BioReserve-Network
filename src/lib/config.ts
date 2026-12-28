/** Direcciones oficiales. Si la página cambia de dominio, se actualiza solo aquí. */
export const SITIO = 'https://www.bioreservesnetwork.org';
export const BLOG_RSS = `${SITIO}/blog-feed.xml`;
/** Anuncio de las cabañas en Airbnb. Mientras esté vacío, el botón avisa que el enlace llegará pronto. */
export const AIRBNB = '';
export const DONAR = 'https://www.paypal.com/donate/?hosted_button_id=3PFGBN2Z2H3DU';

/**
 * Marcar puntos del mapa y exportarlos. Es una herramienta interna: la versión para las tiendas
 * la apaga con EXPO_PUBLIC_REGISTRO=no (perfil "production" de eas.json).
 */
export const REGISTRO_ACTIVO = process.env.EXPO_PUBLIC_REGISTRO !== 'no';

export const MAX_ENTRADAS = 60;
export const REFRESCO_MS = 30 * 60 * 1000;
