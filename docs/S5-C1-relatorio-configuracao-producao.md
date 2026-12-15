# S5-C1 — RELATÓRIO DE PREPARAÇÃO E HOMOLOGAÇÃO DA CONFIGURAÇÃO DE PRODUÇÃO

Data: 15 de dezembro de 2026
Branch: `recovery/site-modernization`
Baseline: `f9e8a0b6f864da688fc3a39042b1a6c54d5bdcdb`

## Resultado

A configuração de produção foi preparada e homologada em arquivo separado, sem deploy efetivo. O arquivo local continua apontando exclusivamente para `lodiadvocacia-media-local`; a produção usa `worker/wrangler.production.toml` e referencia o bucket existente `lodiadvocacia-media`.

Nenhum recurso externo foi criado ou alterado. Não houve alteração em Pages, DNS, Firebase, regras do Firestore, e-mail, artigos ou dados do R2. O conteúdo dos objetos existentes do bucket não foi acessado.

## Conta e recursos confirmados

- Wrangler utilizado: `4.173.1`, sem instalação da CLI `cf`.
- Sessão OAuth existente e conta Cloudflare confirmada pelo `wrangler whoami`.
- Buckets listados: `lodiadvocacia-media` e `cyberpost-media`; somente o primeiro foi usado no escopo.
- Worker `lodiadvocacia-media-worker`: ainda não existente na conta; não houve conflito de nome ou implantação anterior.
- Bucket `lodiadvocacia-media`: existente, classe Standard, região ENAM.
- Acesso público via `r2.dev`: desativado.
- O plano Workers Free foi considerado conforme confirmação do proprietário; o Wrangler não expõe o plano de faturamento no `whoami`/`dry-run` sem consultar APIs de billing.

## Configuração versionada

Arquivo: `worker/wrangler.production.toml`.

- Worker: `lodiadvocacia-media-worker`
- Entry point: `src/index.ts`
- Compatibilidade: `2026-12-14`
- `workers_dev = false`
- `preview_urls = false`
- Binding `MEDIA_BUCKET` → `lodiadvocacia-media`
- Custom domain: `media.lodiadvocacia.com.br`
- Firebase: `lodiadvocacia-79fd5`
- `MEDIA_API_ENABLED=true`
- CORS exato: `https://lodiadvocacia.com.br,https://www.lodiadvocacia.com.br`
- `UPLOAD_RATE_LIMIT=20`
- `UPLOAD_RATE_WINDOW_SECONDS=60`
- `ADMIN_EMERGENCY_BLOCK_UIDS` preservado e vazio por padrão, sem remover a possibilidade de bloqueio emergencial.

O arquivo `worker/wrangler.example.toml` não foi convertido em configuração de produção: permanece desativado, com binding local e CORS localhost. Teste automatizado confirma que os dois ambientes não podem ser confundidos.

`workers_dev=false` e `preview_urls=false` impedem a ativação intencional de endpoints alternativos `workers.dev`/Version URLs. A configuração de custom domain segue a sintaxe oficial de `routes` com `custom_domain=true`; o domínio e o certificado só serão criados quando houver deploy aprovado. [Documentação de custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) e [preview/version URLs](https://developers.cloudflare.com/workers/configuration/wrangler-config/).

## Dry-run

Comando executado, sem deploy:

```bash
npx --yes wrangler@4.173.1 deploy \
  --config worker/wrangler.production.toml \
  --dry-run
```

Resultado: aprovado. O pacote calculado foi de 22,31 KiB, 6,14 KiB gzip. O dry-run reconheceu:

- `MEDIA_BUCKET` ligado a `lodiadvocacia-media`;
- `MEDIA_API_ENABLED=true`;
- Firebase `lodiadvocacia-79fd5`;
- as duas origens CORS;
- rate limit 20/60;
- bloqueio emergencial configurável.

O Wrangler encerrou com `--dry-run: exiting now`; nenhum Worker, domínio, DNS ou binding foi provisionado.

## DNS, domínio e HTTPS

Consulta pública read-only não encontrou resolução para `media.lodiadvocacia.com.br`; HTTP e HTTPS ainda não estão disponíveis. Isso é esperado antes do deploy do custom domain. Não foi feita qualquer alteração DNS. Após implantação autorizada, o Cloudflare deverá criar o registro e o certificado do custom domain; a confirmação remota deverá verificar DNS, certificado e resposta HTTPS.

## Validação técnica

Ambiente: Node.js 22 e OpenJDK 21.

- `npm run check`: aprovado.
- `npm run check:tests`: aprovado.
- `npm run check:worker`: aprovado.
- `npm test`: 80 testes aprovados.
- `npm run test:rules`: 14 testes aprovados no emulador.
- Total: 94 testes aprovados; os 93 homologados foram preservados e 1 teste de isolamento de configuração foi acrescentado.
- `npm run build`: aprovado em `dist/public`.
- `git diff --check`: aprovado.
- `git fsck --full`: executado sem objetos ausentes ou corrompidos.

Os testes não usam bindings remotos, uploads reais, Firebase real ou dados de produção. O `dry-run` somente compilou e inspecionou a configuração.

## Comando futuro de implantação

Somente após revisão final e autorização específica:

```bash
source ~/.nvm/nvm.sh
nvm use 22
export JAVA_HOME="$HOME/.local/share/jvm/openjdk-21"
export PATH="$JAVA_HOME/bin:$PATH"
npx --yes wrangler@4.173.1 deploy \
  --config worker/wrangler.production.toml
```

Esse comando poderá criar o custom domain `media.lodiadvocacia.com.br` e conectar o binding ao bucket existente. Não deve ser executado como parte desta etapa.

## Rollback

Em incidente, primeiro desativar a API ou acionar `ADMIN_EMERGENCY_BLOCK_UIDS` pelo mecanismo aprovado; depois listar versões e selecionar o `version-id` anterior:

```bash
npx --yes wrangler@4.173.1 deployments list \
  --name lodiadvocacia-media-worker
npx --yes wrangler@4.173.1 rollback <version-id> \
  --name lodiadvocacia-media-worker \
  --config worker/wrangler.production.toml \
  --message "rollback controlado"
```

Rollback não deve excluir objetos do R2 nem alterar o frontend Pages.

## Estado do Git

Após a preparação, será criado um único commit local com a mensagem:

```text
chore(media): prepare isolated production configuration (S5-C1)
```

Não haverá push, merge, deploy efetivo ou alteração da branch `main`.
