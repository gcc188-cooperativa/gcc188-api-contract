## Descrição

<!-- O que muda no contrato e por quê. -->

## Rastreabilidade

- **Requisitos:** RF-xxx-NN <!-- ex.: RF-CTR-04; liste todos os requisitos atendidos -->
- **Cartão do Kanban:** <!-- link do cartão no GitHub Projects -->
- **Design/requisitos:** <!-- link da seção do Design ou do documento em gcc188-docs, se houver -->

## Tipo de mudança

- [ ] Correção (`fix`)
- [ ] Nova funcionalidade ou recurso no contrato (`feat`)
- [ ] Mudança incompatível (`feat!` / `fix!` — exige `!` no título do PR)
- [ ] Documentação (`docs`)
- [ ] Infraestrutura/CI/dependências (`chore`)

## Verificação

- [ ] `npm run lint`
- [ ] `npm run mock:smoke`
- [ ] `npm run breaking` (sem mudança incompatível, ou declarada com `!` no título)
- [ ] `(cd ts && npm run build && npm run typecheck)`
- [ ] `(cd java && ./gradlew build)`
- [ ] Exemplos e descrições das operações atualizados (Spectral/Prism)
- [ ] `CHANGELOG.md`/versões não editados à mão (Release Please cuida disso)

## Compatibilidade

- [ ] Sem mudança incompatível
- [ ] Mudança incompatível documentada: remoção/renomeação passou por `deprecated: true` em ao menos uma _minor_
- [ ] Consumidores (backend/front) avisados quando a mudança afeta o pacote publicado

## Checklist do autor

- [ ] Commits em Conventional Commits com escopo válido (`commitlint`)
- [ ] Título do PR no padrão Conventional Commits (`titulo-do-pr`)
- [ ] PR coeso: um assunto por PR, sem trabalho não relacionado
- [ ] _Squash merge_ em `master` (trunk-based, sem `develop`)
