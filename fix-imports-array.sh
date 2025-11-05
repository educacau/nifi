#!/bin/bash

# Script para corrigir ScrollingModule no array imports[]
# Autor: Claude Code Agent
# Data: 2025-11-04

BASE_DIR="/c/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app"

declare -a TABLES=(
    "pages/settings/ui/registry-clients/registry-client-table/registry-client-table"
    "pages/cluster/ui/cluster-jvm-listing/cluster-jvm-table/cluster-jvm-table"
    "pages/cluster/ui/cluster-system-listing/cluster-system-table/cluster-system-table"
    "pages/cluster/ui/cluster-version-listing/cluster-version-table/cluster-version-table"
    "pages/cluster/ui/common/repository-storage-table/repository-storage-table"
    "pages/access-policies/ui/common/policy-table/policy-table"
    "pages/queue/ui/queue-listing/flowfile-table/flowfile-table"
    "pages/summary/ui/common/cluster-summary-dialog/connection-cluster-table/connection-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/port-cluster-table/port-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/process-group-cluster-table/process-group-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/processor-cluster-table/processor-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/remote-process-group-cluster-table/remote-process-group-cluster-table"
    "pages/summary/ui/common/component-status-table/component-status-table"
)

echo "Corrigindo array imports[]..."
echo ""

for table_path in "${TABLES[@]}"; do
    TS_FILE="${BASE_DIR}/${table_path}.component.ts"
    TABLE_NAME=$(basename "$table_path")

    if [ ! -f "$TS_FILE" ]; then
        echo "⚠️  $TABLE_NAME - arquivo não encontrado"
        continue
    fi

    echo "Processando: $TABLE_NAME"

    # Verificar se ScrollingModule já está no array imports
    if grep -A 30 "imports: \[" "$TS_FILE" | grep -q "ScrollingModule"; then
        echo "  - ScrollingModule já está no array imports"
        continue
    fi

    # Adicionar ScrollingModule no final do array imports, antes do ]
    # Procurar por ], e adicionar ScrollingModule antes
    awk '
    /imports: \[/ { in_imports=1 }
    in_imports && /\]/ && !/\]\,/ && !/\]\;/ {
        gsub(/\]/, ",\n        ScrollingModule\n    ]")
        in_imports=0
    }
    { print }
    ' "$TS_FILE" > "${TS_FILE}.tmp" && mv "${TS_FILE}.tmp" "$TS_FILE"

    echo "  ✓ ScrollingModule adicionado ao array imports"
done

echo ""
echo "✅ Correção concluída!"
