# 📋 Plano de Ação - Melhorias do Frontend Apache NiFi

**Versão:** 1.0
**Data:** 2025-11-04
**Score Atual:** 83/100
**Score Meta:** 92/100
**Prazo:** 6 meses

---

## 🎯 Objetivo

Implementar melhorias estratégicas no frontend Angular do Apache NiFi para aumentar:
- **Performance** (OnPush, Virtual Scrolling)
- **Manutenibilidade** (Standalone Components)
- **Qualidade** (Cobertura de Testes)
- **Acessibilidade** (WCAG 2.1 AA completo)

---

## 📊 Métricas de Sucesso

| Métrica | Atual | Meta | Prazo |
|---------|-------|------|-------|
| Score Geral | 83/100 | 92/100 | 6 meses |
| OnPush Components | 1% | 70% | 3 meses |
| Standalone Components | 7% | 80% | 6 meses |
| Test Coverage | ? | 85% | 4 meses |
| Virtual Scrolling | 0 | 5+ tabelas | 3 meses |
| Acessibilidade (Axe) | ? | 0 violações críticas | 2 meses |

---

## 🗓️ Roadmap Geral

```
Mês 1-2:  ⚡ Performance (OnPush + Virtual Scrolling)
Mês 2-3:  🧪 Testing (Cobertura + CI/CD)
Mês 3-4:  ♿ Acessibilidade (Auditoria + Correções)
Mês 4-6:  🔄 Migração (Standalone Components)
Mês 6:    📈 Revisão e Auditoria Final
```

---

# 🔥 FASE 1: Performance (Mês 1-2)

## Prioridade: CRÍTICA

### 1.1 Change Detection Strategy - OnPush

**Problema:** Apenas 2 de 220 componentes usam OnPush (1%)
**Impacto:** Performance degradada, especialmente em tabelas e listas
**Score Esperado:** +4 pontos (Performance: 8→12/10)

#### Plano de Implementação

**Semana 1-2: Análise e Preparação**
```bash
# 1. Identificar componentes críticos
cd nifi-frontend/src/main/frontend/apps/nifi/src/app

# Priorizar componentes que:
# - Renderizam listas grandes (tables)
# - Atualizam frequentemente
# - São filhos de componentes já convertidos
```

**Componentes Prioritários (Ordem):**
1. **Flow Designer Components** (alto impacto)
   - `canvas/items/flow/canvas-items.component.ts`
   - `canvas/items/processor/processor.component.ts`
   - `canvas/items/connection/connection.component.ts`

2. **Summary Components** (tabelas grandes)
   - `pages/summary/ui/process-group-summary/process-group-summary.component.ts`
   - `pages/summary/ui/processor-summary/processor-summary.component.ts`

3. **Settings Components**
   - `pages/settings/ui/reporting-tasks/reporting-task-table.component.ts`
   - `pages/settings/ui/parameter-providers/parameter-providers-table.component.ts`

**Semana 3-4: Conversão de Componentes**

**Template de Conversão:**
```typescript
// ANTES
@Component({
  selector: 'nifi-processor-summary',
  templateUrl: './processor-summary.component.html',
  styleUrls: ['./processor-summary.component.scss']
})
export class ProcessorSummaryComponent {
  @Input() processors: ProcessorEntity[];

  constructor(private cdr: ChangeDetectorRef) {}
}

// DEPOIS
@Component({
  selector: 'nifi-processor-summary',
  templateUrl: './processor-summary.component.html',
  styleUrls: ['./processor-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush  // ✅ Adicionar
})
export class ProcessorSummaryComponent {
  // ✅ Converter para Observables quando possível
  @Input() set processors(value: ProcessorEntity[]) {
    this._processors$.next(value);
  }

  private _processors$ = new BehaviorSubject<ProcessorEntity[]>([]);
  processors$ = this._processors$.asObservable();

  constructor(private cdr: ChangeDetectorRef) {}

  // ✅ Usar markForCheck quando necessário
  refresh() {
    this.cdr.markForCheck();
  }
}
```

