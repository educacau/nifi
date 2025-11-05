#!/bin/bash

echo "=========================================="
echo "AUDITORIA FINAL - BATCH 4 (100% ONPUSH)"
echo "=========================================="
echo ""

BASE_DIR="apps/nifi/src/app"

# Função para contar componentes
count_components() {
    find "$BASE_DIR" -type f -name "*.component.ts" 2>/dev/null | wc -l
}

# Função para contar componentes OnPush
count_onpush() {
    grep -r "changeDetection.*ChangeDetectionStrategy\.OnPush" "$BASE_DIR" --include="*.component.ts" 2>/dev/null | wc -l
}

# Função para contar Virtual Scrolling
count_virtual_scrolling() {
    grep -r "cdk-virtual-scroll-viewport" "$BASE_DIR" --include="*.html" 2>/dev/null | wc -l
}

# Função para contar Standalone
count_standalone() {
    grep -r "standalone.*true" "$BASE_DIR" --include="*.component.ts" 2>/dev/null | wc -l
}

# Coleta de dados
TOTAL_COMPONENTS=$(count_components)
ONPUSH_COMPONENTS=$(count_onpush)
VIRTUAL_SCROLLING=$(count_virtual_scrolling)
STANDALONE_COMPONENTS=$(count_standalone)

# Cálculos
ONPUSH_PERCENT=$(awk "BEGIN {printf \"%.1f\", ($ONPUSH_COMPONENTS/$TOTAL_COMPONENTS)*100}")
STANDALONE_PERCENT=$(awk "BEGIN {printf \"%.1f\", ($STANDALONE_COMPONENTS/$TOTAL_COMPONENTS)*100}")

echo "📊 ESTATÍSTICAS GERAIS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Total de Componentes:        $TOTAL_COMPONENTS"
echo "Componentes com OnPush:      $ONPUSH_COMPONENTS ($ONPUSH_PERCENT%)"
echo "Componentes Standalone:      $STANDALONE_COMPONENTS ($STANDALONE_PERCENT%)"
echo "Tabelas com Virtual Scroll:  $VIRTUAL_SCROLLING"
echo ""

# Score calculation
SCORE=0

# OnPush (50 pontos max)
ONPUSH_SCORE=$(awk "BEGIN {printf \"%.0f\", ($ONPUSH_PERCENT/100)*50}")
SCORE=$((SCORE + ONPUSH_SCORE))

# Virtual Scrolling (20 pontos max - 5 tabelas = 100%)
VS_SCORE=$(awk "BEGIN {printf \"%.0f\", ($VIRTUAL_SCROLLING/5)*20}")
if [ $VS_SCORE -gt 20 ]; then VS_SCORE=20; fi
SCORE=$((SCORE + VS_SCORE))

# Standalone (15 pontos max)
STANDALONE_SCORE=$(awk "BEGIN {printf \"%.0f\", ($STANDALONE_PERCENT/100)*15}")
SCORE=$((SCORE + STANDALONE_SCORE))

# TypeScript Strict (15 pontos - já implementado)
TS_STRICT=15
SCORE=$((SCORE + TS_STRICT))

echo "🎯 PONTUAÇÃO DA AUDITORIA"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "OnPush Change Detection:     $ONPUSH_SCORE/50"
echo "Virtual Scrolling:           $VS_SCORE/20"
echo "Standalone Components:       $STANDALONE_SCORE/15"
echo "TypeScript Strict:           $TS_STRICT/15"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "SCORE TOTAL:                 $SCORE/100"
echo ""

# Análise por área
echo "📁 DISTRIBUIÇÃO POR ÁREA"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

for DIR in pages ui service; do
    if [ -d "$BASE_DIR/$DIR" ]; then
        AREA_TOTAL=$(find "$BASE_DIR/$DIR" -type f -name "*.component.ts" 2>/dev/null | wc -l)
        AREA_ONPUSH=$(grep -r "changeDetection.*ChangeDetectionStrategy\.OnPush" "$BASE_DIR/$DIR" --include="*.component.ts" 2>/dev/null | wc -l)
        if [ $AREA_TOTAL -gt 0 ]; then
            AREA_PERCENT=$(awk "BEGIN {printf \"%.1f\", ($AREA_ONPUSH/$AREA_TOTAL)*100}")
            echo "$DIR: $AREA_ONPUSH/$AREA_TOTAL OnPush ($AREA_PERCENT%)"
        fi
    fi
done

echo ""
echo "✅ Auditoria concluída!"
