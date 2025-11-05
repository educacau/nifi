#!/bin/bash

# Script para correção manual de arquivos com problemas
# Autor: Claude Code Agent
# Data: 2025-11-04

BASE_DIR="/c/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app"

# Arquivos problemáticos identificados
declare -A FILES_TO_FIX=(
    ["policy-table"]="pages/access-policies/ui/common/policy-table/policy-table"
    ["repository-storage-table"]="pages/cluster/ui/common/repository-storage-table/repository-storage-table"
    ["flowfile-table"]="pages/queue/ui/queue-listing/flowfile-table/flowfile-table"
    ["connection-cluster-table"]="pages/summary/ui/common/cluster-summary-dialog/connection-cluster-table/connection-cluster-table"
    ["port-cluster-table"]="pages/summary/ui/common/cluster-summary-dialog/port-cluster-table/port-cluster-table"
    ["process-group-cluster-table"]="pages/summary/ui/common/cluster-summary-dialog/process-group-cluster-table/process-group-cluster-table"
    ["processor-cluster-table"]="pages/summary/ui/common/cluster-summary-dialog/processor-cluster-table/processor-cluster-table"
    ["remote-process-group-cluster-table"]="pages/summary/ui/common/cluster-summary-dialog/remote-process-group-cluster-table/remote-process-group-cluster-table"
)

echo "Aplicando correções manuais..."
echo ""

for name in "${!FILES_TO_FIX[@]}"; do
    path="${FILES_TO_FIX[$name]}"
    TS_FILE="${BASE_DIR}/${path}.component.ts"

    if [ ! -f "$TS_FILE" ]; then
        continue
    fi

    echo "Corrigindo: $name"

    # Remover linhas órfãs de ScrollingModule (linha sozinha antes de imports:)
    sed -i '/^[[:space:]]*ScrollingModule$/d' "$TS_FILE"

    # Adicionar ScrollingModule no final do array de imports (antes do ])
    # Mas apenas se não estiver lá ainda
    if ! grep -A 20 "@Component" "$TS_FILE" | grep -A 20 "imports:" | grep -q "ScrollingModule"; then
        sed -i '/imports: \[/,/\]/ { /\]/i\        ScrollingModule,
}' "$TS_FILE"
    fi

    # Remover vírgula dupla se existir
    sed -i 's/,,/,/g' "$TS_FILE"

    # Remover vírgula antes de ]
    sed -i 's/,[[:space:]]*\]/\]/g' "$TS_FILE"

    echo "  ✓ Corrigido"
done

echo ""
echo "✅ Correções manuais concluídas!"
