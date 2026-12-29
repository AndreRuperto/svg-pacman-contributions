# Ranking: replay, cache e operação

Como o site do ranking guarda e confere as partidas. Resumo no [README](../README.md).

## Replay e integridade do ranking

- Para partidas gravadas **após a atualização com snapshots**, o cron salva no PostgreSQL a janela de contribuições públicas usada na partida (data, quantidade e nível por dia), além do placar.
- O site utiliza **essa janela preservada**, sem consultar novamente as contribuições mutáveis. Antes de entregar o SVG, confere pontos, mortes, fantasmas, combo, quadros, células, eficiência e versão do motor.
- Partidas **anteriores aos snapshots** não são apagadas. A página explica que o replay é uma reconstrução com dados atuais e **pode diferir do placar**. Quando disponível, o botão **“Ver como foi publicado neste dia”** abre o SVG antigo.
- O snapshot só guarda os dados públicos necessários à reprodução, nunca tokens nem conteúdo privado. Mudanças nas regras do motor devem vir com testes e revisão da versão.

## Cache dos replays

Para partidas que têm **snapshot original de contribuições**, o site calcula uma assinatura do placar, versão do motor e calendário registrado. O replay é conferido antes de ser entregue. Após a primeira geração, o SVG pode ser salvo **comprimido no PostgreSQL** e reutilizado mesmo após reiniciar o servidor.

- O cache persistente **só é usado para replays com snapshot**. Partidas anteriores continuam como **reconstruções históricas**, sem afirmação de fidelidade.
- As chaves incluem **jogador + dia + tema + assinatura do resultado e dados de origem**. Um novo placar ou calendário exige outra renderização.
- SVGs com mais de **12 MiB** antes da compressão ou **2 MiB** comprimidos não são armazenados; o cache elimina entradas com mais de **30 dias**. O ranking e os snapshots originais não são apagados.
- A API expõe `X-Pacman-Cache: gerado|persistente|memoria`, `X-Pacman-Replay: verificado|reconstrucao` e `Server-Timing: replay;dur=...`.
- Se o banco de cache falhar, o servidor tenta gerar novamente o replay verificado. Divergência entre métricas e SVG não deve virar um resultado público.
- A CI cobre o pipeline com **cron real → snapshot → `playDay` → rota SVG → reabertura com cache**, além do contrato do PostgreSQL.

## Operação e token do GitHub

No Railway, os serviços `web` e `cron` usam `GITHUB_TOKEN` para consultar contribuições públicas. **Não compartilhe o token no Git, nos logs ou em issues.** Prefira credenciais de leitura com permissões mínimas e expiração controlada.

Quando o GitHub responder **401**, o cron interrompe consultas, registra uma mensagem sobre credencial inválida ou expirada e encerra com erro. Para renovar, atualize a variável protegida no serviço `web`; o serviço `cron` pode referenciá-la (sem copiar a credencial). Reinicie ou rode novamente o cron para confirmar a retomada. As credenciais não se renovam sozinhas.

**Banco na CI:** um PostgreSQL 16 descartável é criado para os testes, por meio de `TEST_DATABASE_URL`. Não são usadas credenciais do Railway ou dados de produção.

**Bundle da Action:** qualquer alteração em `src/` que afete a Action exige `pnpm run build:action` e atualização de `github-action/dist/index.js`. O CI rejeita bundles desatualizados. Veja [`CONTRIBUTING.md`](../CONTRIBUTING.md) para o procedimento completo.
