# ADR-001: NgRx State Management

**Status:** Accepted
**Date:** 2025-11-03
**Decision Makers:** Apache NiFi Frontend Team
**Context:** NiFi 2.6.0 Frontend Architecture

---

## Context and Problem Statement

The Apache NiFi frontend is a complex Single Page Application (SPA) that manages intricate state across multiple features:
- Flow designer with hundreds of components (processors, connections, ports)
- Real-time updates and synchronization with backend
- User permissions and access control
- Multiple concurrent user actions
- Complex UI interactions (drag-drop, canvas operations, property editing)

**Problem:** How do we manage application state in a predictable, maintainable, and scalable way across this complex domain?

---

## Decision

We will use **NgRx** (Redux pattern for Angular) as the primary state management solution for the NiFi frontend.

### Implementation Details

1. **Store Structure:** Feature-based state slicing
   ```
   State Tree:
   ├── Root State (17 global slices)
   │   ├── currentUser
   │   ├── about
   │   ├── bannerText
   │   └── ...
   └── Feature States (50+ feature slices)
       ├── flowDesigner
       │   ├── canvas
       │   ├── components
       │   └── connections
       ├── users
       ├── settings
       └── ...
   ```

2. **Patterns Enforced:**
   - **Actions:** All state mutations go through dispatched actions
   - **Reducers:** Pure functions using Immer for immutable updates
   - **Effects:** Side effects (HTTP, navigation, dialogs) isolated in effect classes
   - **Selectors:** Memoized state derivation with `createSelector`

3. **Directory Structure:**
   ```
   feature/
   ├── state/
   │   ├── feature.actions.ts      # Action creators
   │   ├── feature.reducer.ts      # State reducer
   │   ├── feature.effects.ts      # Side effects
   │   ├── feature.selectors.ts    # Memoized selectors
   │   └── index.ts                # Public API
   ```

4. **Special Patterns:**
   - **Optimistic Updates:** For responsive UI
   - **Polling:** For real-time status updates
   - **Navigation Effects:** For route management
   - **Dialog Management:** For modal state
   - **Error Handling:** Centralized error state

---

## Rationale

### Why NgRx Over Alternatives?

| Solution | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Component State** | Simple, no deps | Doesn't scale, hard to share | ❌ Too limited |
| **Services + RxJS** | Flexible, familiar | No structure, hard to debug | ❌ Unpredictable |
| **Akita** | Simpler API | Less mature, smaller ecosystem | ❌ Risk |
| **NgRx** | Battle-tested, DevTools, Structure | Boilerplate, learning curve | ✅ **Selected** |

### Specific Benefits for NiFi

1. **Predictability:** Redux pattern ensures all state changes are traceable
2. **Time-Travel Debugging:** NgRx DevTools allow state inspection and replay
3. **Performance:** Memoized selectors prevent unnecessary re-renders
4. **Testability:** Pure reducers and isolated effects are easy to test
5. **Scalability:** Feature modules can be lazy-loaded with their state
6. **Consistency:** Enforced patterns across 50+ feature states
7. **Real-time Sync:** Effects handle polling and WebSocket updates cleanly

---

## Consequences

### Positive

✅ **Predictable State Flow:** All mutations follow Actions → Reducer → New State
✅ **Excellent Debugging:** NgRx DevTools provide full state history and time-travel
✅ **Clear Separation of Concerns:** UI, business logic, and side effects are isolated
✅ **Strong Typing:** TypeScript integration ensures type safety across state
✅ **Optimistic UI:** Easy to implement optimistic updates with action/effect patterns
✅ **Testability:** Pure functions (reducers) and isolated effects are highly testable
✅ **Performance:** Memoized selectors minimize component re-renders

### Negative

⚠️ **Boilerplate:** Each feature requires actions, reducers, effects, selectors
⚠️ **Learning Curve:** Developers need to understand Redux concepts
⚠️ **Initial Complexity:** Setting up NgRx infrastructure takes time
⚠️ **Over-engineering Risk:** Simple features may not need full NgRx

### Mitigations

- **Code Generation:** Use Nx generators to scaffold state boilerplate
- **Documentation:** Maintain clear examples and patterns
- **Component State for Simple Cases:** Use local state for trivial UI state
- **Facades:** Introduce facade pattern to hide NgRx complexity from components

---

## Examples

### Typical Action Flow

```typescript
// 1. User clicks "Delete Processor"
deleteProcessorClicked(processor: Processor)

// 2. Component dispatches action
this.store.dispatch(deleteProcessor({ processor }));

// 3. Effect handles side effect
deleteProcessor$ = createEffect(() => this.actions$.pipe(
  ofType(deleteProcessor),
  exhaustMap(({ processor }) =>
    this.flowService.deleteProcessor(processor).pipe(
      map(() => deleteProcessorSuccess({ id: processor.id })),
      catchError(error => of(deleteProcessorFailure({ error })))
    )
  )
));

// 4. Reducer updates state
const reducer = createReducer(
  initialState,
  on(deleteProcessorSuccess, (state, { id }) => ({
    ...state,
    processors: state.processors.filter(p => p.id !== id)
  }))
);

// 5. Selector derives view model
const selectProcessors = createSelector(
  selectFlowState,
  state => state.processors
);

// 6. Component re-renders with new data
processors$ = this.store.select(selectProcessors);
```

### Selector Memoization

```typescript
// Expensive calculation memoized
export const selectVisibleComponents = createSelector(
  selectAllComponents,
  selectViewport,
  selectZoomLevel,
  (components, viewport, zoom) => {
    // This only re-calculates when inputs change
    return components.filter(c =>
      isInViewport(c, viewport, zoom)
    );
  }
);
```

---

## Alternatives Considered

### 1. Akita State Management
**Pros:** Simpler API, less boilerplate
**Cons:** Smaller community, less mature tooling
**Reason for Rejection:** NgRx's maturity and Angular integration were deemed more important

### 2. Service-Based State with BehaviorSubjects
**Pros:** No external dependencies, flexible
**Cons:** No standardization, hard to debug, no time-travel
**Reason for Rejection:** Doesn't scale to 50+ features

### 3. Component State Only
**Pros:** Simplest approach
**Cons:** Can't share state, doesn't work for complex flows
**Reason for Rejection:** NiFi's complexity requires centralized state

---

## Related Decisions

- **ADR-002:** Nx Monorepo Structure (enables feature-based state modules)
- **ADR-003:** Behavior Services Pattern (complements NgRx for canvas interactions)

---

## References

- [NgRx Documentation](https://ngrx.io/)
- [Redux Pattern](https://redux.js.org/understanding/thinking-in-redux/motivation)
- [Angular State Management Best Practices](https://angular.io/guide/state-management)
- NiFi Codebase: `apps/nifi/src/app/state/` and `apps/nifi/src/app/pages/*/state/`

---

## Revision History

| Date | Changes | Author |
|------|---------|--------|
| 2025-11-03 | Initial ADR documenting existing NgRx usage | Architecture Team |
