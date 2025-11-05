#!/bin/bash

# Script de verificação da implementação de Virtual Scrolling
# Autor: Claude Code Agent
# Data: 2025-11-04

BASE_DIR="/c/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app"

declare -a PRIORITY_TABLES=(
    "pages/users/ui/user-listing/user-table/user-table"
    "pages/parameter-contexts/ui/parameter-context-listing/parameter-context-table/parameter-context-table"
    "pages/settings/ui/flow-analysis-rules/flow-analysis-rule-table/flow-analysis-rule-table"
    "pages/settings/ui/reporting-tasks/reporting-task-table/reporting-task-table"
    "pages/settings/ui/registry-clients/registry-client-table/registry-client-table"
    "pages/settings/ui/parameter-providers/parameter-providers-table/parameter-providers-table"
)

declare -a CLUSTER_TABLES=(
    "pages/cluster/ui/cluster-jvm-listing/cluster-jvm-table/cluster-jvm-table"
    "pages/cluster/ui/cluster-node-listing/cluster-node-table/cluster-node-table"
    "pages/cluster/ui/cluster-system-listing/cluster-system-table/cluster-system-table"
    "pages/cluster/ui/cluster-version-listing/cluster-version-table/cluster-version-table"
    "pages/cluster/ui/common/repository-storage-table/repository-storage-table"
)

declare -a OTHER_TABLES=(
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

verify_table() {
    local table_path=$1
    local TS_FILE="${BASE_DIR}/${table_path}.component.ts"
    local HTML_FILE="${BASE_DIR}/${table_path}.component.html"
    local SCSS_FILE="${BASE_DIR}/${table_path}.component.scss"
    local TABLE_NAME=$(basename "$table_path")

    local has_import=0
    local has_in_imports=0
    local has_itemsize=0
    local has_viewport_html=0
    local has_viewport_scss=0

    if [ -f "$TS_FILE" ]; then
        grep -q "import { ScrollingModule } from '@angular/cdk/scrolling'" "$TS_FILE" && has_import=1
        grep -A 20 "imports: \[" "$TS_FILE" | grep -q "ScrollingModule" && has_in_imports=1
        grep -q "readonly itemSize = 48" "$TS_FILE" && has_itemsize=1
    fi

    if [ -f "$HTML_FILE" ]; then
        grep -q "cdk-virtual-scroll-viewport" "$HTML_FILE" && has_viewport_html=1
    fi

    if [ -f "$SCSS_FILE" ]; then
        grep -q "table-viewport" "$SCSS_FILE" && has_viewport_scss=1
    fi

    local total=$((has_import + has_in_imports + has_itemsize + has_viewport_html + has_viewport_scss))

    if [ $total -eq 5 ]; then
        echo "✅ $TABLE_NAME"
        return 0
    else
        echo "⚠️  $TABLE_NAME (${total}/5)"
        [ $has_import -eq 0 ] && echo "    - Falta import ScrollingModule"
        [ $has_in_imports -eq 0 ] && echo "    - Falta ScrollingModule em imports[]"
        [ $has_itemsize -eq 0 ] && echo "    - Falta propriedade itemSize"
        [ $has_viewport_html -eq 0 ] && echo "    - Falta viewport no HTML"
        [ $has_viewport_scss -eq 0 ] && echo "    - Falta styles no SCSS"
        return 1
    fi
}

echo "========================================="
echo "VERIFICAÇÃO - BATCH 5 VIRTUAL SCROLLING"
echo "========================================="
echo ""

echo "ALTA PRIORIDADE (6 tabelas):"
priority_ok=0
for table in "${PRIORITY_TABLES[@]}"; do
    verify_table "$table" && ((priority_ok++))
done
echo ""

echo "CLUSTER TABLES (5 tabelas):"
cluster_ok=0
for table in "${CLUSTER_TABLES[@]}"; do
    verify_table "$table" && ((cluster_ok++))
done
echo ""

echo "OUTRAS TABELAS (14 tabelas):"
other_ok=0
for table in "${OTHER_TABLES[@]}"; do
    verify_table "$table" && ((other_ok++))
done
echo ""

total_ok=$((priority_ok + cluster_ok + other_ok))
total_tables=$((${#PRIORITY_TABLES[@]} + ${#CLUSTER_TABLES[@]} + ${#OTHER_TABLES[@]}))

echo "========================================="
echo "RESUMO FINAL"
echo "========================================="
echo "Alta Prioridade: ${priority_ok}/${#PRIORITY_TABLES[@]}"
echo "Cluster Tables:  ${cluster_ok}/${#CLUSTER_TABLES[@]}"
echo "Outras Tables:   ${other_ok}/${#OTHER_TABLES[@]}"
echo "----------------------------------------"
echo "TOTAL:           ${total_ok}/${total_tables}"
echo ""

if [ $total_ok -eq $total_tables ]; then
    echo "✅ IMPLEMENTAÇÃO 100% COMPLETA!"
    exit 0
else
    echo "⚠️  Implementação parcial: $((total_ok * 100 / total_tables))%"
    exit 1
fi
