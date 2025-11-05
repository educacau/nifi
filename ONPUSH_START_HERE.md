# OnPush Conversion Project - Comece Aqui!

## Objetivo
Converter 50 componentes do NiFi Angular para usar `ChangeDetectionStrategy.OnPush` para melhorar performance.

## Arquivos Principais

### 1. JSON com Lista de Componentes
**Arquivo**: `components_onpush_priority.json`
- Lista completa dos 50 componentes prioritários
- Estrutura: id, path, name, priority, reason, ngForCount, area
- Use este arquivo para automação e integração com ferramentas

### 2. Resumo Executivo
**Arquivo**: `PRIORITY_SUMMARY.txt`
- Overview visual com estatísticas
- Top 10 componentes críticos
- Cronograma de implementação
- Benefícios esperados

### 3. Guia de Conversão
**Arquivo**: `ONPUSH_CONVERSION_GUIDE.md`
- Padrão de conversão completo
- Checklist para cada componente
- Armadilhas comuns
- Referências Angular

### 4. Exemplos de Código
**Arquivo**: `ONPUSH_EXAMPLES.md`
- 6 exemplos práticos de conversão
- Padrões recomendados
- Comparação antes/depois
- Casos de uso comuns

### 5. Scripts Auxiliares
**Arquivo**: `ONPUSH_CONVERSION_SCRIPTS.sh`
- Script para automação de conversão
- Verificar status de conversão
- Gerar relatórios
- Listar componentes pendentes

### 6. Relatórios Adicionais
**Arquivos**: 
- `ONPUSH_CONVERSION_REPORT.txt` - Relatório formal
- Outros `ONPUSH_*.md` - Documentação complementar

## Como Começar (5 Passos)

### Passo 1: Entender o Problema (15 min)
```bash
# Leia o resumo
cat PRIORITY_SUMMARY.txt
```

### Passo 2: Estudar a Documentação (30 min)
```bash
# Leia o guia completo
cat ONPUSH_CONVERSION_GUIDE.md

# Estude os exemplos
cat ONPUSH_EXAMPLES.md
```

### Passo 3: Preparar Ambiente (10 min)
```bash
# Fazer backup
git stash

# Criar branch
git checkout -b feature/onpush-conversion
```

### Passo 4: Começar Conversão (1-2 horas)
```bash
# Abrir o primeiro componente (Canvas)
# Caminho: nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/flow-designer/ui/canvas/canvas.component.ts

# Aplicar padrão de conversão:
# 1. Adicionar: changeDetection: ChangeDetectionStrategy.OnPush
# 2. Injetar ChangeDetectorRef se necessário
# 3. Chamar markForCheck() quando dados mudam
# 4. Salvar e testar

# Ver exemplos em ONPUSH_EXAMPLES.md para orientação específica
```

### Passo 5: Testar e Validar (2 horas)
```bash
# Executar testes
npm test

# Performance profiling (Chrome DevTools)
# Comparar change detection cycles antes/depois

# Commit
git add .
git commit -m "feat(onpush): convert Canvas component to OnPush"
```

## Ordem Recomendada de Conversão

### Semana 1-2: Canvas Components (HIGH Priority)
1. Canvas (item 2) - CRÍTICO
2. Header (item 11) - CRÍTICO
3. GraphControls (item 5) - CRÍTICO
4. Footer (item 4) - HIGH
5. Navigation/Operation Controls - HIGH

### Semana 3: Connection Components (HIGH Priority)
1. CreateConnection - HIGH
2. EditConnection - HIGH
3. Source/Destination Components (10 componentes)

### Semana 4: Summary Tables (HIGH Priority)
1. ProcessorStatusTable - HIGH
2. ConnectionStatusTable - HIGH
3. ProcessGroupStatusTable - HIGH
4. PortStatusTable - HIGH
5. SummaryTableFilter - HIGH

### Semana 5: Remaining High Priority
- Remaining Flow Designer components

### Semana 6: Medium Priority Components
- Flow Designer listings
- Settings/Registry components

## Checklist Por Componente

Antes de fazer commit, certifique-se:

```
[ ] Componente renderiza corretamente
[ ] Inputs funcionam
[ ] Outputs funcionam
[ ] Dados aparecem na tela quando mudam
[ ] Sem console errors
[ ] Chrome DevTools mostra menos change detection
[ ] Testes unitários passam
[ ] Testes e2e passam
```

## Usando os Scripts

```bash
# Ver status de conversão
./ONPUSH_CONVERSION_SCRIPTS.sh status apps/nifi/src/app/pages

# Listar componentes pendentes
./ONPUSH_CONVERSION_SCRIPTS.sh list apps/nifi/src/app/pages/flow-designer

# Gerar relatório
./ONPUSH_CONVERSION_SCRIPTS.sh report apps/nifi/src/app/pages
```

## FAQ Rápido

**P: Meu componente usa Subject - o que fazer?**
A: Use padrão 2 do ONPUSH_EXAMPLES.md - chamar `markForCheck()` na subscription.

**P: Como saber se o componente tem async pipe?**
A: Procure por `| async` no template. Se usar, o OnPush funciona automaticamente!

**P: Preciso injetar ChangeDetectorRef?**
A: Só se tiver Subject/Observable com subscribe() - não se usar async pipe.

**P: Como testar se funciona?**
A: Interaja com o componente e veja se mudanças aparecem. Use DevTools para confirmar.

**P: Posso converter todos de uma vez?**
A: Não - faça um por vez para isolar problemas. Converja em lotes de 5-10.

## Métricas de Sucesso

Após conversão completa esperamos:

- 30-40% redução em CPU usage
- 25-35% redução em change detection time
- Melhor responsividade no canvas
- Menos lag com fluxos complexos

## Próximas Ações

1. Leia `PRIORITY_SUMMARY.txt` agora
2. Abra `ONPUSH_EXAMPLES.md` para estudo
3. Crie branch e comece com Canvas
4. Após primeiro componente, os outros ficam mais fáceis!

## Dúvidas?

Consulte:
- `ONPUSH_CONVERSION_GUIDE.md` - Tudo sobre OnPush
- `ONPUSH_EXAMPLES.md` - Exemplos práticos
- `components_onpush_priority.json` - Lista detalhada

---

**Boa sorte! 🚀**

A conversão para OnPush é uma das melhores maneiras de melhorar performance em aplicações Angular.

