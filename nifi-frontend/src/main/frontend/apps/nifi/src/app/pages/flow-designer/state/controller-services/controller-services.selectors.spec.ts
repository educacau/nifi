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

import * as ControllerServicesSelectors from './controller-services.selectors';
import { ControllerServicesState, controllerServicesFeatureKey } from './index';
import { initialState } from './controller-services.reducer';

describe('Controller Services Selectors', () => {
    const mockControllerServices = [
        {
            id: 'cs-1',
            permissions: { canRead: true, canWrite: true },
            component: {
                id: 'cs-1',
                name: 'DBCPConnectionPool',
                type: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                state: 'ENABLED',
                properties: {
                    'database-driver-class-name': 'org.postgresql.Driver',
                    'database-connection-url': 'jdbc:postgresql://localhost:5432/nifi'
                }
            }
        },
        {
            id: 'cs-2',
            permissions: { canRead: true, canWrite: true },
            component: {
                id: 'cs-2',
                name: 'SSLContextService',
                type: 'org.apache.nifi.ssl.StandardSSLContextService',
                state: 'DISABLED'
            }
        },
        {
            id: 'cs-3',
            permissions: { canRead: false, canWrite: false },
            component: {
                id: 'cs-3',
                name: 'RestrictedService',
                type: 'org.apache.nifi.custom.RestrictedService',
                state: 'ENABLED'
            }
        }
    ] as any;

    const mockControllerServicesState: ControllerServicesState = {
        processGroupId: 'test-group-id',
        controllerServices: mockControllerServices,
        breadcrumb: {
            id: 'root',
            permissions: { canRead: true, canWrite: true },
            versionedFlowState: 'UP_TO_DATE',
            breadcrumb: { id: 'root', name: 'NiFi Flow' }
        },
        parameterContext: {
            id: 'param-ctx-1',
            permissions: { canRead: true, canWrite: true },
            component: {
                id: 'param-ctx-1',
                name: 'Test Parameters'
            }
        } as any,
        saving: true,
        loadedTimestamp: '2025-01-01T12:00:00Z',
        status: 'success'
    };

    const mockCanvasState = {
        [controllerServicesFeatureKey]: mockControllerServicesState
    };

    describe('selectControllerServicesState', () => {
        it('should select the controller services state', () => {
            const result = ControllerServicesSelectors.selectControllerServicesState.projector(mockCanvasState);
            expect(result).toBe(mockControllerServicesState);
        });
    });

    describe('selectSaving', () => {
        it('should select saving flag when true', () => {
            const result = ControllerServicesSelectors.selectSaving.projector(mockControllerServicesState);
            expect(result).toBe(true);
        });

        it('should select saving flag when false', () => {
            const stateNotSaving = { ...mockControllerServicesState, saving: false };
            const result = ControllerServicesSelectors.selectSaving.projector(stateNotSaving);
            expect(result).toBe(false);
        });
    });

    describe('selectStatus', () => {
        it('should select status when success', () => {
            const result = ControllerServicesSelectors.selectStatus.projector(mockControllerServicesState);
            expect(result).toBe('success');
        });

        it('should select status when loading', () => {
            const loadingState = { ...mockControllerServicesState, status: 'loading' as const };
            const result = ControllerServicesSelectors.selectStatus.projector(loadingState);
            expect(result).toBe('loading');
        });

        it('should select status when pending', () => {
            const pendingState = { ...mockControllerServicesState, status: 'pending' as const };
            const result = ControllerServicesSelectors.selectStatus.projector(pendingState);
            expect(result).toBe('pending');
        });
    });

    describe('selectCurrentProcessGroupId', () => {
        it('should select the current process group id', () => {
            const result = ControllerServicesSelectors.selectCurrentProcessGroupId.projector(mockControllerServicesState);
            expect(result).toBe('test-group-id');
        });

        it('should select root process group id', () => {
            const rootState = { ...mockControllerServicesState, processGroupId: 'root' };
            const result = ControllerServicesSelectors.selectCurrentProcessGroupId.projector(rootState);
            expect(result).toBe('root');
        });
    });

    describe('selectParameterContext', () => {
        it('should select the parameter context', () => {
            const result = ControllerServicesSelectors.selectParameterContext.projector(mockControllerServicesState);
            expect(result).toBe(mockControllerServicesState.parameterContext);
            expect(result?.id).toBe('param-ctx-1');
            expect(result?.component.name).toBe('Test Parameters');
        });

        it('should return null when no parameter context', () => {
            const stateWithoutContext = { ...mockControllerServicesState, parameterContext: null };
            const result = ControllerServicesSelectors.selectParameterContext.projector(stateWithoutContext);
            expect(result).toBeNull();
        });
    });

    describe('selectProcessGroupIdFromRoute', () => {
        it('should select process group id from route params', () => {
            const route = {
                params: { processGroupId: 'group-from-route' }
            };
            const result = ControllerServicesSelectors.selectProcessGroupIdFromRoute.projector(route);
            expect(result).toBe('group-from-route');
        });

        it('should return null when no route', () => {
            const result = ControllerServicesSelectors.selectProcessGroupIdFromRoute.projector(null);
            expect(result).toBeNull();
        });

        it('should return null when route has no params', () => {
            const route = { params: {} };
            const result = ControllerServicesSelectors.selectProcessGroupIdFromRoute.projector(route);
            expect(result).toBeUndefined();
        });
    });

    describe('selectControllerServiceIdFromRoute', () => {
        it('should select controller service id from route params', () => {
            const route = {
                params: { id: 'cs-from-route' }
            };
            const result = ControllerServicesSelectors.selectControllerServiceIdFromRoute.projector(route);
            expect(result).toBe('cs-from-route');
        });

        it('should return null when no route', () => {
            const result = ControllerServicesSelectors.selectControllerServiceIdFromRoute.projector(null);
            expect(result).toBeNull();
        });

        it('should return null when route has no id param', () => {
            const route = { params: {} };
            const result = ControllerServicesSelectors.selectControllerServiceIdFromRoute.projector(route);
            expect(result).toBeUndefined();
        });
    });

    describe('selectSingleEditedService', () => {
        it('should select service id when on edit route', () => {
            const route = {
                routeConfig: { path: 'edit' },
                params: { id: 'cs-edit' }
            };
            const result = ControllerServicesSelectors.selectSingleEditedService.projector(route);
            expect(result).toBe('cs-edit');
        });

        it('should return null when not on edit route', () => {
            const route = {
                routeConfig: { path: 'view' },
                params: { id: 'cs-view' }
            };
            const result = ControllerServicesSelectors.selectSingleEditedService.projector(route);
            expect(result).toBeNull();
        });

        it('should return null when route is null', () => {
            const result = ControllerServicesSelectors.selectSingleEditedService.projector(null);
            expect(result).toBeNull();
        });
    });

    describe('selectServices', () => {
        it('should select all controller services', () => {
            const result = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            expect(result).toBe(mockControllerServices);
            expect(result).toHaveLength(3);
        });

        it('should return empty array when no services', () => {
            const emptyState = { ...mockControllerServicesState, controllerServices: [] };
            const result = ControllerServicesSelectors.selectServices.projector(emptyState);
            expect(result).toEqual([]);
        });
    });

    describe('selectService', () => {
        it('should select a specific service by id', () => {
            const selector = ControllerServicesSelectors.selectService('cs-1');
            const result = selector.projector(mockControllerServices);
            expect(result).toBe(mockControllerServices[0]);
            expect(result?.component.name).toBe('DBCPConnectionPool');
        });

        it('should select a different service by id', () => {
            const selector = ControllerServicesSelectors.selectService('cs-2');
            const result = selector.projector(mockControllerServices);
            expect(result).toBe(mockControllerServices[1]);
            expect(result?.component.name).toBe('SSLContextService');
        });

        it('should return undefined for non-existent service', () => {
            const selector = ControllerServicesSelectors.selectService('nonexistent');
            const result = selector.projector(mockControllerServices);
            expect(result).toBeUndefined();
        });

        it('should handle empty services array', () => {
            const selector = ControllerServicesSelectors.selectService('cs-1');
            const result = selector.projector([]);
            expect(result).toBeUndefined();
        });
    });

    describe('selector memoization', () => {
        it('should return same reference when state has not changed', () => {
            const result1 = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            const result2 = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            expect(result1).toBe(result2);
        });

        it('should return different reference when state changes', () => {
            const result1 = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            const modifiedState = {
                ...mockControllerServicesState,
                controllerServices: [...mockControllerServices]
            };
            const result2 = ControllerServicesSelectors.selectServices.projector(modifiedState);
            expect(result1).not.toBe(result2);
        });

        it('should handle selector with parameters correctly', () => {
            const selector1 = ControllerServicesSelectors.selectService('cs-1');
            const selector2 = ControllerServicesSelectors.selectService('cs-1');
            const result1 = selector1.projector(mockControllerServices);
            const result2 = selector2.projector(mockControllerServices);
            expect(result1).toBe(result2);
        });
    });

    describe('complex scenarios', () => {
        it('should select services with different states', () => {
            const result = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            const enabledServices = result.filter((s: any) => s.component.state === 'ENABLED');
            const disabledServices = result.filter((s: any) => s.component.state === 'DISABLED');
            expect(enabledServices).toHaveLength(2);
            expect(disabledServices).toHaveLength(1);
        });

        it('should select services with different permissions', () => {
            const result = ControllerServicesSelectors.selectServices.projector(mockControllerServicesState);
            const readableServices = result.filter((s: any) => s.permissions.canRead);
            const writableServices = result.filter((s: any) => s.permissions.canWrite);
            expect(readableServices).toHaveLength(2);
            expect(writableServices).toHaveLength(2);
        });

        it('should work with initial state', () => {
            const result = ControllerServicesSelectors.selectServices.projector(initialState);
            expect(result).toEqual([]);
        });

        it('should handle state transitions', () => {
            const pendingState = { ...mockControllerServicesState, status: 'pending' as const };
            const loadingState = { ...mockControllerServicesState, status: 'loading' as const };
            const successState = { ...mockControllerServicesState, status: 'success' as const };

            expect(ControllerServicesSelectors.selectStatus.projector(pendingState)).toBe('pending');
            expect(ControllerServicesSelectors.selectStatus.projector(loadingState)).toBe('loading');
            expect(ControllerServicesSelectors.selectStatus.projector(successState)).toBe('success');
        });
    });
});
