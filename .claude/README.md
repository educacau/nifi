# Claude Code Configuration

Este diretório centraliza todas as configurações e contextos para o Claude Code trabalhar no projeto Apache NiFi.

## Estrutura do Diretório

```
.claude/
├── README.md                              # Este arquivo - documentação da estrutura
├── instructions.md                        # Instruções principais do projeto (anteriormente CLAUDE.md)
├── settings.local.json                    # Configurações locais do Claude Code
├── agents.json                            # Definições de agentes especializados
├── frontend-audit.codexprompt.md          # Prompt para auditoria do frontend
├── frontend-audit-schema.json             # Schema para validação de auditorias
├── nifi-frontend-audit.json               # Resultados de auditoria do frontend
├── nifi-frontend-audit-report.md          # Relatório de auditoria do frontend
├── ARCHITECTURE-IMPROVEMENTS-SUMMARY.md   # Sumário de melhorias na arquitetura
├── BUNDLE-ANALYSIS-REPORT.md              # Análise de bundles do frontend
├── VALIDATION-REPORT.md                   # Relatório de validação
├── architecture/                          # Documentação de arquitetura
└── skills/                                # Skills customizadas do Claude Code
```

## Arquivos Principais

### `instructions.md`
Instruções principais para o Claude Code sobre:
- Visão geral do projeto Apache NiFi
- Comandos de build (Maven e Frontend)
- Como executar o NiFi localmente
- Organização da arquitetura (módulos, NAR system, REST API)
- Guidelines de desenvolvimento
- Considerações de segurança

**Este é o arquivo mais importante** - é lido automaticamente pelo Claude Code em toda sessão.

### `settings.local.json`
Configurações específicas do ambiente local (não deve ser commitado se contiver dados sensíveis).

### `agents.json`
Define agentes especializados para tarefas específicas do projeto.

## Relatórios e Auditorias

Os arquivos de auditoria e relatórios contêm análises do projeto:
- **Frontend Audit**: Análise da estrutura do frontend Angular/Nx
- **Bundle Analysis**: Análise de tamanho e otimização de bundles
- **Architecture Improvements**: Sugestões de melhorias arquiteturais
- **Validation Reports**: Validações de código e conformidade

## Diretórios

### `architecture/`
Contém documentação detalhada sobre a arquitetura do sistema.

### `skills/`
Skills customizadas que estendem as capacidades do Claude Code para este projeto específico.

## Como Usar

1. **Para adicionar novas instruções**: Edite `instructions.md`
2. **Para criar comandos customizados**: Adicione arquivos `.md` em `.claude/commands/` (se necessário)
3. **Para adicionar skills**: Crie novos skills em `.claude/skills/`
4. **Para documentar análises**: Adicione novos relatórios neste diretório com nomes descritivos

## Notas

- Arquivos `.json` contendo dados locais devem ser adicionados ao `.gitignore`
- Mantenha `instructions.md` atualizado conforme o projeto evolui
- Documente mudanças arquiteturais nos relatórios apropriados
