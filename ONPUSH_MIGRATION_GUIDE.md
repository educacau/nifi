# Guia Passo a Passo: Converter Componentes para OnPush

## Introdução

Este guia fornece um processo estruturado para converter componentes existentes do NiFi para OnPush com segurança.

---

## Fase 1: Análise (5-10 minutos)

### Checklist de Avaliação

Para cada componente, responda:

- [ ] **É um componente puro?** (Sem side effects)
  - Não faz chamadas HTTP diretas?
  - Não modifica o DOM diretamente?
  - Retorna sempre o mesmo output para o mesmo input?

- [ ] **Quantos @Inputs tem?** (3+ candidatos a OnPush)

- [ ] **Quanto tempo levanta a converter?**
  - 0-50 linhas: ~5 min
  - 50-200 linhas: ~15 min
  - 200+ linhas: ~30+ min, considere quebrar em sub-componentes

- [ ] **Existem testes?** (Importante para regressão)

### Componentes Ideais para Começar

```
Prioridade Alta:
✅ Componentes de lista/tabela
✅ Componentes apresentacionais
✅ Componentes com muitos @Inputs

Prioridade Média:
✅ Componentes com HTTP (já usam Observables)
✅ Componentes com Store (NgRx)

Prioridade Baixa:
⚠️ Componentes com lógica complexa
⚠️ Componentes com manipulação manual de DOM
❌ Diretivas (não usam OnPush)
❌ Pipes (não usam OnPush)
```

---

## Fase 2: Preparação (5 minutos)

### Passo 1: Faça um Backup

```bash
git checkout -b feature/migrate-component-onpush
```

### Passo 2: Identifique Dependências

```typescript
// Verifique estas imports antes de converter:

// ✅ Você USA isto:
import { ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// ❌ Você EVITA isto:
// - Manipulação direta de @Input
// - setTimeout/setInterval sem cleanup
// - Mutação de arrays/objetos
```

### Passo 3: Crie Testes (Se não existir)

```typescript
// Teste básico para validar antes e depois:
describe('MyComponent', () => {
    let component: MyComponent;
    let fixture: ComponentFixture<MyComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MyComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(MyComponent);
        component = fixture.componentInstance;
    });

    it('should render data when input changes', () => {
        component.data = [{ id: '1', name: 'Test' }];
        fixture.detectChanges();
        expect(component.data).toBeDefined();
    });

    it('should emit output event', (done) => {
        component.itemClicked.subscribe((item) => {
            expect(item.id).toBe('1');
            done();
        });
        component.selectItem({ id: '1', name: 'Test' });
    });
});
```

---

## Fase 3: Implementação

### Passo 4: Adicionar Imports

```typescript
// ANTES
import { Component, Input, Output, EventEmitter } from '@angular/core';

// DEPOIS - ADICIONE:
import { ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
```

### Passo 5: Converter Decorator

```typescript
// ANTES
@Component({
    selector: 'app-my-component',
    templateUrl: './my-component.html',
    styleUrls: ['./my-component.scss']
})

// DEPOIS - ADICIONE changeDetection:
@Component({
    selector: 'app-my-component',
    templateUrl: './my-component.html',
    styleUrls: ['./my-component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush // ✅ ADICIONE ISTO
})
```

### Passo 6: Injetar ChangeDetectorRef

```typescript
// ANTES
constructor(private service: MyService) {}

// DEPOIS
private cdr: ChangeDetectorRef;

constructor(
    private service: MyService,
    cdr: ChangeDetectorRef // ✅ ADICIONE ISTO
) {
    this.cdr = cdr;
}

// OU Com inject() (Angular 14+)
private cdr = inject(ChangeDetectorRef);
```

### Passo 7: Converter @Inputs

#### Caso A: Input Simples (sem lógica)

```typescript
// ANTES
@Input() data: Item[] = [];

// DEPOIS
private _data$ = new BehaviorSubject<Item[]>([]);
@Input() set data(value: Item[]) {
    this._data$.next(value);
    this.cdr.markForCheck();
}
get data(): Item[] {
    return this._data$.value;
}
```

#### Caso B: Input com Lógica no Setter

