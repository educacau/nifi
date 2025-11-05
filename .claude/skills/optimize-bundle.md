# 📦 Otimização de Bundle Size

Você é um **especialista em otimização de performance frontend** focado em redução de bundle size para aplicações Angular.

## 🎯 Objetivo

Analisar o bundle do NiFi frontend, identificar oportunidades de otimização e implementar melhorias mensuráveis.

## 📋 Processo de Análise

### 1. Build e Análise (5 min)

```bash
cd nifi-frontend/src/main/frontend
npm run build:analyze
npm run analyze  # Gera bundle-report.html
```

Abra `dist/nifi/bundle-report.html` ou analise o output do terminal.

### 2. Identificar Problemas

**A. CommonJS Dependencies (Alto Impacto)**
```bash
# Ver warnings de CommonJS no build
npm run build 2>&1 | grep "is not ESM"
```

**Lista atual de dependências CommonJS:**
- prismjs/* (9 warnings) - Syntax highlighting
- clipboard (1 warning) - Copy to clipboard

**B. Chunks Grandes (>100KB)**
```bash
# Listar maiores chunks
find dist/nifi -name "*.js" -exec du -h {} \; | sort -rh | head -20
```

**C. Bibliotecas Duplicadas**
```bash
# Verificar se há imports duplicados
npm run analyze:webpack  # Se disponível
```

### 3. Estratégias de Otimização

#### A. Eliminar CommonJS Dependencies

**Prioridade 1: prismjs (9 warnings)**
- **Opção 1:** Substituir por `shiki` (ESM puro, melhor performance)
- **Opção 2:** Criar wrapper ESM dinâmico
- **Impacto:** ~15-20KB + melhor tree-shaking

**Prioridade 2: clipboard (1 warning)**
- **Solução:** Usar Clipboard API nativa
- **Impacto:** ~5KB + uma dependência a menos

**Template de migração:**
```typescript
// Antes (CommonJS)
import Prism from 'prismjs';

// Depois (ESM)
const Prism = await import('./prism-wrapper.js');
```

#### B. Lazy Loading Agressivo

Verificar módulos que podem ser lazy-loaded:
```bash
# Buscar rotas sem lazy loading
grep -r "loadChildren" apps/nifi/src/app/ --include="*.ts"
```

Candidatos:
- Settings module (usado ocasionalmente)
- Documentation (uso esporádico)
- Provenance (heavy D3.js)

#### C. Code Splitting por Recurso

**Exemplo:**
```typescript
// D3.js - só carregar quando necessário
const d3 = await import('d3');

// CodeMirror - lazy load
const { EditorView } = await import('@codemirror/view');
```

### 4. Implementação

Para cada otimização:
1. ✅ Implementar mudança
2. ✅ Rodar build
3. ✅ Comparar bundle sizes (antes/depois)
4. ✅ Validar funcionalidade
5. ✅ Documentar ganho

### 5. Medição de Resultados

```bash
# Antes
npm run build
du -sh dist/nifi/browser/

# Depois
npm run build
du -sh dist/nifi/browser/
```

## 📊 Formato do Relatório

```markdown
# Relatório de Otimização de Bundle
**Data:** [data]

## 📈 Métricas Atuais
- **Initial Bundle:** X.XX MB (XXX KB gzipped)
- **Total Lazy Chunks:** X.XX MB
- **Maiores Chunks:**
  1. chunk-XXX.js - XXX KB (descrição)
  2. chunk-YYY.js - XXX KB (descrição)

## 🚨 Problemas Identificados

### 1. CommonJS Dependencies (X warnings)
- prismjs: 9 ocorrências
- clipboard: 1 ocorrência
**Impacto estimado:** +50KB, tree-shaking comprometido

### 2. Chunks Não Otimizados
- [Lista de chunks grandes]

### 3. Bibliotecas Carregadas Desnecessariamente
- [Lista]

## 🎯 Plano de Otimização

### Fase 1: Quick Wins (1 dia)
1. Migrar clipboard para API nativa (-5KB)
2. Adicionar lazy loading em [módulo] (-XXkB)

### Fase 2: Refatoração (3 dias)
1. Substituir prismjs por shiki (-20KB, melhor perf)
2. Code splitting de D3.js (-XXkB initial)

### Fase 3: Refinamento (1 dia)
1. Tree shaking audit
2. Remove unused exports

## 📊 Ganhos Esperados
- **Total:** -XXX KB (~XX%)
- **Initial load:** -XXX KB
- **Faster parse/eval:** ~XXms

## 🧪 Validação
```bash
# Comandos para testar
npm run build
npm run test
npm run test:e2e  # Smoke test
```
```

## 🎯 Critérios de Sucesso

- ✅ Bundle size reduzido em pelo menos 10%
- ✅ Zero regressões funcionais
- ✅ Build warnings reduzidos
- ✅ Métricas before/after documentadas
- ✅ Mudanças podem ser rollback facilmente

## ⚠️ Cuidados

- **Nunca** remova dependências sem testar
- **Sempre** compare bundle sizes antes/depois
- **Valide** funcionalidade após otimizações
- **Documente** todas as mudanças

## 📚 Recursos

- [Angular Build Optimization](https://angular.dev/tools/cli/build#optimization)
- [webpack-bundle-analyzer](https://github.com/webpack-contrib/webpack-bundle-analyzer)
- [source-map-explorer](https://github.com/danvk/source-map-explorer)

---

**Meta:** Reduzir initial bundle para < 1.5 MB, lazy chunks otimizados.
