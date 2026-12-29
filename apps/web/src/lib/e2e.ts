const databaseName = "fieldnotes-private-vault";
const storeName = "keys";
const keyName = "research-note-key";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) {
        request.result.createObjectStore(storeName);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("The private vault could not be opened."));
  });
}

async function readKey(): Promise<CryptoKey | null> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readonly");
    const request = transaction.objectStore(storeName).get(keyName);
    request.onsuccess = () => resolve((request.result as CryptoKey | undefined) || null);
    request.onerror = () => reject(request.error || new Error("The private key could not be read."));
  });
}

async function writeKey(key: CryptoKey): Promise<void> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite");
    transaction.objectStore(storeName).put(key, keyName);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("The private key could not be stored."));
  });
}

export async function ensurePrivateKey(): Promise<CryptoKey> {
  const existing = await readKey();
  if (existing) return existing;
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  await writeKey(key);
  return key;
}

export async function encryptPrivateText(plaintext: string): Promise<{ ciphertext: string; nonce: string }> {
  const key = await ensurePrivateKey();
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const bytes = new Uint8Array(new TextEncoder().encode(plaintext));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, bytes);
  return {
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
    nonce: bytesToBase64(nonce)
  };
}

export async function decryptPrivateText(ciphertext: string, nonceBase64: string): Promise<string> {
  const key = await ensurePrivateKey();
  const encrypted = new Uint8Array(base64ToBytes(ciphertext));
  const nonce = new Uint8Array(base64ToBytes(nonceBase64));
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce },
    key,
    encrypted
  );
  return new TextDecoder().decode(decrypted);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export async function exportPrivateKeyBackup(passphrase: string): Promise<string> {
  if (passphrase.length < 12) throw new Error("Use a recovery passphrase of at least 12 characters.");
  const key = await ensurePrivateKey();
  const raw = await crypto.subtle.exportKey("raw", key);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const wrappingKey = await deriveWrappingKey(passphrase, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce },
    wrappingKey,
    raw
  );
  const payload = JSON.stringify({
    version: 1,
    algorithm: "AES-256-GCM",
    kdf: "PBKDF2-SHA256",
    iterations: 250000,
    salt: bytesToBase64(salt),
    nonce: bytesToBase64(nonce),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext))
  });
  return `FIELDNOTES-PRIVATE-KEY:${btoa(payload)}`;
}

export async function importPrivateKeyBackup(backup: string): Promise<void> {
  const passphrase = window.prompt("Enter your recovery passphrase");
  if (!passphrase) throw new Error("Recovery passphrase is required.");
  if (!backup.startsWith("FIELDNOTES-PRIVATE-KEY:")) throw new Error("This is not a FIELDNOTES private-key backup.");
  const payload = JSON.parse(atob(backup.slice("FIELDNOTES-PRIVATE-KEY:".length))) as {
    version: number;
    algorithm: string;
    kdf: string;
    iterations: number;
    salt: string;
    nonce: string;
    ciphertext: string;
  };
  if (payload.version !== 1 || payload.algorithm !== "AES-256-GCM" || payload.kdf !== "PBKDF2-SHA256") {
    throw new Error("This private-key backup format is not supported.");
  }
  if (payload.iterations !== 250000) throw new Error("This private-key backup uses an unsupported KDF.");
  const salt = new Uint8Array(base64ToBytes(payload.salt));
  const nonce = new Uint8Array(base64ToBytes(payload.nonce));
  const wrappingKey = await deriveWrappingKey(passphrase, salt);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce },
    wrappingKey,
    new Uint8Array(base64ToBytes(payload.ciphertext))
  );
  const key = await crypto.subtle.importKey(
    "raw",
    plaintext,
    { name: "AES-GCM" },
    true,
    ["encrypt", "decrypt"]
  );
  await writeKey(key);
}

async function deriveWrappingKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const saltBuffer = new Uint8Array(salt.byteLength);
  saltBuffer.set(salt);
  const passphraseKey = await crypto.subtle.importKey(
    "raw",
    new Uint8Array(new TextEncoder().encode(passphrase)),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: 250000,
      hash: "SHA-256"
    },
    passphraseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