```typescript
// ANTES
@Input() set filter(value: string) {
    this._filter = value;
    this.applyFilter(); // Chama método
}
private _filter = '';

// DEPOIS
private _filter$ = new BehaviorSubject<string>('');

@Input() set filter(value: string) {
    this._filter$.next(value);
    this.cdr.markForCheck();
}

// No constructor:
constructor(cdr: ChangeDetectorRef) {
    this._filter$
        .pipe(
            debounceTime(300),
            distinctUntilChanged(),
            takeUntilDestroyed()
        )
        .subscribe((filter) => {
            this.applyFilter(filter);
            this.cdr.markForCheck();
        });
}
```

### Passo 8: Converter Properties em BehaviorSubjects

```typescript
// ANTES
private items: Item[] = [];
private isLoading = false;

// DEPOIS
private items$ = new BehaviorSubject<Item[]>([]);
private isLoading$ = new BehaviorSubject<boolean>(false);
```

### Passo 9: Adicionar Observables ao Template

#### Se usar no template, exponha como Observable:

```typescript
// ANTES
items: Item[] = [];

// DEPOIS
items$ = this.items$.asObservable();

// OU
get items$(): Observable<Item[]> {
    return this.items$.asObservable();
}
```

#### No template:

```html
<!-- ANTES -->
<div *ngFor="let item of items">
    {{ item.name }}
</div>

<!-- DEPOIS -->
<div *ngFor="let item of items$ | async; trackBy: trackById">
    {{ item.name }}
</div>
```

### Passo 10: Implementar TrackBy Functions

```typescript
// Para cada *ngFor, implemente trackBy:

trackById = (index: number, item: Item): string => item.id;

trackByIndex = (index: number): number => index;

trackByKey = (index: number, item: any): string =>
    `${item.category}-${item.id}`;

// No template:
*ngFor="let item of items$ | async; trackBy: trackById"
```

### Passo 11: Converter Subscriptions

#### Padrão 1: Valores que vão no template

```typescript
// ANTES
private items: Item[] = [];

constructor(private service: MyService) {
    this.service.items$.subscribe((items) => {
        this.items = items;
    });
}

// DEPOIS
items$ = this.service.items$;

// No template: {{ (items$ | async) }}
```

#### Padrão 2: Valores que precisam processamento

```typescript
// ANTES
private filteredItems: Item[] = [];

constructor(private service: MyService) {
    this.service.items$.subscribe((items) => {
        this.filteredItems = this.filterItems(items);
    });
}

// DEPOIS
filteredItems$ = this.service.items$.pipe(
    map((items) => this.filterItems(items))
);

// No template: {{ (filteredItems$ | async) }}
```

#### Padrão 3: Ações que disparam

```typescript
// ANTES
refresh(): void {
    this.service.load().subscribe((data) => {
        this.data = data;
    });
}

// DEPOIS
refresh(): void {
    this.service.load().subscribe((data) => {
        this.data$.next(data);
        this.cdr.markForCheck(); // Necessário aqui
    });
}
```

### Passo 12: Adicionar Limpeza (DestroyRef)

```typescript
// Modernizar cleanup com takeUntilDestroyed (Angular 16+)

import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor() {
    this.service.items$
        .pipe(
            takeUntilDestroyed(inject(DestroyRef)) // ✅ Auto cleanup
        )
        .subscribe((items) => {
            this.items$.next(items);
            this.cdr.markForCheck();
        });
}

// OU (Angular 14-15)
private destroy$ = new Subject<void>();

ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
}

constructor() {
    this.service.items$
        .pipe(takeUntil(this.destroy$))
        .subscribe((items) => {
            this.items$.next(items);
            this.cdr.markForCheck();
        });
}
```

### Passo 13: Validar Métodos

```typescript
// Métodos que mudam estado local:

// ANTES
click(item: Item): void {
    this.selectedItem = item; // Sem detecção com OnPush
}

// DEPOIS
click(item: Item): void {
    this.selectedItem$.next(item);
    this.cdr.markForCheck(); // Necessário
}

// OU (Se expor para template)
click(item: Item): void {
    this.selectedItem$.next(item); // async pipe detecta automaticamente
}
```

---

## Fase 4: Template

