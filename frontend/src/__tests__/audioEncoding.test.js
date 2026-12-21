import test from 'node:test';
import assert from 'node:assert/strict';
import { encodePcmWavBase64 } from '../utils/audioEncoding.js';

test('encodes mono PCM WAV at 16 kHz', () => {
  const encoded = encodePcmWavBase64([Float32Array.from([0.1, -0.1, 0.2])], 16000);
  const wav = Buffer.from(encoded, 'base64');

  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 16000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), 6);
});

test('resamples audio and returns an empty result for no samples', () => {
  const encoded = encodePcmWavBase64([new Float32Array(6).fill(0.25)], 48000);
  const wav = Buffer.from(encoded, 'base64');

  assert.equal(wav.readUInt32LE(24), 16000);
  assert.equal(wav.readUInt32LE(40), 4);
  assert.equal(encodePcmWavBase64([], 48000), '');
});
