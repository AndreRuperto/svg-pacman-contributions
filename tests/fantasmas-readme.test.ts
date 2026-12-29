import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { gerarFantasmas } from '../tools/gerar-fantasmas.js';

describe('fantasmas animados do README', () => {
  for (const [arquivo, svg] of Object.entries(gerarFantasmas())) {
    it(`${arquivo} é igual ao desenho do jogo`, () => {
      const salvo = readFileSync(`docs/fantasmas/${arquivo}`, 'utf8').replace(/\r\n/g, '\n');
      expect(salvo, 'Rode: pnpm exec tsx tools/gerar-fantasmas.ts').toBe(svg);
    });
  }
});
