import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const workerSource = fs.readdirSync(path.join(root, 'worker', 'src'))
  .filter((file) => file.endsWith('.ts'))
  .map((file) => fs.readFileSync(path.join(root, 'worker', 'src', file), 'utf8'))
  .join('\n');

describe('S5-B — guardas estáticas de segurança do Worker', () => {
  it('não contém credenciais privadas, valores de token ou logging de requisições', () => {
    assert.doesNotMatch(workerSource, /BEGIN (RSA|EC|OPENSSH|DSA) PRIVATE KEY/);
    assert.doesNotMatch(workerSource, /AKIA[0-9A-Z]{16}/);
    assert.doesNotMatch(workerSource, /console\.(log|info|warn|error)\s*\(/);
    assert.doesNotMatch(workerSource, /Authorization[^\n]{0,80}(console|log)/i);
  });

  it('não oferece listagem pública nem binding remoto no modelo local', () => {
    assert.doesNotMatch(workerSource, /\.list\s*\(/);
    const config = fs.readFileSync(path.join(root, 'worker', 'wrangler.example.toml'), 'utf8');
    assert.doesNotMatch(config, /remote\s*=\s*true/);
    assert.match(config, /MEDIA_API_ENABLED\s*=\s*"false"/);
    assert.match(config, /bucket_name\s*=\s*"lodiadvocacia-media-local"/);
  });

  it('mantém CORS por allowlist e visibilidade por metadado do objeto', () => {
    assert.doesNotMatch(workerSource, /Access-Control-Allow-Origin['"]?\s*:\s*['"]\*['"]/);
    assert.match(workerSource, /visibility/);
    assert.match(workerSource, /public-authorized/);
  });

  it('mantém o Worker independente de APIs Node.js em runtime', () => {
    assert.doesNotMatch(workerSource, /from\s+['"]node:/);
    assert.doesNotMatch(workerSource, /\b(process|Buffer|require)\b/);
  });

  it('isola a configuração local da configuração de produção', () => {
    const localConfig = fs.readFileSync(path.join(root, 'worker', 'wrangler.example.toml'), 'utf8');
    const productionConfig = fs.readFileSync(path.join(root, 'worker', 'wrangler.production.toml'), 'utf8');
    assert.match(localConfig, /MEDIA_API_ENABLED\s*=\s*"false"/);
    assert.match(localConfig, /bucket_name\s*=\s*"lodiadvocacia-media-local"/);
    assert.doesNotMatch(localConfig, /lodiadvocacia-media"/);
    assert.match(productionConfig, /workers_dev\s*=\s*false/);
    assert.match(productionConfig, /preview_urls\s*=\s*false/);
    assert.match(productionConfig, /MEDIA_API_ENABLED\s*=\s*"true"/);
    assert.match(productionConfig, /ALLOWED_ORIGINS\s*=\s*"https:\/\/lodiadvocacia\.com\.br,https:\/\/www\.lodiadvocacia\.com\.br"/);
    assert.match(productionConfig, /pattern\s*=\s*"media\.lodiadvocacia\.com\.br"/);
    assert.match(productionConfig, /custom_domain\s*=\s*true/);
    assert.match(productionConfig, /bucket_name\s*=\s*"lodiadvocacia-media"/);
  });
});
