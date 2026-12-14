# Fontes — licenças e origem

As duas famílias tipográficas usadas pelo site são distribuídas sob a **SIL Open Font License 1.1
(OFL-1.1)**, que permite uso comercial, modificação e redistribuição, inclusive auto-hospedagem.

| Família | Titular | Licença | Arquivo de licença |
|---|---|---|---|
| **Inter** | The Inter Project Authors | SIL OFL 1.1 | [`OFL-Inter.txt`](./OFL-Inter.txt) |
| **Cormorant Garamond** | The Cormorant Project Authors | SIL OFL 1.1 | [`OFL-Cormorant-Garamond.txt`](./OFL-Cormorant-Garamond.txt) |

## Origem dos arquivos

Os arquivos `woff2` foram obtidos do serviço Google Fonts (que distribui ambas as famílias sob
OFL-1.1) e correspondem ao subset `latin`, suficiente para o português:

| Arquivo | Família | Eixos | Tamanho |
|---|---|---|---|
| `inter-var-latin.woff2` | Inter | `wght` 100–900 (variável) | 47,2 KB |
| `cormorant-garamond-var-latin.woff2` | Cormorant Garamond | `wght` 300–700 (variável) | 36,8 KB |

- Repositórios oficiais: <https://github.com/rsms/inter> e
  <https://github.com/CatharsisFonts/Cormorant>.
- Nenhum glifo foi alterado; os arquivos são redistribuídos como obtidos.
- O `unicode-range` de cada `@font-face` está declarado em `client/src/index.css` e restringe o uso
  ao subset `latin`, permitindo ao navegador evitar downloads desnecessários.

## Substituição de fonte reservada

A OFL exige que fontes derivadas não usem os *Reserved Font Names* originais. Como não há
derivação (os arquivos são os originais), esta condição não é acionada.