**Checklist de Conversão:**
```typescript
// ✅ ANTES de converter para OnPush:
// 1. Garantir que @Input() são imutáveis (usar spread/clone)
// 2. Substituir mutações diretas por novas referências
// 3. Usar async pipe no template quando possível
// 4. Adicionar trackBy em *ngFor
// 5. Verificar eventos que disparam change detection manual

// Exemplo de trackBy
trackByProcessorId(index: number, item: ProcessorEntity): string {
  return item.id;
}
```

**Semana 5-6: Testes e Validação**
```bash
# Executar testes unitários
nx test nifi --verbose

# Testar performance visual
# - Abrir NiFi UI
# - Carregar flow grande (100+ processadores)
# - Monitorar com Chrome DevTools
# - Performance tab: verificar recalculations

# Comparar métricas:
# ANTES: X recalculations/segundo
# DEPOIS: Y recalculations/segundo (esperado: 60-80% redução)
```

**Meta Fase 1.1:**
- ✅ 50 componentes convertidos (23% → meta intermediária)
- ✅ Componentes críticos (Flow Designer, Summary) convertidos
- ✅ Testes passando
- ✅ Performance visualmente melhor

---

### 1.2 Virtual Scrolling

**Problema:** Tabelas grandes renderizam todos os itens
**Impacto:** Performance degradada com 500+ itens
**Score Esperado:** +2 pontos (Performance: 8→10/10)

#### Componentes Alvo

**Prioridade 1 (Semana 7-8):**
1. `pages/summary/ui/process-group-summary/process-group-summary.component.html`
2. `pages/summary/ui/processor-summary/processor-summary.component.html`
3. `pages/provenance/ui/provenance-event-listing/provenance-event-table.component.html`

**Implementação:**
```typescript
// 1. Instalar dependência (já está no @angular/cdk)
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';

// 2. Adicionar ao component
@Component({
  // ...
  imports: [
    // ... outros imports
    ScrollingModule
  ]
})

// 3. Template
@Component({
  template: `
    <cdk-virtual-scroll-viewport
      itemSize="48"
      class="viewport-container">

      <table mat-table [dataSource]="dataSource">
        <tr mat-row
            *cdkVirtualFor="let row of dataSource.data; trackBy: trackByFn">
        </tr>
      </table>
    </cdk-virtual-scroll-viewport>
  `,
  styles: [`
    .viewport-container {
      height: 600px;  /* Altura fixa necessária */
      overflow: auto;
    }
  `]
})
```

**Ajustes Necessários:**
```typescript
// Para tabelas Material:
// 1. Substituir *ngFor por *cdkVirtualFor
// 2. Adicionar itemSize (altura de cada linha)
// 3. Definir altura do viewport
// 4. Manter sticky header funcionando

// Exemplo completo:
<div class="table-container" [style.height.px]="tableHeight">
  <cdk-virtual-scroll-viewport
    itemSize="48"
    minBufferPx="200"
    maxBufferPx="400">

    <table mat-table [dataSource]="dataSource" matSort>
      <!-- Header row (sticky) -->
      <tr mat-header-row
          *matHeaderRowDef="displayedColumns; sticky: true">
      </tr>

      <!-- Data rows (virtual) -->
      <tr mat-row
          *cdkVirtualFor="let row of dataSource.data;
                          trackBy: trackById"
          [class.selected]="isSelected(row)">
      </tr>
    </table>
  </cdk-virtual-scroll-viewport>
</div>
```

**Testes de Performance:**
```typescript
// Criar dataset de teste grande
describe('VirtualScrolling Performance', () => {
  it('should render 10000 items smoothly', () => {
    const items = generateMockData(10000);
    component.dataSource.data = items;
    fixture.detectChanges();

    // Verificar que apenas ~20 itens estão no DOM
    const renderedRows = fixture.nativeElement.querySelectorAll('mat-row');
    expect(renderedRows.length).toBeLessThan(30);
  });
});
```

**Meta Fase 1.2:**
- ✅ 5 tabelas críticas com virtual scrolling
- ✅ Performance com 1000+ itens: smooth 60fps
- ✅ Sticky headers funcionando
- ✅ Ordenação/filtro preservados

---

# 🧪 FASE 2: Testing (Mês 2-3)

## Prioridade: ALTA

### 2.1 Cobertura de Testes

**Problema:** Cobertura real desconhecida, sem relatórios
**Meta:** 85% de cobertura
**Score Esperado:** +3 pontos (Testing: 7→10/10)

