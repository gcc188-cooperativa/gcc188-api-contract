# Divergências entre o contrato e o backend

## Contexto

Este repositório é a **fonte de verdade** da API (D06, _contract-first_): o front gera
tipos a partir do documento e o backend deve implementar as interfaces geradas (D07).
O front já foi gerado a partir do contrato e usa os nomes canônicos abaixo.

O backend foi escrito à mão antes de o pacote Maven existir (ver `Desvios e decisões a
confirmar` no README do `gcc188-backend`). Ao adotar o pacote gerado, os DTOs e
controladores precisam ser alinhados ao contrato. Este documento registra exatamente
o que foi acrescentado ao contrato e o que o backend precisa ajustar.

## Campos acrescentados ao contrato

Os acréscimos são **opcionais** e não quebram o front; apenas descrevem capacidades
que o backend já expõe.

| Esquema         | Campo                             | Tipo    | Observação                                                        |
| --------------- | --------------------------------- | ------- | ----------------------------------------------------------------- |
| `Pagamento`     | `em_atraso`                       | boolean | Somente leitura; derivado de `status: PREVISTO` + vencimento (P5) |
| `Inadimplencia` | `referencia`                      | date    | Data de referência do cálculo                                     |
| `Inadimplencia` | `quantidade_total`                | integer | Total de pagamentos em atraso                                     |
| `Inadimplencia` | `valor_total`                     | number  | Soma dos valores brutos em atraso                                 |
| `Indicadores`   | `quantidade_proximos_vencimentos` | integer | Contagem dos vencimentos dos próximos sete dias                   |

## Ajustes necessários no backend

| #   | Operação                                                 | Contrato (canônico)                                                                         | Backend atual                                                           | Ação no backend                                                                                                               |
| --- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | `GET /auth/me`, `POST /auth/login`, `POST /auth/refresh` | `SessaoUsuario`: `usuario_id`, `vinculo_id`                                                 | `MeResponse`: `id`, `vinculo`                                           | Renomear para `usuario_id` e `vinculo_id` (ou retornar o modelo gerado).                                                      |
| 2   | `POST /usuarios/{id}/redefinicao-senha`                  | corpo `{ senha_temporaria }`                                                                | corpo `{ senha }`                                                       | Renomear o campo do request para `senha_temporaria`.                                                                          |
| 3   | `GET /despesas/totais`                                   | `total_geral`                                                                               | `total`                                                                 | Renomear para `total_geral`.                                                                                                  |
| 4   | `GET /contratos`, `GET /contratos/{id}`                  | `cooperado_id`, `cliente_id` (ids)                                                          | somente objetos `cooperado`/`cliente`                                   | Incluir `cooperado_id` e `cliente_id`; o front usa os ids na listagem e na edição.                                            |
| 5   | `GET /contratos/{id}` → `pagamentos[]`                   | `Pagamento` completo                                                                        | `ParcelaResumo` reduzido, com `status` como `String`                    | Retornar o modelo `Pagamento` do contrato (ou registrar a redução como novo esquema, se for intencional).                     |
| 6   | `GET /cooperados/{id}/extrato`                           | query `data_inicio`/`data_fim`; corpo `data_inicio`/`data_fim`; `pagamentos[].pagamento_id` | query `data_de`/`data_ate`; corpo `de`/`ate`; `pagamentos[].id`         | Renomear query e campos de resposta.                                                                                          |
| 7   | `GET /relatorios/resumo-financeiro`                      | query `data_inicio`/`data_fim`; `a_repassar`, `repassado`                                   | query `data_de`/`data_ate`; `valores_a_repassar`, `valores_repassados`  | Renomear query e campos de resposta.                                                                                          |
| 8   | `GET /relatorios/inadimplencia`                          | `por_cliente[].cliente.{id,nome,...}`, `por_cliente[].valor_total`; totais no topo          | `por_cliente[].{id,nome,valor_bruto}`; totais no topo                   | Aninhar cliente/cooperado, renomear `valor_bruto` para `valor_total` e manter os totais (já previstos no contrato).           |
| 9   | `GET /painel/indicadores`                                | `proximos_vencimentos` = lista de `Pagamento`; `quantidade_proximos_vencimentos` = contagem | `proximos_vencimentos` = contagem; `proximos_vencimentos_lista` = lista | Renomear a lista para `proximos_vencimentos`, a contagem para `quantidade_proximos_vencimentos` e expor `Pagamento` completo. |
| 10  | `GET /pagamentos`                                        | `Pagamento` sem `em_atraso` obrigatório (derivado no cliente)                               | `PagamentoResponse` com `em_atraso`                                     | Nenhuma ação obrigatória; o campo foi acrescentado ao contrato como opcional.                                                 |
| 11  | `GET /cooperados/{id}/extrato` → `despesas[]`            | `Despesa` completo                                                                          | `LinhaDespesa` reduzido                                                 | Retornar `Despesa` completo (o front usa apenas `id`, `categoria`, `descricao`, `valor` e `data_despesa`).                    |
| 12  | `GET /cooperados/{id}/extrato` → `cooperado`             | `CooperadoResumo` (`id`, `matricula`, `nome`)                                               | `Parte` (`id`, `nome`)                                                  | Incluir `matricula`.                                                                                                          |

## Como cada consumidor deve usar os pacotes

### Front (npm)

```bash
npm config set @gcc188-cooperativa:registry https://npm.pkg.github.com
npm install @gcc188-cooperativa/api-contract@<versão>
```

- O contrato empacotado fica em `node_modules/@gcc188-cooperativa/api-contract/dist/openapi.yaml`.
- O front gera `src/shared/api/schema.d.ts` com `openapi-typescript` (ou Orval) e consome os
  tipos diretamente; não copie o YAML para dentro do front.
- A leitura do GitHub Packages exige _token_ (`read:packages`); no CI, use `GITHUB_TOKEN`.

### Backend (Maven/Gradle)

```kotlin
repositories {
    maven("https://maven.pkg.github.com/gcc188-cooperativa/gcc188-api-contract") {
        credentials { username = providers.gradleProperty("gpr.user").get(); password = providers.gradleProperty("gpr.key").get() }
    }
}
dependencies { implementation("br.ufla.gcc188:cooperativa-api-contract:<versão>") }
```

- O artefato traz DTOs e interfaces Spring (`interfaceOnly`) no pacote base
  `br.ufla.gcc188.cooperativa.api`.
- Implemente as interfaces nos controladores e remova os DTOs manuais; o compilador
  passa a acusar qualquer divergência em relação ao contrato.
- Os ajustes da tabela acima devem ser feitos **antes** de trocar os DTOs manuais pelas
  interfaces geradas.
