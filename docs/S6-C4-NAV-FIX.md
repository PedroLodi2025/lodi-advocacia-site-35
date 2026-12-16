# S6-C4-NAV-FIX — Correção da navegação editorial

## Escopo

Esta etapa separa os atalhos institucionais das páginas gerais de serviços da
navegação editorial dos artigos publicados. As quatro páginas temáticas, seus
conteúdos, imagens, URLs e metadados foram preservados.

## Navegação institucional

O campo `featuredTopic` e o bloco visual “Leitura temática” foram removidos do
modelo e do layout das cinco páginas gerais de serviços. A navegação “Serviços”
continua apontando para as páginas institucionais, inclusive quando acionada em
uma página interna. O item “Artigos” continua levando à seção `#articles` da
home, com fallback `/#articles` fora da home.

## Rotas editoriais da home

Os quatro artigos reais são identificados por seus IDs estáveis do Firestore e
roteados localmente, sem escrita ou alteração dos documentos remotos:

| Registro | Destino interno |
| --- | --- |
| `vtkob30AbR7ZSAO8wqBm` | `/servicos/bancario/bloqueio-de-contas` |
| `3hcYTFbdztOQqyOkvfKB` | `/servicos/trabalhista/assedio-moral` |
| `PYZUPSRm5buz8dwT84kN` | `/servicos/consumidor/revisao-de-financiamentos` |
| `NJhnkTifh4PVWxuMzEhT` | `/servicos/previdenciario/bpc-loas-autismo` |

Os cards são links internos acessíveis. Os links legados dos subdomínios não
são utilizados para esses quatro artigos.

## Leitura complementar

O componente de artigos relacionados exibe somente registros efetivamente
encontrados. Se não houver artigo compatível, a seção não é renderizada; não há
cards vazios ou placeholders. O artigo histórico do BPC permanece preservado e
continua com o tratamento editorial reservado à S6-D.

## Validação

- 109 testes da suíte principal aprovados;
- 14 testes de regras Firestore aprovados no emulador isolado;
- 123 testes no total;
- typechecks frontend, testes e Worker aprovados;
- build de produção aprovado;
- `git diff --check` e `git fsck --full` aprovados.
