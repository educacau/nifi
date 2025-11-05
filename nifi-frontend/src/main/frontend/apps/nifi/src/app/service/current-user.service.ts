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
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

/**
 * Service for retrieving the current authenticated user's information and permissions.
 *
 * This service provides access to the current user's identity, permissions, and
 * authorization details. It communicates with the NiFi REST API to fetch user
 * context which is essential for determining what actions the user can perform
 * in the application.
 *
 * @remarks
 * The current user information includes:
 * - Identity (username)
 * - Login timestamp
 * - Permissions for various operations
 * - Component-specific access rights
 * - Anonymous user flag
 *
 * This service is typically called during application initialization and when
 * permissions need to be refreshed.
 *
 * @example
 * ```typescript
 * constructor(private currentUserService: CurrentUserService) {}
 *
 * ngOnInit() {
 *   this.currentUserService.getUser().subscribe(user => {
 *     console.log('Current user:', user.identity);
 *     if (user.canRead) {
 *       // User has read permissions
 *     }
 *   });
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
    private static readonly API: string = '../nifi-api';

    constructor(private httpClient: HttpClient) {}

    /**
     * Retrieves the current authenticated user's information.
     *
     * Fetches comprehensive user details including identity, permissions, and
     * authorization information from the NiFi API. This endpoint returns the
     * current user context based on the authentication token/session.
     *
     * @returns An Observable that emits the current user object containing:
     *   - identity: Username of the authenticated user
     *   - anonymous: Whether the user is anonymous
     *   - provenancePermissions: Permissions for provenance queries
     *   - countersPermissions: Permissions for counter access
     *   - tenantsPermissions: Permissions for user/group management
     *   - controllerPermissions: Permissions for controller operations
     *   - policiesPermissions: Permissions for policy management
     *   - systemPermissions: Permissions for system operations
     *   - parameterContextPermissions: Permissions for parameter contexts
     *   - restrictedComponentsPermissions: Permissions for restricted components
     *   - componentRestrictionPermissions: Array of specific component restrictions
     *   - canVersionFlows: Whether the user can version flows
     *
     * @example
     * ```typescript
     * this.currentUserService.getUser().subscribe({
     *   next: (user) => {
     *     if (user.controllerPermissions.canRead) {
     *       this.loadControllerConfig();
     *     }
     *   },
     *   error: (err) => console.error('Failed to load user', err)
     * });
     * ```
     */
    getUser(): Observable<any> {
        return this.httpClient.get(`${CurrentUserService.API}/flow/current-user`);
    }
}
