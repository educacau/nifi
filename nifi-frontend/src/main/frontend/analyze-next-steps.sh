#!/bin/bash

BASE_DIR="apps/nifi/src/app"

echo ""
echo "=========================================="
echo "ANÁLISE DE OPORTUNIDADES"
echo "=========================================="
echo ""

# 1. Tabelas grandes sem Virtual Scrolling
echo "📋 TABELAS CANDIDATAS PARA VIRTUAL SCROLLING:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
find "$BASE_DIR" -type f -name "*table*.component.html" | while read -r TABLE_HTML; do
    if ! grep -q "cdk-virtual-scroll-viewport" "$TABLE_HTML" 2>/dev/null; then
        # Verificar se tem mat-table
        if grep -q "mat-table\|<table" "$TABLE_HTML" 2>/dev/null; then
            REL_PATH="${TABLE_HTML#$BASE_DIR/}"
            echo "  - $REL_PATH"
        fi
    fi
done

echo ""

# 2. Standalone Components opportunity
echo "📦 COMPONENTES CANDIDATOS PARA STANDALONE:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Standalone atual: 6.8% (15/220)"
echo "Meta recomendada: 50%+ (110 componentes)"
echo "Componentes a converter: ~95"
echo ""

# 3. NgRx Signals opportunity
echo "📡 MIGRAÇÃO PARA NGRX SIGNALS (Angular 17+):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
NGRX_SELECTS=$(grep -r "this.store.select" "$BASE_DIR" --include="*.ts" | wc -l)
echo "Seletores NgRx encontrados: $NGRX_SELECTS"
echo "Potencial para migrar para: selectSignal() do NgRx 18+"
echo ""

# 4. Performance testing opportunities
echo "⚡ TESTES DE PERFORMANCE RECOMENDADOS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  1. Lighthouse audit antes/depois"
echo "  2. Chrome DevTools Performance profiling"
echo "  3. Angular DevTools - Change Detection cycles"
echo "  4. Bundle analyzer - Tree shaking verificação"
echo ""