#### Semana 9-10: Setup de Cobertura

**1. Configurar relatórios:**
```json
// apps/nifi/project.json
{
  "targets": {
    "test": {
      "options": {
        "coverage": true,
        "coverageReporters": ["html", "lcov", "text-summary"],
        "coverageDirectory": "coverage/apps/nifi",
        "collectCoverageFrom": [
          "src/**/*.ts",
          "!src/**/*.spec.ts",
          "!src/**/*.mock.ts",
          "!src/**/index.ts"
        ]
      }
    }
  }
}
```

**2. Executar análise inicial:**
```bash
# Gerar relatório de cobertura
nx test nifi --coverage --codeCoverage

# Abrir relatório
open coverage/apps/nifi/index.html

# Identificar gaps:
# - Statements: X%
# - Branches: Y%
# - Functions: Z%
# - Lines: W%
```

#### Semana 11-14: Aumentar Cobertura

**Estratégia por tipo de arquivo:**

**1. Components (Meta: 80%)**
```typescript
// Focar em:
// - Lifecycle hooks (ngOnInit, ngOnDestroy)
// - @Input() changes
// - Event handlers
// - Public methods

describe('ProcessorComponent', () => {
  it('should initialize with processor data', () => {
    component.processor = mockProcessor;
    component.ngOnInit();
    expect(component.displayName).toBe('MockProcessor');
  });

  it('should handle selection', () => {
    const spy = jest.spyOn(component.processorSelected, 'emit');
    component.selectProcessor();
    expect(spy).toHaveBeenCalled();
  });
});
```

**2. Services (Meta: 90%)**
```typescript
// Testar:
// - Chamadas HTTP
// - Error handling
// - Transformações de dados

describe('FlowService', () => {
  it('should load flow', (done) => {
    service.loadFlow().subscribe({
      next: (flow) => {
        expect(flow).toBeDefined();
        done();
      }
    });

    const req = httpMock.expectOne('/nifi-api/flow/process-groups/root');
    req.flush(mockFlowResponse);
  });

  it('should handle errors', (done) => {
    service.loadFlow().subscribe({
      error: (error) => {
        expect(error.status).toBe(500);
        done();
      }
    });

    const req = httpMock.expectOne('/nifi-api/flow/process-groups/root');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
  });
});
```

**3. Effects (Meta: 85%)**
```typescript
// Testar:
// - Actions disparadas
// - Chamadas de serviços
// - Actions resultantes (success/failure)

describe('FlowEffects', () => {
  it('should load flow on loadFlow action', (done) => {
    const action = FlowActions.loadFlow({ request: mockRequest });
    const outcome = FlowActions.loadFlowSuccess({ response: mockResponse });

    actions$ = hot('-a', { a: action });
    const expected = cold('-b', { b: outcome });

    expect(effects.loadFlow$).toBeObservable(expected);
    done();
  });
});
```

**4. Reducers (Meta: 95%)**
```typescript
// Testar:
// - Estado inicial
// - Cada action
// - Imutabilidade

describe('flowReducer', () => {
  it('should handle loadFlowSuccess', () => {
    const action = FlowActions.loadFlowSuccess({ response: mockResponse });
    const result = flowReducer(initialState, action);

    expect(result.flow).toBe(mockResponse.flow);
    expect(result.status).toBe('success');
  });

  it('should maintain immutability', () => {
    const action = FlowActions.loadFlowSuccess({ response: mockResponse });
    const result = flowReducer(initialState, action);

    expect(result).not.toBe(initialState);
    expect(initialState.flow).toBeNull();
  });
});
```

**5. Selectors (Meta: 90%)**
```typescript
// Testar:
// - Seleção de dados
// - Memoization
// - Composição

describe('Flow Selectors', () => {
  it('should select flow', () => {
    const state = { flow: mockFlowState };
    expect(selectFlow.projector(state)).toBe(mockFlowState.flow);
  });

  it('should memoize selection', () => {
    const state = { flow: mockFlowState };
    const result1 = selectFlow.projector(state);
    const result2 = selectFlow.projector(state);

    expect(result1).toBe(result2);
  });
});
```

#### Semana 15: CI/CD Integration

