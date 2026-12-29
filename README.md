# SVG Pac-Man Contributions

GitHub Action que transforma seu gráfico de contribuições numa partida animada de Pac-Man, em SVG, para pôr no README do perfil.

**Ranking no ar:** [svg-pacman-ranking.up.railway.app](https://svg-pacman-ranking.up.railway.app)

<picture>
  <img alt="Pac-Man contribution graph"
       src="https://raw.githubusercontent.com/AndreRuperto/AndreRuperto/output/dist/pacman-contribution-graph-dark.svg">
</picture>

**Tecnologias:** TypeScript, Node.js, GitHub Actions, API GraphQL do GitHub, PostgreSQL e Vitest. É uma versão própria do
[Pac-Man Contribution Graph](https://github.com/abozanona/pacman-contribution-graph), de [abozanona](https://github.com/abozanona), com fantasmas
redesenhados, novos temas, estilos de jogo, partida que se repete pela semente e ranking.

## Funcionalidades

- **Integração com GitHub**: Busca automaticamente seus dados de contribuição via API GraphQL
- **Jogabilidade do Pac-Man**: Mecânicas clássicas do Pac-Man onde commits são pontos comestíveis
- **Animação SVG Aprimorada**: Exporta um SVG animado com melhorias visuais e comportamentais
- **GitHub Action**: Fácil de adicionar ao README do seu perfil ou site
- **Múltiplos Temas**: Suporta temas GitHub claro/escuro e GitLab claro/escuro

## Como Usar

### GitHub Action

- O arquivo YAML deve ser criado no caminho .github/workflows/pacman.yml
- Você deve criar uma branch chamada output para o GitHub armazenar os SVGs gerados

```yaml
name: Atualizar Pac-Man Contribution

on:
  schedule:
    - cron: "0 0 * * *"         # Executa diariamente à meia-noite
  workflow_dispatch:            # Permite execução manual

jobs:
  build:
    permissions:
      contents: write
    runs-on: ubuntu-latest
    timeout-minutes: 5

    steps:
      - uses: actions/checkout@v4

      - name: Criar diretório dist
        run: mkdir -p dist

      - name: Gerar gráfico de contribuições estilo Pac-Man
        uses: AndreRuperto/svg-pacman-contributions@main
        with:
          github_user_name: ${{ github.repository_owner }}
          github_token: ${{ secrets.GITHUB_TOKEN }}
          theme: github-dark
          output_directory: dist
          player_style: oportunista

      - name: Publicar SVG na branch output
        uses: crazy-max/ghaction-github-pages@v3.1.0
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## Executar o Workflow Manualmente
Depois de configurar tudo:

- Vá para a aba "Actions" no seu repositório
- Clique em "Atualizar Pac-Man Contribution"
- Clique em "Run workflow" > "Run workflow"

Isso iniciará o processo de geração do SVG e depois você poderá ver a animação funcionando no seu README!
Essa implementação permitirá que seu gráfico de contribuições do Pac-Man seja atualizado automaticamente todos os dias, mantendo-o sempre atual com suas contribuições mais recentes.


## Adicionando o SVG ao README

```markdown
<picture>
  <img alt="Pac-Man contribution graph" src="https://raw.githubusercontent.com/seuusuario/seuusuario/output/nome-do-arquivo-gerado-no-output.svg">
</picture>
```

## Como Funciona

A aplicação usa seus dados de contribuição do GitHub para:

1. Criar uma grade onde cada célula representa um dia de contribuição
2. Utilizar os níveis de intensidade de contribuição fornecidos pela API do GitHub:

- NONE: Dias sem contribuições (espaços vazios no jogo)
- FIRST_QUARTILE: Dias com poucas contribuições (pontos pequenos, 1 ponto no jogo)
- SECOND_QUARTILE: Dias com contribuições moderadas (pontos médios, 2 pontos)
- THIRD_QUARTILE: Dias com muitas contribuições (pontos grandes, 5 pontos)
- FOURTH_QUARTILE: Dias com contribuições excepcionais (power pellets que ativam o modo de comer fantasmas)

Esses níveis são relativos ao padrão de contribuições de cada usuário e calculados automaticamente pelo GitHub, portanto a densidade de elementos no jogo refletirá o perfil único de cada um.

3. Pac-Man navega pela grade com A*, escolhendo o alvo pelo valor dos pontos e pelo perigo previsto de cada fantasma (o peso de cada fator muda conforme o estilo de jogo)
4. Fantasmas perseguem o Pac-Man com comportamentos únicos (como no jogo original); assustados, viram de costas e fogem com um pouco de aleatoriedade
5. **Túneis**: a linha do meio tem saídas nas duas bordas. Pac-Man e fantasmas entram por um lado e saem pelo outro (como no arcade), e as bocas do túnel acendem em ciano quando alguém passa. Dentro do túnel os fantasmas andam mais devagar
6. Toda a jogabilidade é gravada e exportada como um SVG animado

## Opções de Configuração

### Entradas da GitHub Action

| Entrada            | Descrição                                | Padrão         | Valores Possíveis                             |
|--------------------|------------------------------------------|----------------|-----------------------------------------------|
| `github_user_name` | Usuário do GitHub                        | (obrigatório)  | Qualquer nome de usuário válido do GitHub     |
| `github_token`     | Token do GitHub para acesso à API        | (obrigatório)  | `secrets.GITHUB_TOKEN` ou token pessoal com leitura pública |
| `theme`            | Tema de cores                            | `github-dark`  | `github`, `github-dark`, `brasa`, `arcade`, `neon`, `alto-contraste`, `gitlab`, `gitlab-dark` |
| `output_directory` | Pasta de saída dos SVGs                  | `dist`         | Caminho relativo dentro do workspace         |
| `player_style`     | Estilo de jogo do Pac-Man                | `oportunista`  | `oportunista`, `agressivo`, `conservador`     |
| `speed`            | Velocidade da animação                   | `normal`       | `slow` (½×), `normal`, `fast` (2×) ou número entre `0.25` e `3` |

### Opções da biblioteca (`PacmanRenderer`)

| Opção             | Descrição                                 | Padrão         | Valores Possíveis                             |
|-------------------|-------------------------------------------|----------------|-----------------------------------------------|
| `username`        | Nome de usuário do GitHub                 | (obrigatório)  | Qualquer nome de usuário válido do GitHub     |
| `gameTheme`       | Tema de cores                             | `github`       | `github`, `github-dark`, `brasa`, `arcade`, `neon`, `alto-contraste`, `gitlab`, `gitlab-dark` |
| `githubSettings.accessToken` | Token do GitHub para acesso à API | —        | Token pessoal válido (com permissão de leitura pública) |
| `playerStyle`     | Estilo do Pac-Man                         | `oportunista`  | `oportunista`, `agressivo`, `conservador`     |
| `seed`            | Semente da partida                        | usuário + data (UTC) | Qualquer string — a mesma semente gera a mesma partida |
| `animationSpeed`  | Velocidade da animação                    | `normal`       | `'slow'`, `'normal'`, `'fast'` ou um número > 0 |
| `debug`           | Liga logs de diagnóstico da IA            | `false`        | `true`, `false`                               |

## Ranking

Site com o histórico de partidas de cada jogador e o ranking entre todos: **https://svg-pacman-ranking.up.railway.app**

Todo dia, um cron joga a partida de cada jogador sobre o próprio gráfico de contribuições. A semente é `login:data`, então ninguém envia números: o servidor joga e confere. O ranking tem abas por **pontos** e por **eficiência** (pontos ÷ células com contribuição), nos períodos último dia, 7 dias e recorde.

**Para entrar:** adicione seu login em [`ranking/jogadores.json`](ranking/jogadores.json) e abra um pull request. Na rodada seguinte, o histórico do último ano entra junto.

O site guarda a janela de contribuições usada em cada partida e confere o placar antes de mostrar o replay. Detalhes em
[docs/RANKING.md](docs/RANKING.md).

### Temas

| Tema | Visual |
|------|--------|
| `github` / `github-dark` | Verdes do GitHub (claro e escuro) |
| `brasa` | Carvão e laranja |
| `arcade` | Fundo preto, paredes azuis, power-up cor de pêssego |
| `neon` | Roxo noturno com paredes magenta |
| `alto-contraste` | Preto, rampa de azul por claridade e paredes laranja |
| `gitlab` / `gitlab-dark` | Roxo-azulado do calendário do GitLab |

Todo tema define as mesmas cores (fundo, células, paredes, textos, túnel, Pac-Man, power-up e fantasma piscando) e passa nos testes de contraste: texto ≥ 4,5:1 e paredes ≥ 3:1 sobre o fundo. Nos temas claros, o Pac-Man e os olhos dos fantasmas ganham contorno escuro para não sumir no branco; no `arcade`, o fantasma assustado ganha contorno branco para não sumir nas células azuis.

No fim da animação, um placar mostra pontos, fantasmas comidos, maior combo, mortes e duração.

O SVG inclui `viewBox` para escala proporcional, título e descrição acessíveis e uma regra interna para reduzir as animações SMIL quando o navegador sinalizar `prefers-reduced-motion`. O comportamento de movimento reduzido depende do suporte do navegador a SMIL: valide visualmente nos navegadores de destino.

### Partida estável durante o dia

Todo sorteio do jogo (fuga dos fantasmas assustados, desempates) usa uma semente formada pelo **usuário + a data em UTC** (ex.: `andreruperto:2026-11-19`). Assim, rodar a Action várias vezes no mesmo dia gera exatamente a mesma animação; no dia seguinte, a partida muda. Para fixar uma partida, passe `seed` na configuração da biblioteca.

## Melhorias Implementadas

Esta versão inclui várias melhorias em relação à implementação original:

- **Fantasmas próprios em vetor**: desenho do projeto, nítido em qualquer tamanho, com as cores de cada tema
- **Olhos Direcionais**: as pupilas acompanham a direção em que o fantasma está indo
- **Power-up Aperfeiçoado**: Melhor lógica e feedback visual durante o modo de power-up
- **Casa dos Fantasmas**: Design melhorado para a área inicial dos fantasmas
- **Otimização SVG**: Geração de SVG mais eficiente e com animações mais suaves
- **Estilos de Jogabilidade do Pac-Man**: Três diferentes comportamentos configuráveis:
  - **Oportunista** (padrão): Equilibra a busca por pontos e a segurança. O Pac-Man avalia tanto o perigo dos fantasmas quanto as recompensas das contribuições, tomando decisões balanceadas.
  - **Agressivo**: Prioriza a coleta de pontos mesmo com fantasmas próximos. Ignora parcialmente o perigo e foca em maximizar a pontuação, criando uma animação mais dinâmica e arriscada.
  - **Conservador**: Extremamente cauteloso, prioriza a sobrevivência acima de tudo. Evita ativamente áreas com fantasmas mesmo que contenha muitos pontos, resultando em um jogo mais longo e seguro.

## Fantasmas

Cada fantasma tem desenho próprio e um jeito de recortar a barra, para distinguir mesmo sem cor. As cores mudam com o tema.

| Fantasma | Como joga |
|:--------:|:----------|
| <picture><source media="(prefers-color-scheme: light)" srcset="docs/fantasmas/blinky-claro.svg"><img src="docs/fantasmas/blinky-escuro.svg" width="54" alt="Blinky, fantasma violeta, olhando para os lados"></picture><br>**Blinky** | Vai direto no Pac-Man e acelera quando restam poucos pontos (o "modo Elroy"). |
| <picture><source media="(prefers-color-scheme: light)" srcset="docs/fantasmas/pinky-claro.svg"><img src="docs/fantasmas/pinky-escuro.svg" width="54" alt="Pinky, fantasma rosa, olhando para os lados"></picture><br>**Pinky** | Arma emboscada: mira 4 casas à frente do Pac-Man. |
| <picture><source media="(prefers-color-scheme: light)" srcset="docs/fantasmas/inky-claro.svg"><img src="docs/fantasmas/inky-escuro.svg" width="54" alt="Inky, fantasma ciano, olhando para os lados"></picture><br>**Inky** | Imprevisível: usa a posição do Blinky para calcular aonde ir. |
| <picture><source media="(prefers-color-scheme: light)" srcset="docs/fantasmas/clyde-claro.svg"><img src="docs/fantasmas/clyde-escuro.svg" width="54" alt="Clyde, fantasma laranja, olhando para os lados"></picture><br>**Clyde** | Tímido: persegue de longe e foge para o canto a menos de 8 casas. |

## Desenvolvimento

Construído com TypeScript e Node.js, o projeto consiste em:

- `src/`: Lógica principal do jogo e renderização
- `tools/preview.ts`: Preview local do SVG
- `github-action/`: Integração com GitHub Action
- `tests/`: Testes com Vitest (regras, túneis, fantasmas, IA, snapshots, PostgreSQL e geração SVG)

Comandos úteis:

```bash
pnpm install
pnpm test                 # testa regras e memória; na CI também executa PostgreSQL real
pnpm exec tsc --noEmit    # checagem de tipos
pnpm run build:web        # gera dist/pacman-contribution-graph.min.js
pnpm run build:action     # gera github-action/dist/index.js
```

### Preview local

```bash
pnpm preview                                         # mapa sorteado, oportunista, github-dark
pnpm preview --style agressivo --theme brasa --speed fast --seed abc
GITHUB_TOKEN=seu_token pnpm preview --user seu_login # suas contribuições reais
```

O SVG é gravado em `outputs/preview-<estilo>-<tema>.svg` e aberto no navegador (`--no-open` para só gravar).

A partida completa (`tests/full-game.test.ts`) grava um SVG por estilo em `outputs/partida-<estilo>.svg` — abra no navegador para conferir a animação.

## Créditos

Este projeto é uma versão especializada baseada no [Pac-Man Contribution Graph](https://github.com/abozanona/pacman-contribution-graph) criado por [abozanona](https://github.com/abozanona). Enquanto o projeto original oferece tanto visualizações SVG quanto Canvas, esta versão foca exclusivamente em melhorias à renderização SVG e na experiência de jogabilidade automatizada.

## Como contribuir
Ficou com vontade de adicionar um novo tema, melhorar a IA dos fantasmas ou otimizar o SVG?  
Pull requests são **muito** bem-vindos!  

1. **Fork** o repositório  
2. Crie sua branch: `git checkout -b feat/minha-melhoria`  
3. Faça commits claros e concisos  
4. Abra um PR explicando o que mudou e _por quê_  

Se tiver dúvidas, abra uma _issue_.

---

<p align="center">
  Esses fantasmas trabalham muito! Deixe um cafuné antes de sair.<br>
  <img src="src/assets/gifs/pink_pet_cafune.gif" alt="Fantasma sendo acariciado" height="80">
</p>