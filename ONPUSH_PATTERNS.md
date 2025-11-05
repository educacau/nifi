# Padrões OnPush - Snippets Prontos para Usar

## Padrão 1: Componente Simples com Observable

```typescript
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface Item {
    id: string;
    name: string;
}

@Component({
    selector: 'app-simple-list',
    template: `
        <ul>
            <li *ngFor="let item of items$ | async; trackBy: trackById">
                {{ item.name }}
            </li>
        </ul>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SimpleListComponent {
    private _items$ = new BehaviorSubject<Item[]>([]);
    items$ = this._items$.asObservable();

    @Input() set items(value: Item[]) {
        this._items$.next(value);
    }

    trackById = (index: number, item: Item): string => item.id;
}
```

---

## Padrão 2: Form com Reatividade

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    Output
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';

export interface FormData {
    name: string;
    email: string;
}

@Component({
    selector: 'app-form',
    template: `
        <form [formGroup]="form">
            <input formControlName="name" placeholder="Name" />
            <input formControlName="email" placeholder="Email" />
            <button (click)="submit()" [disabled]="form.invalid">
                Submit
            </button>
        </form>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormComponent {
    form: FormGroup;
    private _data$ = new BehaviorSubject<FormData | null>(null);

    @Output() submitForm = new EventEmitter<FormData>();

    constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]]
        });
    }

    @Input() set data(value: FormData) {
        this._data$.next(value);
        if (value) {
            this.form.patchValue(value, { emitEvent: false });
            this.cdr.markForCheck();
        }
    }

    submit(): void {
        if (this.form.valid) {
            this.submitForm.next(this.form.value);
            this.cdr.markForCheck();
        }
    }
}
```

---

## Padrão 3: Componente com Store (NgRx)

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectItems } from './store/items.selectors';

@Component({
    selector: 'app-store-list',
    template: `
        <div *ngIf="items$ | async as items">
            <ul>
                <li *ngFor="let item of items; trackBy: trackById">
                    {{ item.name }}
                </li>
            </ul>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class StoreListComponent {
    items$: Observable<Item[]>;

    constructor(private store: Store) {
        this.items$ = this.store.select(selectItems);
    }

    trackById = (index: number, item: Item): string => item.id;
}
```

---

## Padrão 4: Componente com HTTP

```typescript
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
    selector: 'app-http-data',
    template: `
        <div *ngIf="loading$ | async">Loading...</div>
        <div *ngIf="!(loading$ | async) && (data$ | async) as data">
            {{ data.name }}
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HttpDataComponent implements OnInit {
    data$ = new BehaviorSubject<any>(null);
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

    ngOnInit(): void {
        this.loadData();
    }

    private loadData(): void {
        this.loading$.next(true);
        this.http
            .get('/api/data')
            .pipe(
                tap((data) => {
                    this.data$.next(data);
                    this.loading$.next(false);
                    this.cdr.markForCheck();
                })
            )
            .subscribe();
    }
}
```

---

## Padrão 5: Componente com Múltiplos Inputs

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input
} from '@angular/core';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface User {
    id: string;
    name: string;
}

export interface Settings {
    theme: string;
    language: string;
}