**1. GitHub Actions (ou equivalente):**
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 22

      - name: Install dependencies
        run: npm ci

      - name: Run tests with coverage
        run: npx nx test nifi --coverage --ci

      - name: Check coverage thresholds
        run: |
          npx jest --coverage --coverageThreshold='{
            "global": {
              "statements": 85,
              "branches": 80,
              "functions": 85,
              "lines": 85
            }
          }'

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

**2. Coverage Badge:**
```markdown
# README.md
![Coverage](https://img.shields.io/codecov/c/github/apache/nifi)
```

**Meta Fase 2:**
- ✅ Cobertura: 85%+ (statements, branches, functions, lines)
- ✅ CI/CD com verificação de cobertura
- ✅ 0 testes falhando
- ✅ Badge de cobertura no README

---

# ♿ FASE 3: Acessibilidade (Mês 3-4)

## Prioridade: ALTA

### 3.1 Auditoria e Correções

**Problema:** Skip links ausentes, landmarks inconsistentes
**Meta:** 0 violações críticas Axe-core
**Score Esperado:** +2 pontos (Acessibilidade: 8→10/10)

#### Semana 16-17: Auditoria Automatizada

**1. Setup Axe-core:**
```typescript
// apps/nifi-e2e/src/support/a11y.ts
import { injectAxe, checkA11y, configureAxe } from 'axe-playwright';

export async function runAccessibilityAudit(page: Page, url: string) {
  await page.goto(url);
  await injectAxe(page);

  const results = await checkA11y(page, null, {
    detailedReport: true,
    detailedReportOptions: {
      html: true
    }
  });

  return results;
}
```

**2. Executar em todas as páginas:**
```typescript
// apps/nifi-e2e/src/e2e/a11y.spec.ts
describe('Accessibility Audit', () => {
  const pages = [
    '/nifi',
    '/nifi/summary',
    '/nifi/settings',
    '/nifi/provenance',
    '/nifi/users',
    '/nifi/access-policies'
  ];

  pages.forEach(pagePath => {
    it(`should have no accessibility violations on ${pagePath}`, async () => {
      await page.goto(pagePath);
      await injectAxe(page);

      const violations = await checkA11y(page, null, {
        rules: {
          'color-contrast': { enabled: true },
          'label': { enabled: true },
          'button-name': { enabled: true },
          'link-name': { enabled: true }
        }
      });

      expect(violations).toHaveLength(0);
    });
  });
});
```

**3. Gerar relatório:**
```bash
# Executar auditoria
nx e2e nifi-e2e --spec=a11y.spec.ts

# Resultado esperado:
# ❌ Violations encontradas:
#    - Missing form labels: 15
#    - Low contrast: 8
#    - Missing alt text: 3
#    - Landmark regions: 5
```

#### Semana 18-20: Correções

**1. Skip Links:**
```typescript
// apps/nifi/src/app/app.component.ts
@Component({
  template: `
    <!-- Skip links -->
    <a href="#main-content" class="skip-link">
      Skip to main content
    </a>
    <a href="#main-navigation" class="skip-link">
      Skip to navigation
    </a>

    <!-- Navigation -->
    <nav id="main-navigation" aria-label="Main navigation">
      <nifi-navigation />
    </nav>

    <!-- Main content -->
    <main id="main-content" role="main">
      <router-outlet />
    </main>
  `,
  styles: [`
    .skip-link {
      position: absolute;
      top: -40px;
      left: 0;
      z-index: 100;
      padding: 8px;
      background: var(--primary-color);
      color: white;

      &:focus {
        top: 0;
      }
    }
  `]
})
```

**2. Landmarks:**
```html
<!-- Adicionar em cada página principal -->

<!-- Summary page -->
<main role="main" aria-label="Flow Summary">
  <header>
    <h1>Flow Summary</h1>
  </header>

  <section aria-label="Process Groups">
    <!-- ... -->
  </section>

  <aside aria-label="Filters">
    <!-- ... -->
  </aside>
</main>

<!-- Settings page -->
<main role="main" aria-label="Settings">
  <nav aria-label="Settings navigation">
    <!-- Tabs -->
  </nav>

  <section aria-label="Settings content">
    <!-- ... -->
  </section>
</main>
```