### Passo 14: Atualizar Binding Simples

```html
<!-- ANTES -->
<p>{{ title }}</p>
<p>{{ isLoading }}</p>

<!-- DEPOIS -->
<p>{{ (title$ | async) }}</p>
<p>{{ (isLoading$ | async) }}</p>

<!-- OU guardar em variável local -->
<ng-container *ngIf="title$ | async as title">
    <p>{{ title }}</p>
</ng-container>
```

### Passo 15: Atualizar *ngFor com TrackBy

```html
<!-- ANTES -->
<div *ngFor="let item of items">
    {{ item.name }}
</div>

<!-- DEPOIS -->
<div *ngFor="let item of items$ | async; trackBy: trackById">
    {{ item.name }}
</div>
```

### Passo 16: Atualizar *ngIf

```html
<!-- ANTES -->
<div *ngIf="isVisible">Content</div>

<!-- DEPOIS -->
<div *ngIf="isVisible$ | async">Content</div>

<!-- OU com variável local (melhor) -->
<ng-container *ngIf="isVisible$ | async as visible">
    <div *ngIf="visible">Content</div>
</ng-container>
```

### Passo 17: Atualizar Event Handlers

```html
<!-- ANTES -->
<button (click)="save(item)">Save</button>

<!-- DEPOIS - Sem mudanças em event handlers! -->
<button (click)="save(item)">Save</button>

<!-- Event handlers disparam markForCheck automaticamente com OnPush -->
```

---

## Fase 5: Testes

### Passo 18: Atualizar Testes

```typescript
// ANTES
it('should update items', () => {
    component.items = [{ id: '1' }];
    expect(component.items.length).toBe(1);
});

// DEPOIS
it('should update items', () => {
    component.items = [{ id: '1' }];
    fixture.detectChanges(); // ✅ Necessário com OnPush
    expect(component.items$.value.length).toBe(1);
});

// OU
it('should update items', (done) => {
    component.items = [{ id: '1' }];
    component.items$.subscribe((items) => {
        expect(items.length).toBe(1);
        done();
    });
});
```

### Passo 19: Executar Testes

```bash
# Rodar testes do componente
npm test -- --include='**/my-component.spec.ts'

# Ou testes de integração
npm test
```

---

## Fase 6: Validação

### Passo 20: Verificação Visual

```bash
# 1. Rodar aplicação
npm start

# 2. Navegar até componente
# http://localhost:4200/path/to/component

# 3. Testar:
# - Renderização inicial
# - Mudanças de @Input
# - Events funcionam
# - Filtros/buscas funcionam
# - Paginação funciona
```

### Passo 21: Performance Check

```typescript
// No DevTools (Chrome):
// 1. F12 > Performance tab
// 2. Gravar interação
// 3. Verificar "Change Detection" na timeline

// Antes: Múltiplas trocas de change detection
// Depois: Apenas quando necessário

// Dica: Procure por "ng.probe(document.querySelector('...'))
//       .componentInstance" para inspecionar componente
```

### Passo 22: Lint & Format

```bash
# Verificar código
npm run lint

# Formatar
npm run format
```

---

## Exemplo Completo de Migração

### ANTES

```typescript
// File: counter-list.component.ts
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

@Component({
    selector: 'app-counter-list',
    template: `
        <div *ngFor="let counter of counters">
            <span>{{ counter.name }}</span>
            <button (click)="select(counter)">Select</button>
        </div>
    `
})
export class CounterListComponent implements OnInit {
    @Input() counters: any[] = [];
    @Output() selected = new EventEmitter();

    ngOnInit(): void {
        console.log('Component initialized');
    }

    select(counter: any): void {
        this.selected.next(counter);
    }
}
```

### DEPOIS

