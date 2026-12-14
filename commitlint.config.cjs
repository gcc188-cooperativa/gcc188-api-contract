// Conventional Commits com o módulo como escopo (Δ01), ex.: feat(contratos): aprovar contrato (RF-CTR-04)
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', [
      'autenticacao', 'usuarios', 'cooperados', 'clientes', 'contratos', 'pagamentos',
      'despesas', 'relatorios', 'painel', 'comum', 'java', 'ts', 'ci', 'deps', 'docs',
      // Release Please usa o branch de destino como escopo (`chore(master): release ...`).
      'master', 'release',
    ]],
    'header-max-length': [2, 'always', 100],
    // Dependabot inclui tabelas e URLs no corpo; não há limite de largura no
    // Conventional Commits e o wrap manual quebra a renderização no GitHub.
    'body-max-line-length': [0, 'always'],
  },
};