**3. Form Labels:**
```html
<!-- ANTES (❌ violação) -->
<input type="text" placeholder="Search..." />

<!-- DEPOIS (✅ acessível) -->
<label for="search-input" class="visually-hidden">
  Search processors
</label>
<input
  id="search-input"
  type="text"
  placeholder="Search..."
  aria-label="Search processors" />
```

**4. Contraste de Cores:**
```scss
// libs/shared/src/assets/styles/_colors.scss

// ANTES (❌ contraste 3.2:1)
$text-muted: #999999;
$background: #ffffff;

// DEPOIS (✅ contraste 4.5:1+)
$text-muted: #757575;  // AA compliant
$background: #ffffff;

// Verificar com ferramenta:
// https://webaim.org/resources/contrastchecker/
```

**5. Focus Management:**
```typescript
// Após abrir dialog, focar primeiro elemento
@Component({
  // ...
})
export class CreateProcessorComponent implements AfterViewInit {
  @ViewChild('filterInput') filterInput!: ElementRef;

  ngAfterViewInit() {
    // Focar input ao abrir dialog
    setTimeout(() => {
      this.filterInput.nativeElement.focus();
    }, 100);
  }
}
```

**6. Keyboard Navigation:**
```typescript
// Melhorar navegação por teclado em tabelas
<table
  role="grid"
  aria-label="Processor list"
  (keydown)="handleKeydown($event)">

  <tbody role="rowgroup">
    <tr role="row"
        *ngFor="let item of items"
        [attr.aria-selected]="isSelected(item)"
        tabindex="0">
      <td role="gridcell">{{ item.name }}</td>
    </tr>
  </tbody>
</table>

handleKeydown(event: KeyboardEvent) {
  const key = event.key;
  if (key === 'ArrowDown') {
    // Mover para próxima linha
    this.selectNext();
    event.preventDefault();
  } else if (key === 'ArrowUp') {
    // Mover para linha anterior
    this.selectPrevious();
    event.preventDefault();
  } else if (key === ' ' || key === 'Enter') {
    // Ativar item
    this.activateSelected();
    event.preventDefault();
  }
}
```

**Meta Fase 3:**
- ✅ 0 violações críticas Axe-core
- ✅ Skip links implementados
- ✅ Landmarks em todas as páginas
- ✅ 100% dos formulários com labels
- ✅ Contraste WCAG AA em todos os textos
- ✅ Testes E2E de acessibilidade passando

---

# 🔄 FASE 4: Standalone Components (Mês 4-6)

## Prioridade: MÉDIA

### 4.1 Migração Gradual

**Problema:** 93% dos componentes usam NgModules
**Meta:** 80% standalone
**Score Esperado:** +2 pontos (Componentes: 13→15/15)

#### Estratégia de Migração

**Ordem de Conversão:**
1. **Novos componentes** (sempre standalone)
2. **Componentes UI comuns** (libs/shared)
3. **Componentes de diálogo**
4. **Componentes de página**
5. **Remover NgModules**

#### Semana 21-26: Migração

**Semana 21-22: Shared Components**
```typescript
// ANTES: libs/shared/src/components/property-table/property-table.component.ts
@Component({
  selector: 'property-table',
  templateUrl: './property-table.component.html',
  styleUrls: ['./property-table.component.scss']
})
export class PropertyTableComponent { }

// Module:
@NgModule({
  declarations: [PropertyTableComponent],
  imports: [CommonModule, MatTableModule, MatSortModule],
  exports: [PropertyTableComponent]
})
export class PropertyTableModule { }

// DEPOIS: Standalone
@Component({
  selector: 'property-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './property-table.component.html',
  styleUrls: ['./property-table.component.scss']
})
export class PropertyTableComponent { }

// Remover module, exportar diretamente do index.ts
export * from './property-table.component';
```

**Semana 23-24: Dialog Components**
```typescript
// Componentes de dialog são bons candidatos
// - Isolados
// - Já importam dependências
// - Fácil de testar

// extension-creation ✅ (já é standalone)
// controller-service-table (converter)
// parameter-table (converter)
// property-editor (converter)
```

**Semana 25-26: Page Components**
```typescript
// Converter páginas principais
// Começar pelas menores

// 1. About page (simples)
// 2. Bulletins page
// 3. Counters page
// 4. Settings pages (um por vez)
// 5. Flow designer (complexo, deixar por último)
```

