/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { NoRegistryClientsDialogRequest } from '../../../state/flow';

import { RouterLink } from '@angular/router';

/**
 * NoRegistryClientsDialog Component
 *
 * Displays a dialog when no registry clients are configured.
 * Converted to OnPush change detection for improved performance.
 *
 * OnPush Benefits:
 * - Reduced change detection cycles for simple dialog components
 * - Optimized rendering for static content display
 * - Better performance in flow designer context
 *
 * Note: Dialog data is injected once via MAT_DIALOG_DATA and does not change,
 * making OnPush ideal for this use case.
 */
@Component({
    selector: 'no-registry-clients-dialog',
    imports: [MatDialogModule, MatButtonModule, RouterLink],
    templateUrl: './no-registry-clients-dialog.component.html',
    styleUrls: ['./no-registry-clients-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class NoRegistryClientsDialog {
    constructor(@Inject(MAT_DIALOG_DATA) public request: NoRegistryClientsDialogRequest) {}
}
