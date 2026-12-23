# gcc188-api-contract

Contrato **OpenAPI 3.1** da API REST da cooperativa de transportes — fonte de verdade do sistema (_contract-first_, D06). Requisitos e decisões estão em [gcc188-docs](https://github.com/gcc188-cooperativa/gcc188-docs); backend e front não copiam o documento, mas consomem os pacotes versionados publicados no **GitHub Packages** (D07).

**Versão atual:** definida em `.release-please-manifest.json` e em `openapi/openapi.yaml`. Cobertura: 35 rotas, 47 operações e 54 esquemas.

| Pacote (GitHub Packages)                        | Conteúdo                                                                               | Consumo                                                          |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Maven `br.ufla.gcc188:cooperativa-api-contract` | DTOs e interfaces Spring (`interfaceOnly`) em `br.ufla.gcc188.cooperativa.api[.model]` | backend implementa as interfaces e usa os modelos gerados        |
| npm `@gcc188-cooperativa/api-contract`          | `dist/openapi.yaml`, `dist/openapi.json` e tipos TypeScript                            | front gera `src/shared/api/schema.d.ts` com `openapi-typescript` |

Os dois pacotes são publicados na mesma versão, somente no GitHub Packages.

## Início rápido

Requisitos: Node.js LTS e npm. O binário `oasdiff` só é necessário para `npm run breaking`.

```bash
npm ci               # instala ferramentas e ganchos lefthook
npm run lint         # Spectral + Redocly + Prettier
npm run bundle       # gera build/openapi.yaml
npm run mock         # mock server do Scalar em http://127.0.0.1:4010
npm run mock:smoke   # valida exemplos contra os esquemas
npm run breaking     # compara com a última tag (oasdiff)
```

O mock server do Scalar serve na raiz e ignora o prefixo relativo `/api/v1` de `servers`; no sistema integrado o Caddy roteia `/api/*` para o backend (`gcc188-infra`).

Para validar os geradores:

```bash
(cd java && ./gradlew build)                     # DTOs e interfaces Java (Java 25, wrapper Gradle 9.9.X)
(cd ts && npm ci && npm run build && npm run typecheck)
```

## Estrutura

```text
openapi/
├── openapi.yaml            # info, servers, security, tags e mapa rota → arquivo
├── paths/                  # um arquivo por recurso
└── components/
    ├── schemas/            # DTOs e enumerações por módulo
    ├── parameters/         # Id, Page, Size, Sort
    ├── responses/          # erros 400, 401, 403, 404, 409 e 422 (application/problem+json)
    └── examples/           # exemplos de erro usados pelo mock server e MSW
java/                       # projeto Gradle: gera e publica DTOs e interfaces
ts/                         # empacota o documento e gera os tipos TypeScript
scripts/                    # mock-server.mjs, mock-smoke.sh, check-breaking.sh
docs/                       # convencoes.md e divergencias-backend.md
.github/workflows/          # ci, governance e release
```

## Como alterar o contrato

1. Edite `openapi/paths/<recurso>.yaml` e os esquemas em `openapi/components/schemas/`, seguindo [`docs/convencoes.md`](docs/convencoes.md) (campos `snake_case`, dinheiro com `multipleOf: 0.01`, erros `application/problem+json`, exemplos obrigatórios).
2. Registre a rota ou o `$ref` em `openapi/openapi.yaml` ao criar um arquivo novo.
3. Rode `npm run lint` e `npm run mock:smoke`.
4. Abra um PR com título e commits em Conventional Commits; informe requisitos e impacto de compatibilidade.

O histórico da adoção pelo backend e os ajustes realizados estão em [`docs/divergencias-backend.md`](docs/divergencias-backend.md).

## Consumo pelos repositórios

Os pacotes exigem _token_ de leitura do GitHub Packages mesmo em repositórios públicos: no CI basta `GITHUB_TOKEN`; localmente, use um PAT com `read:packages`.

- **Backend:** versão fixada em `gradle/libs.versions.toml`; repositório Maven `https://maven.pkg.github.com/gcc188-cooperativa/gcc188-api-contract` com `GITHUB_ACTOR`/`GITHUB_TOKEN` (ou `gpr.user`/`gpr.key`). Os controladores implementam as interfaces geradas (`AutenticacaoApi`, `ContratosApi`, …) e usam os modelos de `br.ufla.gcc188.cooperativa.api.model`; os DTOs manuais foram removidos. O CI do backend executa Schemathesis contra o documento publicado.
- **Front:** versão fixada em `package.json`; o `.npmrc` aponta `@gcc188-cooperativa:registry=https://npm.pkg.github.com`. `npm run generate:api` executa `openapi-typescript` sobre `node_modules/@gcc188-cooperativa/api-contract/dist/openapi.yaml` e gera `src/shared/api/schema.d.ts`; o CI falha se o schema versionado divergir. Orval, Zod e React Hook Form ficaram postergados (B4).

## CI

| Job          | O que verifica                                            |
| ------------ | --------------------------------------------------------- |
| `lint`       | Spectral, Redocly, Prettier e yamllint                    |
| `breaking`   | oasdiff contra a última tag e política de compatibilidade |
| `java`       | geração Java compila (`./gradlew build`)                  |
| `typescript` | `tsc --noEmit` sobre os tipos gerados                     |
| `mock-smoke` | mock server sobe e os exemplos validam contra os esquemas |
| `governance` | título do PR e mensagens de commit                        |

## Fluxo de trabalho

- **Ramos:** _trunk-based_ protegido (D04) — apenas `master` é de longa vida; trabalho em ramos curtos (`docs/*`, `feat/*`, `fix/*`, `chore/*`, `ci/*`, `test/*`, `hotfix/*`), PR com verificações obrigatórias e _squash merge_.
- **Commits:** Conventional Commits com escopo válido em `commitlint.config.cjs`. Exemplos: `feat(contratos): aprovar contrato e gerar pagamentos (RF-CTR-04)` e `docs(docs): atualizar convenções`. O `lefthook` roda Spectral/Prettier no `pre-commit`, commitlint no `commit-msg` e bundle/geração no `pre-push`.
- **Versão e publicação:** o Release Please abre ou atualiza o PR de release a cada push em `master` (`CHANGELOG.md`, `java/gradle.properties`, `ts/package.json`, `ts/package-lock.json` e `info.version`). Ao integrá-lo, o workflow cria a tag `vX.Y.Z` e publica os pacotes primeiro no Maven e depois no npm.
- **Compatibilidade:** antes da 1.0.0, mudança incompatível gera _minor_; a partir da 1.0.0, remoção, renomeação ou mudança de tipo exige `!` no título do PR e uma _major_. Remoções passam antes por `deprecated: true` por ao menos uma _minor_.
- **Decisões registradas:** PD01 — organização `gcc188-cooperativa` e escopo npm fixo `@gcc188-cooperativa/api-contract`; PD02 — publicação exclusiva no GitHub Packages; PD03 — `groupId br.ufla.gcc188`, `artifactId cooperativa-api-contract` e pacote base `br.ufla.gcc188.cooperativa.api`; PD12 — Spring Boot `4.2.X` em `java/gradle/libs.versions.toml`; Gradle `9.9.X` versionado via wrapper em `java/`.
- **Documentação:** requisitos e Design ficam em `gcc188-docs`; este repositório guarda o contrato e seus geradores.
