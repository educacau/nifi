#!/bin/bash

BASE_DIR="apps/nifi/src/app"

echo "=========================================="
echo "COMPONENTES RESTANTES SEM ONPUSH"
echo "=========================================="
echo ""

# Encontrar todos os componentes
ALL_COMPONENTS=$(find "$BASE_DIR" -type f -name "*.component.ts" -exec basename {} \; | sort)

# Para cada componente, verificar se tem OnPush
echo "🔍 Identificando componentes sem OnPush..."
echo ""

COUNT=0
while IFS= read -r COMP_FILE; do
    # Buscar o arquivo completo
    FULL_PATH=$(find "$BASE_DIR" -type f -name "$COMP_FILE" | head -1)
    
    if [ -f "$FULL_PATH" ]; then
        # Verificar se tem OnPush
        if ! grep -q "changeDetection.*ChangeDetectionStrategy\.OnPush" "$FULL_PATH" 2>/dev/null; then
            COUNT=$((COUNT + 1))
            # Extrair o path relativo
            REL_PATH="${FULL_PATH#$BASE_DIR/}"
            echo "$COUNT. $REL_PATH"
        fi
    fi
done <<< "$ALL_COMPONENTS"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Total de componentes restantes: $COUNT"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
