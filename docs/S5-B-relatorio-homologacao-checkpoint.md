# S5-B — RELATÓRIO DE HOMOLOGAÇÃO E CHECKPOINT GIT

Data: 14 de dezembro de 2026
Branch: `recovery/site-modernization`
Baseline: `fe74fb8debde413655975e3f5847b5e1a8205c84`

## Conclusão

A auditoria local da S5-A foi concluída sem impedimento crítico. As lacunas encontradas foram corrigidas antes do checkpoint: validação de `auth_time`, rotação de JWKS respeitando `Cache-Control`, bloqueio emergencial por UID, bloqueio de perfis desabilitados, leitura multipart limitada por stream, dimensões server-side, ETag/cache condicional e rate limit best-effort por UID.

O Worker permanece isolado, o bucket R2 permanece privado e nenhuma configuração externa foi aplicada. Não houve acesso ao bucket real, Firebase real, DNS, Cloudflare Pages, GitHub ou dados reais.

## Auditoria do Worker

### Token e autorização

O Worker valida algoritmo `RS256`, `kid`, assinatura RSA-SHA256, emissor `https://securetoken.google.com/<projectId>`, audiência, `sub`/UID, `exp`, `iat`, `auth_time` e `nbf`, com margem de relógio configurável. O JWKS oficial é armazenado em cache por isolamento, usa o `max-age` informado pela resposta quando disponível e força uma atualização quando o `kid` não está no cache.

O mesmo Firebase ID token é usado na consulta REST de `users/{uid}`. O upload somente prossegue para `role: admin`. O acesso é negado quando o perfil não existe, o Firestore falha, o perfil está `disabled`, possui `mediaUploadDisabled` ou o UID está em `ADMIN_EMERGENCY_BLOCK_UIDS`.

A revogação criptográfica de ID tokens continua limitada: sem credencial administrativa, a API REST pública não consulta `tokensValidAfterTime`. Assim, um token ainda válido pode permanecer aceito até expirar; a remoção de `role: admin`, os campos de bloqueio e o bloqueio emergencial interrompem novos uploads na consulta seguinte. Esta limitação está alinhada à documentação de sessões do Firebase: a detecção de revogação via Admin SDK exige uma verificação adicional.

### Corpo, imagem e armazenamento

- O corpo multipart é consumido incrementalmente e interrompido ao superar 10 MiB, inclusive quando não há `Content-Length`.
- O arquivo armazenado é limitado a 1 MiB.
- JPEG, PNG e WebP são identificados por assinatura; dimensões são lidas server-side e limitadas a 1600 px por lado e 40 milhões de pixels.
- SVG, HTML, executáveis, MIME declarado sem assinatura, arquivos vazios e imagens sem dimensões legíveis são rejeitados.
- Chaves são UUIDs gerados no servidor, sob `artigos/`, com extensão coerente com o tipo. Não há entrada de caminho pelo cliente, endpoint de listagem ou endpoint de exclusão.
- UUIDs evitam sobrescrita; substituições geram novos objetos. Duplicatas não sobrescrevem dados, e objetos órfãos ficam pendentes de limpeza autorizada.
- O bucket não é listado nem exposto diretamente. A leitura pública passa pelo Worker e só entrega objetos com `visibility=public-authorized`.
- `Cache-Control: public, max-age=31536000, immutable`, ETag e `304 Not Modified` reduzem leituras repetidas. O rate limit em memória é uma camada adicional por UID; proteção global de franquias requer rate limiting/WAF da Cloudflare e observação de métricas R2.

### CORS, segredos e runtime

CORS aceita somente origens presentes em `ALLOWED_ORIGINS`, mas não é usado como autenticação: o POST continua exigindo token válido e perfil administrativo. Não há logging no Worker, nem reprodução de tokens ou dados pessoais. A inspeção estática não encontrou chaves privadas, segredos S3/R2, imports Node.js, `Buffer`, `process`, `require` ou listagem R2.

Além dos testes Node com dummies, o Worker foi executado no runtime local do Wrangler `4.173.1` com Node.js 22.24.0, binding R2 local `lodiadvocacia-media-local`, JWKS falso e Firestore falso em `127.0.0.1`. Resultado efetivo: upload `201`, chave com prefixo `artigos/` e entrega R2 `200`. Nenhum recurso remoto foi usado.

