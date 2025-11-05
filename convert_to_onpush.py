#!/usr/bin/env python3
"""
Script para converter componentes Angular para OnPush Change Detection
"""
import os
import re

def convert_component_to_onpush(file_path, component_name, description):
    """Converte um componente para OnPush Change Detection"""

    print(f"Processing: {file_path}")

    # Ler o arquivo
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # 1. Adicionar ChangeDetectionStrategy ao import de @angular/core
    # Procurar pelo import do Component
    import_pattern = r"(import\s*{[^}]*)(Component)([^}]*}\s*from\s*'@angular/core';)"

    def add_change_detection_strategy(match):
        before = match.group(1)
        component = match.group(2)
        after = match.group(3)

        # Verificar se ChangeDetectionStrategy já está no import
        if 'ChangeDetectionStrategy' in before or 'ChangeDetectionStrategy' in after:
            return match.group(0)

        # Adicionar ChangeDetectionStrategy antes de Component
        return f"{before}ChangeDetectionStrategy, {component}{after}"

    content = re.sub(import_pattern, add_change_detection_strategy, content)

    # 2. Adicionar JSDoc e changeDetection ao @Component decorator
    # Procurar pelo @Component decorator
    component_pattern = r"(@Component\(\{[^}]*\})\)"

    def add_jsdoc_and_change_detection(match):
        component_decorator = match.group(1)

        # Verificar se já tem changeDetection
        if 'changeDetection:' in component_decorator or 'changeDetection :'  in component_decorator:
            return match.group(0)

        # Criar o JSDoc comment
        jsdoc = f'''/**
 * {component_name} for {description}.
 *
 * This component uses OnPush change detection for improved performance.
 * Change detection is triggered automatically by:
 * - @Input property changes
 * - Async pipe subscriptions
 * - Template events
 */
'''

        # Adicionar changeDetection ao decorator
        # Remover o último }
        decorator_content = component_decorator[:-1]

        # Adicionar vírgula se necessário
        if not decorator_content.rstrip().endswith(','):
            decorator_content += ','

        # Adicionar changeDetection
        new_decorator = f"{decorator_content}\n    changeDetection: ChangeDetectionStrategy.OnPush\n}}"

        return f"{jsdoc}{new_decorator})"

    content = re.sub(component_pattern, add_jsdoc_and_change_detection, content, flags=re.DOTALL)

    # Salvar apenas se houve mudanças
    if content != original_content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"[OK] Converted: {file_path}")
        return True
    else:
        print(f"[SKIP] No changes needed: {file_path}")
        return False

# Lista de componentes a serem convertidos
components = [
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/provenance/ui/provenance-event-listing/provenance-event-table/lineage/lineage.component.ts',
        'name': 'LineageComponent',
        'description': 'visualizing provenance event lineage'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/login/feature/login.component.ts',
        'name': 'Login',
        'description': 'user authentication'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/login/ui/login-form/login-form.component.ts',
        'name': 'LoginForm',
        'description': 'user credential input'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/logout/feature/logout.component.ts',
        'name': 'Logout',
        'description': 'user session termination'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/summary/ui/output-port-status-listing/output-port-status-listing.component.ts',
        'name': 'OutputPortStatusListing',
        'description': 'displaying output port status information'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/summary/ui/process-group-status-listing/process-group-status-listing.component.ts',
        'name': 'ProcessGroupStatusListing',
        'description': 'displaying process group status information'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/summary/ui/processor-status-listing/processor-status-listing.component.ts',
        'name': 'ProcessorStatusListing',
        'description': 'displaying processor status information'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/provenance/feature/provenance.component.ts',
        'name': 'Provenance',
        'description': 'managing provenance event queries'
    },
    {
        'path': 'C:/Projetos/nifi-2.6.0/nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/provenance/ui/provenance-event-listing/provenance-search-dialog/provenance-search-dialog.component.ts',
        'name': 'ProvenanceSearchDialog',
        'description': 'configuring provenance search criteria'
    }
]

# Converter todos os componentes
successful = 0
total = len(components)

print(f"\n{'='*60}")
print(f"Converting {total} components to OnPush Change Detection")
print(f"{'='*60}\n")

for component in components:
    if os.path.exists(component['path']):
        if convert_component_to_onpush(component['path'], component['name'], component['description']):
            successful += 1
    else:
        print(f"[ERROR] File not found: {component['path']}")

print(f"\n{'='*60}")
print(f"Conversion Complete: {successful}/{total} components converted")
print(f"{'='*60}\n")