**Ferramentas de Migração:**
```bash
# Angular Schematic para conversão automática
ng generate @angular/core:standalone

# Converter componente específico
ng generate @angular/core:standalone \
  --path=apps/nifi/src/app/pages/summary/ui/summary-listing

# Converter todos os componentes de um diretório
find apps/nifi/src/app/ui/common -name "*.component.ts" \
  -exec ng generate @angular/core:standalone --path={} \;
```

**Checklist de Conversão:**
```typescript
// ✅ Pré-conversão:
// 1. Componente tem testes?
// 2. Dependências claramente definidas?
// 3. Não usa injeção circular?

// ✅ Conversão:
// 1. Adicionar standalone: true
// 2. Mover imports do module para component
// 3. Remover do NgModule.declarations
// 4. Exportar diretamente do index.ts

// ✅ Pós-conversão:
// 1. Testes passam?
// 2. Build sem erros?
// 3. Aplicação funciona?
// 4. Sem warnings de dependências
```

**Meta Fase 4:**
- ✅ 176 componentes convertidos (80%)
- ✅ Todos os componentes shared convertidos
- ✅ NgModules reduzidos de 42 para ~10
- ✅ Bundle size reduzido em ~5-10%
- ✅ Testes 100% passando

---

# 📈 FASE 5: Revisão Final (Mês 6)

## Prioridade: VALIDAÇÃO

### 5.1 Auditoria Final

**Semana 27:**
```bash
# Executar auditoria completa novamente
nx run frontend-audit

# Comparar scores:
# Score Inicial: 83/100
# Score Final: 92/100 (meta)

# Breakdown esperado:
# - Arquitetura: 18/20 → 18/20 (=)
# - Stack: 15/15 → 15/15 (=)
# - State: 14/15 → 14/15 (=)
# - Componentes: 13/15 → 15/15 (+2)
# - Testing: 7/10 → 10/10 (+3)
# - Performance: 8/10 → 10/10 (+2)
# - Acessibilidade: 8/10 → 10/10 (+2)
# - Code Quality: 5/5 → 5/5 (=)
```

### 5.2 Documentação

**Semana 28:**
```markdown
# Criar documentação de melhorias
docs/
├── PERFORMANCE.md
│   ├── Change Detection Strategy
│   ├── Virtual Scrolling
│   └── Bundle Optimization
├── TESTING.md
│   ├── Coverage Requirements
│   ├── Testing Patterns
│   └── CI/CD Integration
├── ACCESSIBILITY.md (atualizar)
│   ├── Skip Links
│   ├── Landmarks
│   └── WCAG Compliance
└── MIGRATION-STANDALONE.md
    ├── Strategy
    ├── Examples
    └── Troubleshooting
```

### 5.3 Apresentação de Resultados

**Semana 29:**
```markdown
# Preparar apresentação
1. Métricas antes/depois
2. Performance gains (screenshots, metrics)
3. Test coverage dashboard
4. Accessibility report
5. Bundle size comparison
6. Lessons learned
7. Next steps
```

---

# 📊 Tracking e Métricas

## Dashboard de Progresso

```markdown
### Performance
- [ ] OnPush em Flow Designer (10 components)
- [ ] OnPush em Summary (8 components)
- [ ] OnPush em Settings (6 components)
- [ ] Virtual Scrolling em Summary tables (3)
- [ ] Virtual Scrolling em Provenance (1)
- [ ] Virtual Scrolling em Queue listing (1)

### Testing
- [ ] Coverage setup configurado
- [ ] Coverage >= 85% (statements)
- [ ] Coverage >= 80% (branches)
- [ ] CI/CD com coverage check
- [ ] Badge de coverage

### Acessibilidade
- [ ] Skip links implementados
- [ ] Landmarks em todas as páginas principais
- [ ] Form labels 100%
- [ ] Contraste WCAG AA 100%
- [ ] Testes Axe-core passando
- [ ] 0 violações críticas

### Standalone
- [ ] Shared components (12 → 12 convertidos)
- [ ] Dialog components (20 → 20 convertidos)
- [ ] Page components (20 → 20 convertidos)
- [ ] 80% total convertidos (176/220)
- [ ] NgModules reduzidos (42 → 10)
```

