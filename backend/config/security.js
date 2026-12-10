const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SECRET_FILE = path.join(__dirname, '..', 'data', '.jwt_secret');
const LEGACY_WEAK_SECRETS = new Set([
  '',
  'dugsi_academy_secret_key_2024',
  'secret',
  'changeme',
]);

let cachedSecret = null;

function getJwtSecret() {
  if (cachedSecret) return cachedSecret;

  const envSecret = (process.env.JWT_SECRET || '').trim();
  if (envSecret && !LEGACY_WEAK_SECRETS.has(envSecret) && envSecret.length >= 32) {
    cachedSecret = envSecret;
    return cachedSecret;
  }

  try {
    const dir = path.dirname(SECRET_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
    cachedSecret = generated;
    return cachedSecret;
  } catch {
    // Ephemeral process secret fallback if filesystem is read-only
    cachedSecret = crypto.randomBytes(48).toString('hex');
    return cachedSecret;
  }
}

module.exports = { getJwtSecret };
