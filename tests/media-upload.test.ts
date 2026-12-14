import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MEDIA_INPUT_LIMIT_BYTES,
  MEDIA_MAX_OUTPUT_SIDE,
  MEDIA_OUTPUT_LIMIT_BYTES,
  detectInputImageType,
  preserveExternalImageUrl,
} from '../client/src/lib/mediaUpload';

describe('S5-A — preparação de imagens no navegador', () => {
  it('mantém a opção de URL externa sem transformá-la em upload', () => {
    assert.equal(preserveExternalImageUrl('  https://images.example/article.jpg  '), 'https://images.example/article.jpg');
    assert.equal(preserveExternalImageUrl(''), '');
  });

  it('reconhece apenas assinaturas JPEG, PNG e WebP', () => {
    assert.equal(detectInputImageType(new Uint8Array([0xff, 0xd8, 0xff])), 'image/jpeg');
    assert.equal(detectInputImageType(new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52,
      0, 0, 0, 1, 0, 0, 0, 1,
    ])), 'image/png');
    assert.equal(detectInputImageType(new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0, 0, 0, 0,
    ])), 'image/webp');
    assert.throws(() => detectInputImageType(new TextEncoder().encode('<svg></svg>')));
  });

  it('expõe os limites de entrada e saída aprovados para o fluxo local', () => {
    assert.equal(MEDIA_INPUT_LIMIT_BYTES, 10 * 1024 * 1024);
    assert.equal(MEDIA_OUTPUT_LIMIT_BYTES, 1 * 1024 * 1024);
    assert.equal(MEDIA_MAX_OUTPUT_SIDE, 1600);
  });
});
