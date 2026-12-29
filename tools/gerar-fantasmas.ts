/**
 * Gera os fantasmas animados da tabela do README, tirados do SVG que o próprio jogo produz.
 *   pnpm exec tsx tools/gerar-fantasmas.ts
 * Grava em docs/fantasmas/<nome>-<claro|escuro>.svg. Rode de novo se o desenho ou as cores mudarem
 * (tests/fantasmas-readme.test.ts falha quando os arquivos ficam para trás).
 */
import { mkdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
import { SVG } from '../src/renderers/svg.js';
import type { ThemeKeys } from '../src/types.js';
import { makeStore, run } from '../tests/helpers.js';

const NOMES = ['blinky', 'pinky', 'inky', 'clyde'] as const;
const TEMAS: Record<string, ThemeKeys> = { claro: 'github', escuro: 'github-dark' };
/** Ordem do olhar: cada direção fica um quarto do ciclo. */
const OLHARES = ['right', 'down', 'left', 'up'] as const;

const ESTILO = `<style>
.f{animation:flutua 1.6s ease-in-out infinite}
.o{opacity:0;animation:olha 4.8s step-end infinite}
.o0{opacity:1}.o1{animation-delay:-3.6s}.o2{animation-delay:-2.4s}.o3{animation-delay:-1.2s}
@keyframes flutua{50%{transform:translateY(-1px)}}
@keyframes olha{0%{opacity:1}25%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.f,.o{animation:none}}
</style>`;

const svgDoJogo = (gameTheme: ThemeKeys) => {
  const store = makeStore({ cells: [[40, 0, 'FIRST_QUARTILE']], config: { gameTheme } });
  run(store, 2);
  return SVG.generateAnimatedSVG(store);
};

/** Corpo (primeiro path) e olhos (os outros) do símbolo que o jogo usa. */
const partes = (svg: string, nome: string, dir: string) => {
  const miolo = svg.match(new RegExp(`<symbol id="ghost-${nome}-${dir}"[^>]*>([\\s\\S]*?)</symbol>`))?.[1];
  const paths = miolo?.match(/<path[^>]*\/>/g);
  if (!paths || paths.length < 2) throw new Error(`Desenho de ${nome} (${dir}) não encontrado no SVG do jogo`);
  return { corpo: paths[0], olhos: paths.slice(1).join('') };
};

/** Nome do arquivo → conteúdo. */
export const gerarFantasmas = (): Record<string, string> => {
  const saida: Record<string, string> = {};
  for (const [modo, tema] of Object.entries(TEMAS)) {
    const jogo = svgDoJogo(tema);
    for (const nome of NOMES) {
      const olhos = OLHARES.map((dir, i) => `<g class="o o${i}">${partes(jogo, nome, dir).olhos}</g>`).join('\n');
      saida[`${nome}-${modo}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 0 18 20" width="72" height="80">
${ESTILO}
<g class="f">
${partes(jogo, nome, 'right').corpo}
${olhos}
</g>
</svg>
`;
    }
  }
  return saida;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pasta = resolve('docs/fantasmas');
  mkdirSync(pasta, { recursive: true });
  for (const [arquivo, svg] of Object.entries(gerarFantasmas())) writeFileSync(resolve(pasta, arquivo), svg);
  console.log(`Fantasmas gravados em ${pasta}`);
}
