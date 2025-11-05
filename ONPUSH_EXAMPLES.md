# Exemplos de Implementação OnPush

## Exemplo 1: Componente Simples com Input

### Antes (Default Change Detection)
```typescript
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-status-card',
  templateUrl: './status-card.component.html'
})
export class StatusCardComponent implements OnInit {
  @Input() status: string;
  @Input() data: any;
}
```

### Depois (OnPush)
```typescript
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-status-card',
  templateUrl: './status-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusCardComponent {
  @Input() status: string;
  @Input() data: any;
}
```

## Exemplo 2: Com Observable usando Async Pipe (RECOMENDADO)

```typescript
import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-processor-list',
  templateUrl: './processor-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProcessorListComponent {
  processors$ = this.processorService.getProcessors();
  
  constructor(private processorService: ProcessorService) {}
}
```

**Template:**
```html
<div *ngIf="processors$ | async as processors">
  <div *ngFor="let p of processors; trackBy: trackById">
    {{ p.name }} - {{ p.status }}
  </div>
</div>
```

## Exemplo 3: Com Subject/BehaviorSubject

```typescript
import { Component, ChangeDetectionStrategy, ChangeDetectorRef, 
         OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-processor-editor',
  templateUrl: './processor-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProcessorEditorComponent implements OnInit, OnDestroy {
  processor: any;
  private destroy$ = new Subject<void>();
  
  constructor(
    private processorService: ProcessorService,
    private cdr: ChangeDetectorRef
  ) {}
  
  ngOnInit() {
    this.processorService.getProcessor()
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.processor = data;
        this.cdr.markForCheck();
      });
  }
  
  updateProcessor(data: any) {
    this.processor = data;
    this.cdr.markForCheck();
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

## Exemplo 4: Com Tabela e TrackBy

```typescript
@Component({
  selector: 'app-processor-table',
  templateUrl: './processor-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProcessorTableComponent {
  @Input() processors: any[];
  
  trackByProcessorId(index: number, processor: any): string {
    return processor.id;
  }
}
```

Template:
```html
<table>
  <tr *ngFor="let p of processors; trackBy: trackByProcessorId">
    <td>{{ p.name }}</td>
    <td>{{ p.status }}</td>
  </tr>
</table>
```

## Checklist Rapido

- [x] Adicionar changeDetection: ChangeDetectionStrategy.OnPush
- [x] Injetar ChangeDetectorRef se necessario
- [x] Chamar cdr.markForCheck() apos mudancas
- [x] Usar async pipe em templates
- [x] Implementar trackBy para ngFor
- [x] Limpar subscricoes no ngOnDestroy
- [x] Testar mudancas de input
- [x] Testar atualizacoes de dados