## KPIs Semanais

```typescript
interface WeeklyMetrics {
  week: number;
  onPushConverted: number;
  testCoverage: number;
  a11yViolations: number;
  standaloneConverted: number;
  score: number;
}

// Tracking semanal
const weeklyProgress: WeeklyMetrics[] = [
  { week: 1, onPushConverted: 5, testCoverage: 0, a11yViolations: 0, standaloneConverted: 16, score: 83 },
  { week: 2, onPushConverted: 10, testCoverage: 0, a11yViolations: 0, standaloneConverted: 16, score: 84 },
  // ... continuar
  { week: 26, onPushConverted: 154, testCoverage: 85, a11yViolations: 0, standaloneConverted: 176, score: 92 }
];
```

---

# ⚠️ Riscos e Mitigações

## Riscos Identificados

### 1. Risco: Regressões de Funcionalidade
**Probabilidade:** Média
**Impacto:** Alto
**Mitigação:**
- Testes extensivos antes/depois de cada mudança
- Feature flags para rollback rápido
- Code review rigoroso
- Testing em staging antes de production

### 2. Risco: Performance Piorada Temporariamente
**Probabilidade:** Baixa
**Impacto:** Médio
**Mitigação:**
- Benchmark antes/depois
- Converter componentes gradualmente
- Monitorar métricas em produção
- Rollback se necessário

### 3. Risco: Equipe sobrecarregada
**Probabilidade:** Média
**Impacto:** Médio
**Mitigação:**
- Distribuir trabalho ao longo de 6 meses
- Priorizar mudanças de alto impacto
- Automatizar o que for possível
- Pedir ajuda da comunidade se necessário

### 4. Risco: Breaking Changes em Dependências
**Probabilidade:** Baixa
**Impacto:** Alto
**Mitigação:**
- Lock de versões (package-lock.json)
- Testar updates em branch separado
- Seguir changelog das dependências
- Manter dependências atualizadas gradualmente

---

# 🎯 Critérios de Aceitação

## Fase 1: Performance
- [ ] 70% componentes com OnPush (154/220)
- [ ] 5+ tabelas com virtual scrolling
- [ ] Performance visual melhor (60fps consistente)
- [ ] Bundle size mantido ou reduzido

## Fase 2: Testing
- [ ] Coverage >= 85% (statements)
- [ ] Coverage >= 80% (branches)
- [ ] CI/CD configurado com coverage check
- [ ] 0 testes falhando

## Fase 3: Acessibilidade
- [ ] 0 violações críticas Axe-core
- [ ] Skip links funcionando
- [ ] Landmarks em todas as páginas
- [ ] WCAG 2.1 AA completo

## Fase 4: Standalone
- [ ] 80% componentes standalone (176/220)
- [ ] NgModules reduzidos (42 → 10)
- [ ] Testes 100% passando
- [ ] Build sem warnings

## Fase 5: Final
- [ ] Score >= 92/100
- [ ] Documentação completa
- [ ] Apresentação preparada
- [ ] Sign-off da equipe

---

# 📚 Recursos e Referências

## Documentação Angular
- [Change Detection](https://angular.dev/best-practices/runtime-performance)
- [Standalone Components](https://angular.dev/guide/components/importing)
- [Virtual Scrolling](https://material.angular.io/cdk/scrolling/overview)
- [Testing](https://angular.dev/guide/testing)
- [Accessibility](https://angular.dev/best-practices/a11y)

## Ferramentas
- [Axe DevTools](https://www.deque.com/axe/devtools/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [Jest Coverage](https://jestjs.io/docs/configuration#collectcoverage-boolean)

## WCAG Guidelines
- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)
- [WebAIM Checklist](https://webaim.org/standards/wcag/checklist)

---

# 📞 Contato e Suporte

**Dúvidas sobre o plano:**
- Abrir issue no repositório
- Consultar documentação do Angular
- Pedir ajuda da comunidade Apache NiFi

**Tracking de progresso:**
- Dashboard semanal
- Reuniões de status quinzenais
- Reports mensais

---

**Última atualização:** 2025-11-04
**Versão do plano:** 1.0
**Próxima revisão:** 2025-11-11 (após primeira semana)