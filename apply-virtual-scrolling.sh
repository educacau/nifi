#!/bin/bash

# Script para aplicar Virtual Scrolling em múltiplas tabelas do Apache NiFi
# Autor: Claude Code Agent
# Data: 2025-11-04

BASE_DIR="/c/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app"

# Arrays com os caminhos das tabelas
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

SUCCESS_COUNT=0
ERROR_COUNT=0
declare -a ERRORS=()

echo "========================================="
echo "BATCH 5 - VIRTUAL SCROLLING IMPLEMENTATION"
echo "========================================="
echo ""
echo "Total de tabelas: ${#TABLES[@]}"
echo ""

for table_path in "${TABLES[@]}"; do
    TS_FILE="${BASE_DIR}/${table_path}.component.ts"
    HTML_FILE="${BASE_DIR}/${table_path}.component.html"
    SCSS_FILE="${BASE_DIR}/${table_path}.component.scss"

    TABLE_NAME=$(basename "$table_path")
    echo "Processando: $TABLE_NAME"

    # Verificar se os arquivos existem
    if [ ! -f "$TS_FILE" ]; then
        echo "  ❌ ERRO: Arquivo .ts não encontrado"
        ((ERROR_COUNT++))
        ERRORS+=("$TABLE_NAME: arquivo .ts não encontrado")
        continue
    fi

    # 1. Modificar arquivo TypeScript (.ts)
    # Adicionar import do ScrollingModule
    if ! grep -q "import { ScrollingModule } from '@angular/cdk/scrolling';" "$TS_FILE"; then
        # Encontrar a linha de import do Angular Material e adicionar após
        sed -i "/import.*@angular\/material/a import { ScrollingModule } from '@angular/cdk/scrolling';" "$TS_FILE"
        echo "  ✓ Import do ScrollingModule adicionado"
    else
        echo "  - ScrollingModule já importado"
    fi

    # Adicionar ScrollingModule nos imports do @Component
    if ! grep -q "ScrollingModule" "$TS_FILE" | grep -A 20 "imports:"; then
        # Adicionar antes do fechamento do array de imports
        sed -i "/imports: \[/,/\]/{ /\]/i\        ScrollingModule
}" "$TS_FILE"
        echo "  ✓ ScrollingModule adicionado aos imports do componente"
    else
        echo "  - ScrollingModule já nos imports do componente"
    fi

    # Adicionar propriedade itemSize
    if ! grep -q "readonly itemSize" "$TS_FILE"; then
        # Adicionar após a declaração da classe
        sed -i "/export class.*{/a\    readonly itemSize = 48;" "$TS_FILE"
        echo "  ✓ Propriedade itemSize adicionada"
    else
        echo "  - Propriedade itemSize já existe"
    fi

    # 2. Modificar arquivo HTML
    if [ -f "$HTML_FILE" ]; then
        # Verificar se já tem virtual scroll
        if ! grep -q "cdk-virtual-scroll-viewport" "$HTML_FILE"; then
            # Envolver a tabela com cdk-virtual-scroll-viewport
            # Remover overflow-y-auto das divs que contém a tabela
            sed -i 's/overflow-y-auto//g' "$HTML_FILE"

            # Adicionar viewport antes da tag <table
            sed -i '/<table/i\            <cdk-virtual-scroll-viewport [itemSize]="itemSize" class="table-viewport">' "$HTML_FILE"

            # Adicionar fechamento do viewport após </table>
            sed -i '/<\/table>/a\            </cdk-virtual-scroll-viewport>' "$HTML_FILE"

            echo "  ✓ Virtual scroll viewport adicionado ao HTML"
        else
            echo "  - Virtual scroll já no HTML"
        fi
    fi

    # 3. Modificar arquivo SCSS
    if [ -f "$SCSS_FILE" ]; then
        if ! grep -q "table-viewport" "$SCSS_FILE"; then
            # Adicionar estilos do viewport
            echo "" >> "$SCSS_FILE"
            echo ".table-viewport {" >> "$SCSS_FILE"
            echo "    height: 100%;" >> "$SCSS_FILE"
            echo "    overflow: auto;" >> "$SCSS_FILE"
            echo "}" >> "$SCSS_FILE"
            echo "  ✓ Estilos do viewport adicionados ao SCSS"
        else
            echo "  - Estilos do viewport já existem"
        fi
    fi

    ((SUCCESS_COUNT++))
    echo "  ✅ Concluído"
    echo ""
done

echo "========================================="
echo "RESUMO"
echo "========================================="
echo "Total processado: ${#TABLES[@]}"
echo "Sucesso: $SUCCESS_COUNT"
echo "Erros: $ERROR_COUNT"
echo ""

if [ ${#ERRORS[@]} -gt 0 ]; then
    echo "Erros encontrados:"
    for error in "${ERRORS[@]}"; do
        echo "  - $error"
    done
fi

echo ""
echo "✅ Script concluído!"
