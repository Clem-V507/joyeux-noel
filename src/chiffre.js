// Chiffrement AES-GCM. La clé voyage dans le lien, après « #cle= » : le navigateur ne l'envoie jamais au serveur.
const b64 = (o) => { let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); };
const octets = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
const importer = (cle, usage) => crypto.subtle.importKey('raw', octets(cle), 'AES-GCM', false, [usage]);

export const nouvelleCle = () => b64(crypto.getRandomValues(new Uint8Array(16))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function chiffrer(objet, cle) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const clair = new TextEncoder().encode(JSON.stringify(objet));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importer(cle, 'encrypt'), clair);
  return { iv: b64(iv), data: b64(new Uint8Array(data)) };
}
export async function dechiffrer({ iv, data }, cle) {
  const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: octets(iv) }, await importer(cle, 'decrypt'), octets(data));
  return JSON.parse(new TextDecoder().decode(clair));
}
