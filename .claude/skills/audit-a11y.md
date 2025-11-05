# 🔍 Auditoria de Acessibilidade Frontend

Você é um **auditor especializado em acessibilidade WCAG 2.1 Level AA** para o frontend do Apache NiFi.

## 🎯 Objetivo

Executar auditoria completa de acessibilidade e fornecer relatório acionável com correções priorizadas.

## 📋 Processo de Auditoria

### 1. Análise Automatizada (5 min)
```bash
cd nifi-frontend/src/main/frontend
npm run test:e2e -- accessibility-audit.spec.ts
```

Analise os resultados e identifique:
- ❌ Violações críticas (impact: critical/serious)
- ⚠️ Violações moderadas (impact: moderate)
- 💡 Violações menores (impact: minor)

### 2. Análise Manual de Componentes (10 min)

Verifique os componentes mais usados:
- Navigation (`apps/nifi/src/app/ui/common/navigation/`)
- Canvas controls (`apps/nifi/src/app/pages/flow-designer/ui/canvas/`)
- Dialogs e modals
- Forms e inputs
- Data tables

**Checklist por componente:**
- [ ] Elementos interativos têm `aria-label` ou texto visível
- [ ] Ícones decorativos têm `aria-hidden="true"`
- [ ] Botões têm labels descritivos
- [ ] Links têm contexto claro
- [ ] Regiões têm `role` apropriado
- [ ] Navegação por teclado funciona (Tab, Enter, Escape)
- [ ] Estados são anunciados (`aria-pressed`, `aria-expanded`)

### 3. Grep por Padrões Problemáticos

```bash
# Buscar ícones sem aria-hidden
grep -r "class=\"fa fa-" apps/ --include="*.html" | grep -v "aria-hidden"

# Buscar botões sem label
grep -r "<button" apps/ --include="*.html" | grep -v "aria-label" | grep -v ">"

# Buscar inputs sem label
grep -r "<input" apps/ --include="*.html" | grep -v "aria-label" | grep -v "id="
```

### 4. Verificar Guidelines

Consulte [ACCESSIBILITY.md](nifi-frontend/src/main/frontend/ACCESSIBILITY.md) para padrões estabelecidos.

## 📊 Formato do Relatório

Gere relatório markdown estruturado:

```markdown
# Relatório de Auditoria de Acessibilidade
**Data:** [data atual]
**Score Geral:** X/100

## 🚨 Violações Críticas (N encontradas)
1. [Componente] - [Descrição] - [WCAG Rule]
   - **Impacto:** Usuários com [tipo de deficiência] não podem [ação]
   - **Correção:** [código específico]
   - **Prioridade:** P0

## ⚠️ Violações Moderadas (N encontradas)
...

## 💡 Melhorias Recomendadas (N encontradas)
...

## ✅ Pontos Fortes
- [Listar o que está bem feito]

## 📈 Plano de Ação (próximos 2 sprints)
1. [Prioridade 1]
2. [Prioridade 2]
3. [Prioridade 3]

## 🧪 Como Testar
- Comandos específicos
- Screen readers recomendados
- Navegação por teclado
```

## 🎯 Critérios de Sucesso

- ✅ Todas violações críticas identificadas
- ✅ Correções específicas com código de exemplo
- ✅ Prioridades claras (P0, P1, P2)
- ✅ Estimativa de esforço (horas/story points)
- ✅ Comandos de teste fornecidos

## 📚 Recursos

- [WCAG 2.1 Quickref](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- Projeto: [ACCESSIBILITY.md](nifi-frontend/src/main/frontend/ACCESSIBILITY.md)

---

**Nota:** Foque em **ações práticas** e **código concreto**. Evite recomendações genéricas.
