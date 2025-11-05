#!/bin/bash
# Utilitarios para conversao em lote para OnPush

# Script para adicionar OnPush a um componente
add_onpush() {
    local component_file="$1"
    
    if [ ! -f "$component_file" ]; then
        echo "File not found: $component_file"
        return 1
    fi
    
    # Check if already has OnPush
    if grep -q "ChangeDetectionStrategy.OnPush" "$component_file"; then
        echo "Component already has OnPush: $component_file"
        return 0
    fi
    
    # Check if already imports ChangeDetectionStrategy
    if ! grep -q "ChangeDetectionStrategy" "$component_file"; then
        # Add import
        sed -i "/^import.*from '@angular\/core'/s/$/\nimport { ChangeDetectionStrategy } from '@angular\/core';/" "$component_file"
    fi
    
    # Add changeDetection property to @Component
    # Find the @Component decorator and add changeDetection
    sed -i "/@Component({/,/^})/s/})$/,\n  changeDetection: ChangeDetectionStrategy.OnPush\n})/" "$component_file"
    
    echo "Added OnPush to: $component_file"
}

# Encontrar componentes que precisam OnPush
find_components_to_convert() {
    local area="${1:-.}"
    
    echo "Componentes sem OnPush em: $area"
    echo "=================================================="
    
    find "$area" -name "*.component.ts" -type f | while read comp; do
        if ! grep -q "ChangeDetectionStrategy.OnPush" "$comp"; then
            # Extract component name
            local name=$(grep -o 'export class [^ ]*' "$comp" | sed 's/export class //')
            echo "  $name - $comp"
        fi
    done
}

# Verificar status de conversao
check_conversion_status() {
    local base_path="${1:-.}"
    local total=$(find "$base_path" -name "*.component.ts" | wc -l)
    local with_onpush=$(grep -r "ChangeDetectionStrategy.OnPush" "$base_path" --include="*.component.ts" | wc -l)
    local without_onpush=$((total - with_onpush))
    
    echo "Conversao Status para: $base_path"
    echo "========================================"
    echo "Total componentes:       $total"
    echo "Com OnPush:              $with_onpush ($(echo "scale=1; $with_onpush*100/$total" | bc)%)"
    echo "Sem OnPush:              $without_onpush ($(echo "scale=1; $without_onpush*100/$total" | bc)%)"
    echo ""
}

# Listar componentes ainda sem OnPush
list_remaining() {
    local area="$1"
    
    if [ -z "$area" ]; then
        echo "Usage: list_remaining <path>"
        return 1
    fi
    
    echo "Componentes para converter em: $area"
    echo ""
    
    find "$area" -name "*.component.ts" | sort | while read comp; do
        if ! grep -q "ChangeDetectionStrategy.OnPush" "$comp"; then
            name=$(grep -o 'export class [^ ]*' "$comp" | sed 's/export class //')
            echo "[ ] $name"
            echo "    $comp"
        fi
    done
}

# Generate report
generate_report() {
    local base_path="${1:-.}"
    
    echo "Analise de Conversao OnPush"
    echo "============================"
    echo ""
    echo "Flow Designer:"
    check_conversion_status "$base_path/flow-designer"
    echo ""
    
    echo "Summary:"
    check_conversion_status "$base_path/summary"
    echo ""
    
    echo "Settings:"
    check_conversion_status "$base_path/settings"
    echo ""
}

# Usage
if [ "$1" = "help" ]; then
    echo "Utilizarios para Conversao OnPush"
    echo "=================================="
    echo ""
    echo "Comandos disponiveis:"
    echo "  add_onpush <file>                - Adicionar OnPush a um componente"
    echo "  find_components_to_convert <path> - Listar componentes sem OnPush"
    echo "  check_conversion_status <path>   - Ver status de conversao"
    echo "  list_remaining <path>            - Listar componentes pendentes"
    echo "  generate_report <path>           - Gerar relatorio de conversao"
    echo ""
    echo "Exemplos:"
    echo "  ./script.sh add_onpush apps/nifi/src/app/pages/flow-designer/ui/canvas/canvas.component.ts"
    echo "  ./script.sh check_conversion_status apps/nifi/src/app/pages"
    echo ""
elif [ "$1" = "add_onpush" ]; then
    add_onpush "$2"
elif [ "$1" = "find" ]; then
    find_components_to_convert "$2"
elif [ "$1" = "status" ]; then
    check_conversion_status "$2"
elif [ "$1" = "list" ]; then
    list_remaining "$2"
elif [ "$1" = "report" ]; then
    generate_report "$2"
else
    echo "Use: $0 help"
fi
