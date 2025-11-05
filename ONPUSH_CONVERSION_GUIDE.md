# Guia de Conversão para ChangeDetectionStrategy.OnPush

## Resumo Executivo

Identificamos **50 componentes prioritários** para conversão para `ChangeDetectionStrategy.OnPush` no NiFi 2.6.0.

- **55 componentes HIGH priority** (61.8%) - Maior impacto em performance
- **34 componentes MEDIUM priority** (38.2%) - Impacto moderado
- **1 componente** já usa OnPush (FlowStatus)

## Distribuição por Área

### Flow Designer (52 componentes - 58%)
Componentes do canvas que sofrem renderização frequente durante manipulação do fluxo:
- Canvas e controles gráficos
- Headers e footers
- Diálogos e componentes de edição
- Componentes de conexão (source/destination)

**Impacto**: CRÍTICO - Melhoraria imediata em responsividade

### Summary Pages (20 componentes - 22%)
Tabelas que exibem status de componentes do flow:
- ComponentStatusTable, ProcessorStatusTable
- ConnectionStatusTable, ProcessGroupStatusTable
- PortStatusTable, RemoteProcessGroupStatusTable
- Cluster summary tables

**Impacto**: ALTO - Performance em leitura de muitos dados

### Settings Pages (17 componentes - 19%)
Componentes de configuração e gerenciamento:
- Parameter Providers tables
- Registry Clients tables
- Reporting Tasks tables
- Flow Analysis Rules tables

**Impacto**: MÉDIO - Menos renderização, mas ainda beneficiado

## Top 10 Componentes para Iniciar

1. **Canvas** (`flow-designer/ui/canvas/canvas.component.ts`)
2. **Header** (`flow-designer/ui/canvas/header/header.component.ts`)
3. **GraphControls** (`flow-designer/ui/canvas/graph-controls/graph-controls.component.ts`)
4. **ProcessorStatusTable** (`summary/ui/processor-status-listing/processor-status-table/`)
5. **ConnectionStatusTable** (`summary/ui/connection-status-listing/connection-status-table/`)
6. **ProcessGroupStatusTable** (`summary/ui/process-group-status-listing/process-group-status-table/`)
7. **PortStatusTable** (`summary/ui/common/port-status-table/port-status-table.component.ts`)
8. **CreateConnection** (`flow-designer/ui/canvas/items/connection/create-connection/`)
9. **EditProcessor** (`flow-designer/ui/canvas/items/processor/edit-processor/`)
10. **SummaryTableFilter** (`summary/ui/common/summary-table-filter/`)

## Plano de Ação

### Fase 1: Flow Designer (Semanas 1-3)
1. Converter Canvas e componentes relacionados
2. Implementar detecção de mudanças manual onde necessário
3. Testes intensivos com manipulação de fluxo real
4. Performance profiling

### Fase 2: Summary Tables (Semana 4-5)
1. Converter tabelas de status
2. Validar atualização de dados em tempo real
3. Testar com filters e sorting
4. Performance profiling

### Fase 3: Settings Pages (Semana 6)
1. Converter componentes de configuração
2. Testes gerais
3. Revisão final

## Padrão de Conversão

### Antes
```typescript
@Component({
  selector: 'app-my-component',
  templateUrl: './my-component.component.html',
  styleUrls: ['./my-component.component.scss']
})
export class MyComponent implements OnInit {
  @Input() data: any;
  // ...
}
```

### Depois
```typescript
import { ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-my-component',
  templateUrl: './my-component.component.html',
  styleUrls: ['./my-component.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyComponent implements OnInit {
  @Input() data: any;

  constructor(private cdr: ChangeDetectorRef) {}

  // Quando dados mudam via Subject/Observable:
  method() {
    this.cdr.markForCheck(); // Se dados mudaram
  }
}
```

## Checklist para Cada Conversão

- [ ] Adicionar `ChangeDetectionStrategy.OnPush` ao @Component
- [ ] Injetar `ChangeDetectorRef` se necessário
- [ ] Converter inputs para usar `@Input()` imutáveis
- [ ] Revisar todos os Subject/Observable:
  - [ ] Usar `async pipe` no template quando possível
  - [ ] Chamar `markForCheck()` após mudanças de dados
  - [ ] Considerar `OnPush` para componentes filhos também
- [ ] Remover `ngAfterViewInit` desnecessário
- [ ] Testar:
  - [ ] Mudanças de entrada funcionam
  - [ ] Atualizações de dados são visíveis
  - [ ] Interações do usuário disparam detecção
  - [ ] Performance melhorou

## Armadilhas Comuns

1. **Esquecer async pipe**: Use `{{ data$ | async }}` em templates
2. **Não usar markForCheck()**: Quando dados mudam via Subject
3. **Esquecer injetar ChangeDetectorRef**: Necessário para marcar mudanças
4. **Não testar fluxos complexos**: Testar com múltiplas atualizações
5. **Componentes filhos**: Podem ainda ter detecção Default

## Performance Expected

Com OnPush bem implementado, esperamos:
- 30-40% redução em change detection cycles
- Melhoria perceptível em responsividade do canvas
- Redução em CPU usage durante updates

## Referências

- [Angular Change Detection](https://angular.io/guide/change-detection)
- [OnPush Strategy](https://angular.io/api/core/ChangeDetectionStrategy)
- [ChangeDetectorRef API](https://angular.io/api/core/ChangeDetectorRef)

## Arquivo de Análise

Ver `components_onpush_priority.json` para lista completa com:
- Caminho do arquivo
- Nome do componente
- Prioridade
- Motivo da priorização
- Contagem de *ngFor (se houver)