Referências oficiais consultadas: [verificação de Firebase ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [gestão e revogação de sessões Firebase](https://firebase.google.com/docs/auth/admin/manage-sessions), [Request API do Workers](https://developers.cloudflare.com/workers/runtime-apis/request/) e [R2 Workers API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).

## Homologação visual

Foi executado um harness local temporário com o componente real `ArticleImageUpload`, Chromium local e dados fictícios. O harness foi removido após a captura; somente as evidências PNG foram preservadas. A captura de falha usa sessão administrativa ausente e confirma a mensagem visual de encerramento da sessão, sem enviar dados.

- [Editor e upload](revisao-visual-s5-b/01-editor-upload.png)
- [Pré-visualização](revisao-visual-s5-b/02-preview-selected.png)
- [Substituição](revisao-visual-s5-b/03-replacement.png)
- [URL externa](revisao-visual-s5-b/04-external-url.png)
- [Falha de upload](revisao-visual-s5-b/05-upload-failure.png)

A identidade visual foi preservada: paleta escura, dourado institucional, tipografia de títulos e componentes de formulário compatíveis com o sistema homologado. Nenhuma captura acessou recurso externo real; a URL alternativa exibida usa o domínio reservado fictício `.test`.

## Validação técnica

Ambiente: Node.js 22 e OpenJDK 21.

- `npm run check`: aprovado.
- `npm run check:tests`: aprovado.
- `npm run check:worker`: aprovado.
- `npm test`: 79 testes aprovados.
- `npm run test:rules`: 14 testes aprovados no Firestore Emulator com projeto demo e dados fictícios.
- Total: 93 testes aprovados. Os 85 testes da S5-A foram preservados; 8 casos foram acrescentados.
- `npm run build`: aprovado em `dist/public`; o Worker permanece fora do bundle.
- `npm audit`: 27 alertas na árvore de desenvolvimento, sem aplicar correções automáticas.
- `npm audit --omit=dev`: 0 vulnerabilidades na árvore de produção.
- `git diff --check`: aprovado.
- `git fsck --full`: aprovado sem objetos ausentes ou corrompidos; objetos dangling preexistentes foram apenas reportados, não removidos.

Os testes não usam bindings remotos, credenciais privadas, Firebase real, R2 real ou dados reais. O runtime Wrangler local usou somente R2 local e endpoints falsos em loopback.

## Parâmetros exatos para implantação futura

Arquivo modelo: `worker/wrangler.example.toml`. O arquivo versionado mantém `MEDIA_API_ENABLED="false"` e bucket local `lodiadvocacia-media-local`; ele não implanta produção.

| Parâmetro | Produção planejada |
|---|---|
| Worker | `lodiadvocacia-media-worker` |
| Entry point | `worker/src/index.ts` |
| Compatibilidade | `2026-12-14` ou data aprovada no momento da implantação |
| Binding R2 | `MEDIA_BUCKET` |
| Bucket R2 | `lodiadvocacia-media` |
| Privacidade R2 | privado; sem `r2.dev`, custom domain direto do bucket ou listagem pública |
| API habilitada | `MEDIA_API_ENABLED=true` somente após aprovação |
| Projeto Firebase | `lodiadvocacia-79fd5` |
| CORS | `https://lodiadvocacia.com.br` |
| Bloqueio emergencial | `ADMIN_EMERGENCY_BLOCK_UIDS`, inicialmente vazio ou com UIDs expressamente aprovados |
| Rate limit | `UPLOAD_RATE_LIMIT=20`, `UPLOAD_RATE_WINDOW_SECONDS=60`, sujeito a ajuste operacional |
| JWKS | padrão oficial implementado; `FIREBASE_JWKS_URL` somente se validado |
| Firestore | `FIRESTORE_DATABASE_ID=(default)` e endpoint oficial padrão |
| Frontend | `VITE_MEDIA_API_URL=https://media.lodiadvocacia.com.br` |
| Domínio do Worker | `media.lodiadvocacia.com.br`, a configurar no Cloudflare sem publicar o bucket |

A autorização de origem deve ser exata; se `www.lodiadvocacia.com.br` for utilizado no futuro, deve ser adicionado explicitamente. O domínio de mídia, DNS, binding real e variáveis protegidas não foram configurados nesta etapa.

### Implantação e rollback planejados

1. Criar/validar o Worker e o bucket privado em ambiente separado.
2. Configurar secrets/vars e origem CORS; manter `MEDIA_API_ENABLED=false` durante o smoke test.
3. Executar upload e leitura com conta administrativa fictícia de homologação, validar logs sem tokens e confirmar cache.
4. Configurar `VITE_MEDIA_API_URL` apenas no build aprovado do Pages.
5. Ativar progressivamente e acompanhar erros, consumo R2, cache misses e rate limit.
6. Em incidente, desligar `MEDIA_API_ENABLED`, incluir UID em `ADMIN_EMERGENCY_BLOCK_UIDS`, reverter o deployment do Worker e/ou retornar o deployment anterior do Pages. Nenhum rollback deve excluir objetos automaticamente.

## Checkpoint Git

Foram revisados e destinados ao stage somente os arquivos da S5-A/S5-B, testes, documentação e capturas visuais. Builds, caches, logs, diretórios temporários e credenciais ficaram fora do stage.

O commit será criado após `git diff --cached --check`, usando exclusivamente a identidade Git homologada:

```text
feat(media): integrate secure image management with Cloudflare R2 (S5)
```

Não será executado push, merge, publicação, alteração de `main`, alteração remota do Firestore, DNS ou implantação do Worker.