```typescript
// File: counter-list.component.ts
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    Output,
    inject
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-counter-list',
    template: `
        <div
            *ngFor="let counter of counters$ | async; trackBy: trackById"
        >
            <span>{{ counter.name }}</span>
            <button (click)="select(counter)">Select</button>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CounterListComponent {
    private cdr = inject(ChangeDetectorRef);

    private _counters$ = new BehaviorSubject<any[]>([]);
    counters$ = this._counters$.asObservable();

    @Input() set counters(value: any[]) {
        this._counters$.next(value);
        this.cdr.markForCheck();
    }

    @Output() selected = new EventEmitter();

    trackById = (index: number, item: any): string => item.id;

    select(counter: any): void {
        this.selected.next(counter);
    }
}
```

---

## Troubleshooting Durante Migração

### "Erro: Cannot read property 'value' of undefined"

```typescript
// PROBLEMA: Acessando valor antes de inicializar
constructor() {
    console.log(this.items$.value); // ❌ undefined
}

// SOLUÇÃO: Usar getter
get items(): any[] {
    return this._items$.value;
}

// OU verificar antes
constructor() {
    if (this._items$.value) {
        console.log(this._items$.value);
    }
}
```

### "Mudanças não aparecem no template"

```typescript
// PROBLEMA: Não usar async pipe e não chamar markForCheck
data = this.service.getData();

// SOLUÇÃO 1: Usar async pipe
data$ = this.service.getData();
// Template: {{ (data$ | async) }}

// SOLUÇÃO 2: Chamar markForCheck
this.service.getData().subscribe((data) => {
    this.data = data;
    this.cdr.markForCheck(); // ✅ Adicione isto
});
```

### "Memory leak: Subscription não limpa"

```typescript
// PROBLEMA: Subscriptions não terminam
constructor(private service: MyService) {
    this.service.items$.subscribe((items) => {
        this.items = items;
        // Nunca completa!
    });
}

// SOLUÇÃO 1: takeUntilDestroyed
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor(private service: MyService) {
    this.service.items$
        .pipe(takeUntilDestroyed())
        .subscribe((items) => {
            this.items$.next(items);
        });
}

// SOLUÇÃO 2: takeUntil
private destroy$ = new Subject<void>();

constructor(private service: MyService) {
    this.service.items$
        .pipe(takeUntil(this.destroy$))
        .subscribe((items) => {
            this.items$.next(items);
        });
}

ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
}
```

---

## Checklist Final de Migração

- [ ] **Setup**
  - [ ] Backup (branch criado)
  - [ ] Testes escritos

- [ ] **Implementação**
  - [ ] `changeDetection: ChangeDetectionStrategy.OnPush` adicionado
  - [ ] `ChangeDetectorRef` injetado
  - [ ] @Inputs convertidos para BehaviorSubjects
  - [ ] Propriedades internas convertidas para BehaviorSubjects
  - [ ] Observables adicionados ao template com `async pipe`
  - [ ] `trackBy` implementado em `*ngFor`
  - [ ] `markForCheck()` adicionado quando necessário
  - [ ] Subscriptions limpas com `takeUntilDestroyed`

- [ ] **Template**
  - [ ] Todos os bindings usam `async pipe` ou variáveis locais
  - [ ] Sem interpolação de propriedades mutáveis diretas
  - [ ] TrackBy em todos *ngFor

- [ ] **Testes**
  - [ ] Testes passam
  - [ ] Detecção de mudanças não quebra testes
  - [ ] Event handlers funcionam

- [ ] **Validação**
  - [ ] Componente renderiza corretamente
  - [ ] @Inputs funcionam
  - [ ] @Outputs funcionam
  - [ ] Filtros/buscas funcionam
  - [ ] Paginação funciona
  - [ ] Performance melhorada (verificado no DevTools)

---

## Próximas Etapas

1. **Documente**: Adicione comentário no componente
   ```typescript
   /**
    * Counter List Component
    *
    * ✅ Usa OnPush Change Detection Strategy
    * ✅ Implementa trackBy para otimização de listas
    * ✅ Usa async pipe para reatividade
    */
   ```

2. **Revise**: Peça review de colega verificando:
   - Sem mutações acidentais
   - markForCheck() usado corretamente
   - Memory leaks evitados

3. **Migre mais**: Uma vez confortável, migre componentes similares

4. **Meça**: Verifique ganhos de performance em toda aplicação

---

## Referências

- Angular Performance: https://angular.io/guide/change-detection-skipping-subtrees
- RxJS: https://rxjs.dev/
- OnPush Best Practices: https://angular.io/guide/component-interaction#parent-listens-for-child-event
