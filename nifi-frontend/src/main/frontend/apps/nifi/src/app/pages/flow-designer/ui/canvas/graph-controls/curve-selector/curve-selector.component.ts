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

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { ConnectionManager } from '../../../../service/manager/connection-manager.service';
import {
    ConnectionCurveType,
    CURVE_TYPE_OPTIONS,
    CurveTypeMetadata
} from '../../../../service/manager/connection-curve-types';

@Component({
    selector: 'curve-selector',
    standalone: true,
    imports: [CommonModule, MatFormFieldModule, MatSelectModule, MatTooltipModule, MatIconModule],
    templateUrl: './curve-selector.component.html',
    styleUrls: ['./curve-selector.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CurveSelectorComponent {
    curveOptions: CurveTypeMetadata[] = CURVE_TYPE_OPTIONS;
    selectedCurveType: ConnectionCurveType;

    constructor(private connectionManager: ConnectionManager) {
        this.selectedCurveType = this.connectionManager.getCurveType();
    }

    onCurveTypeChange(curveType: ConnectionCurveType): void {
        this.selectedCurveType = curveType;
        this.connectionManager.setCurveType(curveType);
    }
}
