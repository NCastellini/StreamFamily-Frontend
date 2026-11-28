/**
 * Guarda el token de sesión en localStorage. Si el navegador bloquea el
 * almacenamiento (modo privado, cookies deshabilitadas), la sesión queda solo
 * en memoria: funciona en esta pestaña y se pierde al recargar.
 */
const tokenKey = 'streamfamily.auth.token';

let tokenEnMemoria: string | null = null;
let soloMemoria = false;

export function leerToken(): string | null {
  if (soloMemoria) return tokenEnMemoria;
  try {
    return localStorage.getItem(tokenKey);
  } catch {
    soloMemoria = true;
    return tokenEnMemoria;
  }
}

/** Devuelve false si el token no se pudo guardar y quedó solo en memoria. */
export function guardarToken(token: string): boolean {
  try {
    localStorage.setItem(tokenKey, token);
    soloMemoria = false;
    tokenEnMemoria = null;
    return true;
  } catch {
    soloMemoria = true;
    tokenEnMemoria = token;
    return false;
  }
}

export function borrarToken(): void {
  tokenEnMemoria = null;
  try {
    localStorage.removeItem(tokenKey);
    soloMemoria = false;
  } catch {
    // Sin almacenamiento alcanza con olvidar el token en memoria.
    soloMemoria = true;
  }
}

/** Indica si un evento `storage` de otra pestaña cambió el token de sesión. */
export function cambioElToken(event: StorageEvent): boolean {
  if (event.key !== tokenKey && event.key !== null) return false;
  try {
    return event.storageArea === localStorage;
  } catch {
    return false;
  }
}
