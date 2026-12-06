// Avisos en el móvil (Web Push) para la tarjeta de puntos. Sin servicios externos ni claves que configurar:
// las claves VAPID se crean solas la primera vez y se guardan en la tabla ajustes_fid.
// Funciona en Android (Chrome) y en iPhone si la tarjeta está guardada en la pantalla de inicio (iOS 16.4+).
// No exporta onRequest, así que no crea ninguna ruta pública.

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const unir = (...partes) => { const t = new Uint8Array(partes.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of partes) { t.set(p, i); i += p.length; } return t; };
const txt = (s) => new TextEncoder().encode(s);

let tablaLista = false;
export async function tablaPush(DB) {
  if (tablaLista) return;
  await DB.prepare(`CREATE TABLE IF NOT EXISTS push_subs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, socio_id INTEGER NOT NULL, endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL, auth TEXT NOT NULL, creado TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  await DB.prepare('CREATE INDEX IF NOT EXISTS idx_push_socio ON push_subs(socio_id)').run();
  tablaLista = true;
}

// Claves VAPID (P-256). La pública va al navegador al suscribirse; la privada firma cada envío.
let claves = null;
export async function clavesVapid(DB) {
  if (claves) return claves;
  await DB.prepare(`CREATE TABLE IF NOT EXISTS ajustes_fid (clave TEXT PRIMARY KEY, valor TEXT)`).run();
  let fila = await DB.prepare(`SELECT valor FROM ajustes_fid WHERE clave = 'vapid'`).first();
  if (!fila) {
    const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const jwk = await crypto.subtle.exportKey('jwk', par.privateKey);
    await DB.prepare(`INSERT OR IGNORE INTO ajustes_fid (clave, valor) VALUES ('vapid', ?)`).bind(JSON.stringify(jwk)).run();
    fila = await DB.prepare(`SELECT valor FROM ajustes_fid WHERE clave = 'vapid'`).first(); // por si otra instancia la creó a la vez
  }
  const jwk = JSON.parse(fila.valor);
  const privada = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const publica = b64u(unir(new Uint8Array([4]), deB64u(jwk.x), deB64u(jwk.y)));
  claves = { privada, publica };
  return claves;
}

async function cabeceraVapid(endpoint, k, contacto) {
  const aud = new URL(endpoint).origin;
  const cab = b64u(txt(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const cuerpo = b64u(txt(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contacto })));
  const firma = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privada, txt(cab + '.' + cuerpo));
  return `vapid t=${cab}.${cuerpo}.${b64u(firma)}, k=${k.publica}`;
}

async function hkdf(salt, ikm, info, bytes) {
  const clave = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, clave, bytes * 8));
}

// Cifra el mensaje para una suscripción (RFC 8291, aes128gcm)
export async function cifrar(texto, p256dh, auth) {
  const uaPub = deB64u(p256dh), secreto = deB64u(auth);
  const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const uaClave = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaClave }, par.privateKey, 256));
  const ikm = await hkdf(secreto, ecdh, unir(txt('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, txt('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, txt('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, unir(txt(texto), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return unir(salt, rs, new Uint8Array([asPub.length]), asPub, cifrado);
}

// Manda un aviso a todos los móviles del socio. mensaje = { title, body, url, tag }
// Las suscripciones caducadas (404/410) se borran solas. Nunca lanza error: un aviso que falla no estropea nada.
export async function avisar(DB, socioId, mensaje, contacto = 'https://hanakisushi.com') {
  try {
    await tablaPush(DB);
    const { results } = await DB.prepare('SELECT id, endpoint, p256dh, auth FROM push_subs WHERE socio_id = ?').bind(socioId).all();
    if (!results.length) return 0;
    const k = await clavesVapid(DB);
    const datos = JSON.stringify(mensaje);
    let enviados = 0;
    await Promise.all(results.map(async (s) => {
      try {
        const r = await fetch(s.endpoint, {
          method: 'POST',
          headers: { authorization: await cabeceraVapid(s.endpoint, k, contacto), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' },
          body: await cifrar(datos, s.p256dh, s.auth),
        });
        if (r.status === 404 || r.status === 410) await DB.prepare('DELETE FROM push_subs WHERE id = ?').bind(s.id).run();
        else if (r.ok) enviados++;
        else console.error('push', r.status, (await r.text()).slice(0, 200));
      } catch (e) { console.error('push', e && e.message); }
    }));
    return enviados;
  } catch (e) { console.error('push', e && e.message); return 0; }
}