@Component({
    selector: 'app-multi-input',
    template: `
        <div *ngIf="combined$ | async as data">
            <h1>{{ data.user.name }}</h1>
            <p>Theme: {{ data.settings.theme }}</p>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class MultiInputComponent {
    private _user$ = new BehaviorSubject<User | null>(null);
    private _settings$ = new BehaviorSubject<Settings | null>(null);

    combined$: Observable<{ user: User; settings: Settings }> = combineLatest([
        this._user$,
        this._settings$
    ]).pipe(
        map(([user, settings]) => ({
            user: user!,
            settings: settings!
        }))
    );

    @Input() set user(value: User) {
        this._user$.next(value);
    }

    @Input() set settings(value: Settings) {
        this._settings$.next(value);
    }

    constructor(private cdr: ChangeDetectorRef) {}
}
```

---

## Padrão 6: Componente com ViewChild e Dynamic Content

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ViewChild,
    ElementRef,
    AfterViewInit
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-dynamic-content',
    template: `
        <div #container></div>
        <button (click)="update()">Update</button>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DynamicContentComponent implements AfterViewInit {
    @ViewChild('container') container?: ElementRef;
    private content$ = new BehaviorSubject<string>('Initial Content');

    constructor(private cdr: ChangeDetectorRef) {}

    ngAfterViewInit(): void {
        this.updateDOMContent();
    }

    update(): void {
        this.content$.next('Updated Content');
        this.updateDOMContent();
        // ✅ markForCheck aqui é opcional pois não há bind no template
    }

    private updateDOMContent(): void {
        if (this.container) {
            this.container.nativeElement.textContent = this.content$.value;
        }
    }
}
```

---

## Padrão 7: Componente Inteligente/Apresentacional

```typescript
// Componente Inteligente (Container)
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectItems } from './store/selectors';
import { addItem } from './store/actions';

@Component({
    selector: 'app-items-container',
    template: `
        <app-items-list
            [items]="(items$ | async) ?? []"
            (onAdd)="onAdd($event)"
        ></app-items-list>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemsContainerComponent {
    items$: Observable<Item[]>;

    constructor(private store: Store) {
        this.items$ = this.store.select(selectItems);
    }

    onAdd(item: Item): void {
        this.store.dispatch(addItem({ item }));
    }
}

// Componente Apresentacional (Dumb)
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-items-list',
    template: `
        <ul>
            <li *ngFor="let item of items; trackBy: trackById">
                <span>{{ item.name }}</span>
                <button (click)="add.next(item)">Add</button>
            </li>
        </ul>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemsListComponent {
    @Input() items: Item[] = [];
    @Output() onAdd = new EventEmitter<Item>();

    add = this.onAdd;

    trackById = (index: number, item: Item): string => item.id;
}
```

---

## Padrão 8: Table com Filtro e Paginação

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    ViewChild,
    AfterViewInit
} from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { BehaviorSubject, Observable } from 'rxjs';

export interface TableData {
    id: string;
    name: string;
    value: number;
}

@Component({
    selector: 'app-data-table',
    template: `
        <mat-form-field>
            <input
                matInput
                placeholder="Search"
                (keyup)="applyFilter($event)"
            />
        </mat-form-field>

        <table mat-table [dataSource]="dataSource" matSort>
            <!-- Columns -->
            <tr mat-header-row *matHeaderRowDef="displayedColumns$ | async"></tr>
            <tr
                mat-row
                *matRowDef="let row of dataSource.data; trackBy: trackById"
            ></tr>
        </table>

        <mat-paginator
            [pageSizeOptions]="[10, 25, 100]"
            showFirstLastButtons
        ></mat-paginator>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataTableComponent implements AfterViewInit {
    @ViewChild(MatSort) sort?: MatSort;
    @ViewChild(MatPaginator) paginator?: MatPaginator;

    dataSource = new MatTableDataSource<TableData>();
    displayedColumns$ = new BehaviorSubject<string[]>(['id', 'name', 'value']);

    private _data$ = new BehaviorSubject<TableData[]>([]);

    @Input() set data(value: TableData[]) {
        this._data$.next(value);
        this.dataSource.data = value;
        this.cdr.markForCheck();
    }

    constructor(private cdr: ChangeDetectorRef) {
        this.dataSource.filterPredicate = (data: TableData, filter: string) =>
            data.name.toLowerCase().includes(filter.toLowerCase());
    }

    ngAfterViewInit(): void {
        this.dataSource.sort = this.sort ?? null;
        this.dataSource.paginator = this.paginator ?? null;
    }

    applyFilter(event: Event): void {
        const filterValue = (event.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
        this.cdr.markForCheck();
    }

    trackById = (index: number, item: TableData): string => item.id;
}
```

---

## Padrão 9: Async Validation em Form

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    inject
} from '@angular/core';
import { FormBuilder, FormGroup, Validators, AsyncValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-async-form',
    template: `
        <form [formGroup]="form">
            <input formControlName="username" placeholder="Username" />
            <div *ngIf="form.get('username')?.pending">
                Checking availability...
            </div>
            <button [disabled]="form.invalid || form.pending">Submit</button>
        </form>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AsyncFormComponent {
    form: FormGroup;
    private cdr = inject(ChangeDetectorRef);
    private http = inject(HttpClient);

    constructor(private fb: FormBuilder) {
        const usernameValidator: AsyncValidatorFn = (
            control: AbstractControl
        ): Observable<ValidationErrors | null> => {
            if (!control.value) {
                return of(null);
            }
            return this.http
                .get(`/api/check-username/${control.value}`)
                .pipe(
                    map(() => null),
                    catchError(() => of({ usernameTaken: true })),
                    debounceTime(500)
                );
        };

        this.form = this.fb.group(
            {
                username: ['', [Validators.required], [usernameValidator]]
            }
        );

        // ✅ Marcar quando async validation completa
        this.form.statusChanges
            .subscribe(() => {
                this.cdr.markForCheck();
            });
    }

    submit(): void {
        if (this.form.valid) {
            // submit logic
            this.cdr.markForCheck();
        }
    }
}
```

---

## Padrão 10: Componente com Debounce

```typescript
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input
} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
    selector: 'app-debounce-search',
    template: `
        <input
            placeholder="Search..."
            (keyup)="search($event)"
        />
        <ul>
            <li *ngFor="let item of results$ | async; trackBy: trackById">
                {{ item.name }}
            </li>
        </ul>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DebounceSearchComponent {
    private _searchTerm$ = new BehaviorSubject<string>('');

    results$: Observable<SearchResult[]> = this._searchTerm$.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        // switchMap para buscar resultados
        switchMap((term) =>
            term.length > 0
                ? this.searchService.search(term)
                : of([])
        )
    );

    search(event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this._searchTerm$.next(value);
        // ✅ Detecção automática via async pipe
    }

    trackById = (index: number, item: SearchResult): string => item.id;

    constructor(private searchService: SearchService, private cdr: ChangeDetectorRef) {}
}
```

---

## Checklist Rápido para Cada Padrão

### Padrão Simples com Observable
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] BehaviorSubject para dados
- [ ] `async pipe` no template
- [ ] `trackBy` em `*ngFor`

### Padrão Form
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] Injetar `ChangeDetectorRef`
- [ ] `markForCheck()` após input change
- [ ] `emitEvent: false` ao setar valores do form

### Padrão Store (NgRx)
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] Selectors do store como Observables
- [ ] `async pipe` no template
- [ ] Separar containers (inteligentes) de components (apresentacionais)

### Padrão HTTP
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] BehaviorSubject para dados
- [ ] `markForCheck()` em subscriptions HTTP
- [ ] `async pipe` ou `tap()` com `markForCheck()`

### Padrão Múltiplos Inputs
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] BehaviorSubject para cada input
- [ ] `combineLatest` para combinar
- [ ] `map` para construir objeto final

---

## Como Aplicar em Seu Projeto

1. **Identifique componentes candidatos** (com muitos @Inputs ou listas)
2. **Escolha o padrão mais similar** ao seu caso
3. **Copie o snippet**
4. **Adapte para sua lógica específica**
5. **Teste thoroughly**
6. **Meça performance** com Chrome DevTools

---

## Troubleshooting Comum

### Problema: "Mudanças não aparecem"
```typescript
// ❌ ERRADO
this.items.push(newItem);

// ✅ CORRETO
this.items = [...this.items, newItem];
this.cdr.markForCheck();
```

### Problema: "Async pipe não atualiza"
```typescript
// ✅ Certifique-se que BehaviorSubject está sendo atualizado
this.items$.next(newValue);
// Não apenas:
// this.items = newValue;
```

### Problema: "Form valores não refletem"
```typescript
// ✅ Usar emitEvent: false ao carregar dados
this.form.patchValue(data, { emitEvent: false });
this.cdr.markForCheck();
```

### Problema: "Não detecta mudanças do Store"
```typescript
// ✅ Usar async pipe no template
// <div>{{ (items$ | async) }}</div>

// Ou marcar manualmente
this.store.select(...).subscribe((data) => {
    this.data = data;
    this.cdr.markForCheck();
});
```
