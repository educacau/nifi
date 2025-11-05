#!/bin/bash

# Script para corrigir imports duplicados e vírgulas faltantes
# Autor: Claude Code Agent
# Data: 2025-11-04

BASE_DIR="/c/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app"

declare -a TABLES=(
    # Alta Prioridade (6 tabelas)
    "pages/users/ui/user-listing/user-table/user-table"
    "pages/parameter-contexts/ui/parameter-context-listing/parameter-context-table/parameter-context-table"
    "pages/settings/ui/flow-analysis-rules/flow-analysis-rule-table/flow-analysis-rule-table"
    "pages/settings/ui/reporting-tasks/reporting-task-table/reporting-task-table"
    "pages/settings/ui/registry-clients/registry-client-table/registry-client-table"
    "pages/settings/ui/parameter-providers/parameter-providers-table/parameter-providers-table"

    # Cluster Tables (5 tabelas)
    "pages/cluster/ui/cluster-jvm-listing/cluster-jvm-table/cluster-jvm-table"
    "pages/cluster/ui/cluster-node-listing/cluster-node-table/cluster-node-table"
    "pages/cluster/ui/cluster-system-listing/cluster-system-table/cluster-system-table"
    "pages/cluster/ui/cluster-version-listing/cluster-version-table/cluster-version-table"
    "pages/cluster/ui/common/repository-storage-table/repository-storage-table"

    # Outras tabelas (14 tabelas)
    "pages/access-policies/ui/common/policy-table/policy-table"
    "pages/counters/ui/counter-listing/counter-table/counter-table"
    "pages/parameter-contexts/ui/parameter-context-listing/parameter-table/parameter-table"
    "pages/queue/ui/queue-listing/flowfile-table/flowfile-table"
    "ui/common/controller-service/controller-service-table/controller-service-table"
    "pages/summary/ui/common/cluster-summary-dialog/connection-cluster-table/connection-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/port-cluster-table/port-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/process-group-cluster-table/process-group-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/processor-cluster-table/processor-cluster-table"
    "pages/summary/ui/common/cluster-summary-dialog/remote-process-group-cluster-table/remote-process-group-cluster-table"
    "pages/summary/ui/common/port-status-table/port-status-table"
    "pages/summary/ui/remote-process-group-status-listing/remote-process-group-status-table/remote-process-group-status-table"
    "ui/common/property-table/property-table"
    "pages/summary/ui/common/component-status-table/component-status-table"
)

echo "Corrigindo imports duplicados e vírgulas faltantes..."
echo ""

for table_path in "${TABLES[@]}"; do
    TS_FILE="${BASE_DIR}/${table_path}.component.ts"
    TABLE_NAME=$(basename "$table_path")

    if [ ! -f "$TS_FILE" ]; then
        continue
    fi

    echo "Processando: $TABLE_NAME"

    # Remover linhas duplicadas de import ScrollingModule
    awk '!seen[$0]++ || !/ScrollingModule/ {print}' "$TS_FILE" > "${TS_FILE}.tmp" && mv "${TS_FILE}.tmp" "$TS_FILE"

    # Garantir que há apenas um import ScrollingModule e está no lugar certo
    # Remover todos os imports ScrollingModule
    sed -i '/^import { ScrollingModule } from/d' "$TS_FILE"

    # Adicionar um único import após os imports do Angular Material
    sed -i "/import.*@angular\/material\/table/a import { ScrollingModule } from '@angular/cdk/scrolling';" "$TS_FILE"

    # Corrigir falta de vírgula antes de ScrollingModule no array imports
    sed -i 's/MatMenuTrigger$/MatMenuTrigger,/g' "$TS_FILE"
    sed -i 's/MatMenuItem$/MatMenuItem,/g' "$TS_FILE"
    sed -i '/ScrollingModule/s/^[[:space:]]*ScrollingModule$/        ScrollingModule/g' "$TS_FILE"

    echo "  ✓ Corrigido"
done

echo ""
echo "✅ Correção concluída!"
