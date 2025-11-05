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

import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { SessionStorageService } from '@nifi/shared';

/**
 * Client ID management service for NiFi API requests.
 *
 * This service generates and maintains a unique client identifier that is sent
 * with all API requests to help the server track concurrent modifications from
 * the same browser session. The client ID is persisted in session storage to
 * remain consistent across page refreshes within the same session.
 *
 * @remarks
 * The client ID is used in conjunction with component revisions to implement
 * optimistic locking and prevent concurrent modification conflicts in distributed
 * NiFi clusters.
 *
 * @example
 * ```typescript
 * constructor(private client: Client) {}
 *
 * makeApiCall() {
 *   const revision = this.client.getRevision(component);
 *   // Use revision in API request
 * }
 * ```
 */
@Injectable({
    providedIn: 'root'
})
export class Client {
    private clientId: string;

    constructor(private sessionStorage: SessionStorageService) {
        let clientId = this.sessionStorage.getItem<string>('clientId');

        if (clientId === null) {
            clientId = uuidv4();
            this.sessionStorage.setItem('clientId', clientId);
        }

        this.clientId = clientId;
    }

    /**
     * Gets the unique client identifier for this browser session.
     *
     * @returns The client ID (UUID v4 format)
     */
    public getClientId(): string {
        return this.clientId;
    }

    /**
     * Builds a revision object for the specified component.
     *
     * Revisions are used to implement optimistic locking in NiFi. Each component
     * has a version number that increments on every modification. When updating
     * a component, you must provide the current revision to ensure you're modifying
     * the latest version.
     *
     * @param d - The component containing revision information
     * @returns A revision object with clientId and version
     *
     * @example
     * ```typescript
     * const processor = { revision: { version: 5 }, ...otherProps };
     * const revision = this.client.getRevision(processor);
     * // revision = { clientId: "uuid-here", version: 5 }
     * ```
     */
    public getRevision(d: any): any {
        return {
            clientId: this.clientId,
            version: d.revision.version
        };
    }
}
