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

import { controllerServicesReducer, initialState } from './controller-services.reducer';
import * as ControllerServicesActions from './controller-services.actions';
import { ControllerServicesState } from './index';

describe('Controller Services Reducer', () => {
    describe('initial state', () => {
        it('should have the correct initial state', () => {
            expect(initialState).toBeDefined();
            expect(initialState.processGroupId).toBe('root');
            expect(initialState.controllerServices).toEqual([]);
            expect(initialState.saving).toBe(false);
            expect(initialState.loadedTimestamp).toBe('');
            expect(initialState.status).toBe('pending');
            expect(initialState.parameterContext).toBeNull();
        });

        it('should have correct breadcrumb structure', () => {
            expect(initialState.breadcrumb.id).toBe('');
            expect(initialState.breadcrumb.permissions.canRead).toBe(false);
            expect(initialState.breadcrumb.permissions.canWrite).toBe(false);
            expect(initialState.breadcrumb.versionedFlowState).toBe('');
            expect(initialState.breadcrumb.breadcrumb.id).toBe('');
            expect(initialState.breadcrumb.breadcrumb.name).toBe('');
        });
    });

    describe('resetControllerServicesState action', () => {
        it('should reset to initial state', () => {
            const modifiedState: ControllerServicesState = {
                ...initialState,
                processGroupId: 'test-group',
                saving: true,
                status: 'success',
                controllerServices: [
                    {
                        id: 'cs-1',
                        permissions: { canRead: true, canWrite: true },
                        component: { id: 'cs-1', name: 'Test Service' }
                    } as any
                ]
            };

            const action = ControllerServicesActions.resetControllerServicesState();
            const result = controllerServicesReducer(modifiedState, action);

            expect(result).toEqual(initialState);
        });
    });

    describe('loadControllerServices action', () => {
        it('should set status to loading', () => {
            const action = ControllerServicesActions.loadControllerServices({
                request: { processGroupId: 'test-group' }
            });
            const result = controllerServicesReducer(initialState, action);

            expect(result.status).toBe('loading');
        });

        it('should preserve other state when setting loading status', () => {
            const stateWithServices: ControllerServicesState = {
                ...initialState,
                controllerServices: [
                    {
                        id: 'cs-1',
                        permissions: { canRead: true, canWrite: true },
                        component: { id: 'cs-1', name: 'Existing Service' }
                    } as any
                ]
            };

            const action = ControllerServicesActions.loadControllerServices({
                request: { processGroupId: 'test-group' }
            });
            const result = controllerServicesReducer(stateWithServices, action);

            expect(result.status).toBe('loading');
            expect(result.controllerServices).toHaveLength(1);
        });
    });

    describe('loadControllerServicesSuccess action', () => {
        it('should update state with loaded controller services', () => {
            const response = {
                processGroupId: 'group-123',
                breadcrumb: {
                    id: 'root',
                    permissions: { canRead: true, canWrite: true },
                    versionedFlowState: 'UP_TO_DATE',
                    breadcrumb: { id: 'root', name: 'NiFi Flow' }
                },
                controllerServices: [
                    {
                        id: 'cs-1',
                        permissions: { canRead: true, canWrite: true },
                        component: {
                            id: 'cs-1',
                            name: 'DBCPConnectionPool',
                            type: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                            state: 'ENABLED'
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
                    }
                ] as any,
                parameterContext: {
                    id: 'param-ctx-1',
                    permissions: { canRead: true, canWrite: true },
                    component: { id: 'param-ctx-1', name: 'Test Parameters' }
                } as any,
                loadedTimestamp: '2025-01-01T12:00:00Z'
            };

            const action = ControllerServicesActions.loadControllerServicesSuccess({ response });
            const result = controllerServicesReducer(initialState, action);

            expect(result.processGroupId).toBe('group-123');
            expect(result.controllerServices).toHaveLength(2);
            expect(result.controllerServices[0].component.name).toBe('DBCPConnectionPool');
            expect(result.controllerServices[1].component.name).toBe('SSLContextService');
            expect(result.breadcrumb.id).toBe('root');
            expect(result.breadcrumb.versionedFlowState).toBe('UP_TO_DATE');
            expect(result.parameterContext?.id).toBe('param-ctx-1');
            expect(result.loadedTimestamp).toBe('2025-01-01T12:00:00Z');
            expect(result.status).toBe('success');
        });

        it('should handle null parameter context', () => {
            const response = {
                processGroupId: 'group-123',
                breadcrumb: {
                    id: 'root',
                    permissions: { canRead: true, canWrite: true },
                    versionedFlowState: '',
                    breadcrumb: { id: 'root', name: 'NiFi Flow' }
                },
                controllerServices: [],
                parameterContext: null,
                loadedTimestamp: '2025-01-01T12:00:00Z'
            };

            const action = ControllerServicesActions.loadControllerServicesSuccess({ response });
            const result = controllerServicesReducer(initialState, action);

            expect(result.parameterContext).toBeNull();
        });
    });

    describe('controllerServicesBannerApiError action', () => {
        it('should set saving to false', () => {
            const stateWithSaving: ControllerServicesState = {
                ...initialState,
                saving: true
            };

            const action = ControllerServicesActions.controllerServicesBannerApiError({
                errorResponse: { status: 500, statusText: 'Internal Server Error' } as any
            });
            const result = controllerServicesReducer(stateWithSaving, action);

            expect(result.saving).toBe(false);
        });
    });

    describe('createControllerService action', () => {
        it('should set saving to true', () => {
            const action = ControllerServicesActions.createControllerService({
                request: {
                    revision: { version: 0 },
                    controllerServiceType: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                    controllerServiceBundle: {
                        group: 'org.apache.nifi',
                        artifact: 'nifi-dbcp-service-nar',
                        version: '2.0.0'
                    }
                } as any
            });
            const result = controllerServicesReducer(initialState, action);

            expect(result.saving).toBe(true);
        });
    });

    describe('createControllerServiceSuccess action', () => {
        it('should add new controller service and reset saving flag', () => {
            const stateWithSaving: ControllerServicesState = {
                ...initialState,
                saving: true
            };

            const newService = {
                id: 'cs-new',
                permissions: { canRead: true, canWrite: true },
                component: {
                    id: 'cs-new',
                    name: 'DBCPConnectionPool',
                    type: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                    state: 'DISABLED'
                }
            } as any;

            const action = ControllerServicesActions.createControllerServiceSuccess({
                response: { controllerService: newService }
            });
            const result = controllerServicesReducer(stateWithSaving, action);

            expect(result.controllerServices).toHaveLength(1);
            expect(result.controllerServices[0]).toEqual(newService);
            expect(result.saving).toBe(false);
        });

        it('should append to existing controller services', () => {
            const existingService = {
                id: 'cs-1',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-1', name: 'Existing Service' }
            } as any;

            const stateWithServices: ControllerServicesState = {
                ...initialState,
                controllerServices: [existingService],
                saving: true
            };

            const newService = {
                id: 'cs-2',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-2', name: 'New Service' }
            } as any;

            const action = ControllerServicesActions.createControllerServiceSuccess({
                response: { controllerService: newService }
            });
            const result = controllerServicesReducer(stateWithServices, action);

            expect(result.controllerServices).toHaveLength(2);
            expect(result.controllerServices[0]).toEqual(existingService);
            expect(result.controllerServices[1]).toEqual(newService);
        });
    });

    describe('inlineCreateControllerServiceSuccess action', () => {
        it('should add controller service without resetting saving flag', () => {
            const newService = {
                id: 'cs-inline',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-inline', name: 'Inline Service' }
            } as any;

            const action = ControllerServicesActions.inlineCreateControllerServiceSuccess({
                response: { controllerService: newService }
            });
            const result = controllerServicesReducer(initialState, action);

            expect(result.controllerServices).toHaveLength(1);
            expect(result.controllerServices[0]).toEqual(newService);
            expect(result.saving).toBe(false);
        });
    });

    describe('configureControllerService action', () => {
        it('should set saving to true', () => {
            const action = ControllerServicesActions.configureControllerService({
                request: {
                    id: 'cs-1',
                    uri: 'http://localhost/nifi-api/controller-services/cs-1',
                    payload: {}
                }
            });
            const result = controllerServicesReducer(initialState, action);

            expect(result.saving).toBe(true);
        });
    });

    describe('configureControllerServiceSuccess action', () => {
        it('should update existing controller service and reset saving flag', () => {
            const existingService = {
                id: 'cs-1',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                component: {
                    id: 'cs-1',
                    name: 'Old Name',
                    properties: { 'db.url': 'jdbc:old' }
                }
            } as any;

            const stateWithService: ControllerServicesState = {
                ...initialState,
                controllerServices: [existingService],
                saving: true
            };

            const updatedService = {
                ...existingService,
                revision: { version: 2 },
                component: {
                    ...existingService.component,
                    name: 'New Name',
                    properties: { 'db.url': 'jdbc:new' }
                }
            } as any;

            const action = ControllerServicesActions.configureControllerServiceSuccess({
                response: {
                    id: 'cs-1',
                    controllerService: updatedService
                }
            });
            const result = controllerServicesReducer(stateWithService, action);

            expect(result.controllerServices).toHaveLength(1);
            expect(result.controllerServices[0].component.name).toBe('New Name');
            expect(result.controllerServices[0].component.properties['db.url']).toBe('jdbc:new');
            expect(result.controllerServices[0].revision.version).toBe(2);
            expect(result.saving).toBe(false);
        });

        it('should handle service not found gracefully', () => {
            const stateWithService: ControllerServicesState = {
                ...initialState,
                controllerServices: [
                    {
                        id: 'cs-1',
                        permissions: { canRead: true, canWrite: true },
                        component: { id: 'cs-1', name: 'Service 1' }
                    } as any
                ],
                saving: true
            };

            const action = ControllerServicesActions.configureControllerServiceSuccess({
                response: {
                    id: 'cs-nonexistent',
                    controllerService: {
                        id: 'cs-nonexistent',
                        permissions: { canRead: true, canWrite: true },
                        component: { id: 'cs-nonexistent', name: 'Nonexistent' }
                    } as any
                }
            });
            const result = controllerServicesReducer(stateWithService, action);

            expect(result.controllerServices).toHaveLength(1);
            expect(result.controllerServices[0].id).toBe('cs-1');
            expect(result.saving).toBe(false);
        });
    });

    describe('deleteControllerService action', () => {
        it('should set saving to true', () => {
            const action = ControllerServicesActions.deleteControllerService({
                request: {
                    controllerService: {
                        id: 'cs-1',
                        permissions: { canRead: true, canWrite: true },
                        component: { id: 'cs-1' }
                    } as any
                }
            });
            const result = controllerServicesReducer(initialState, action);

            expect(result.saving).toBe(true);
        });
    });

    describe('deleteControllerServiceSuccess action', () => {
        it('should remove controller service from state and reset saving flag', () => {
            const service1 = {
                id: 'cs-1',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-1', name: 'Service 1' }
            } as any;

            const service2 = {
                id: 'cs-2',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-2', name: 'Service 2' }
            } as any;

            const stateWithServices: ControllerServicesState = {
                ...initialState,
                controllerServices: [service1, service2],
                saving: true
            };

            const action = ControllerServicesActions.deleteControllerServiceSuccess({
                response: { controllerService: service1 }
            });
            const result = controllerServicesReducer(stateWithServices, action);

            expect(result.controllerServices).toHaveLength(1);
            expect(result.controllerServices[0].id).toBe('cs-2');
            expect(result.saving).toBe(false);
        });

        it('should handle deleting the only service', () => {
            const service = {
                id: 'cs-1',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-1', name: 'Only Service' }
            } as any;

            const stateWithOneService: ControllerServicesState = {
                ...initialState,
                controllerServices: [service],
                saving: true
            };

            const action = ControllerServicesActions.deleteControllerServiceSuccess({
                response: { controllerService: service }
            });
            const result = controllerServicesReducer(stateWithOneService, action);

            expect(result.controllerServices).toHaveLength(0);
            expect(result.saving).toBe(false);
        });
    });

    describe('edge cases', () => {
        it('should handle undefined state gracefully', () => {
            const action = ControllerServicesActions.resetControllerServicesState();
            const result = controllerServicesReducer(undefined, action);

            expect(result).toEqual(initialState);
        });

        it('should not mutate original state', () => {
            const originalState = { ...initialState };
            const action = ControllerServicesActions.loadControllerServices({
                request: { processGroupId: 'test' }
            });
            controllerServicesReducer(initialState, action);

            expect(initialState).toEqual(originalState);
        });

        it('should handle multiple rapid state updates', () => {
            let state = initialState;

            state = controllerServicesReducer(
                state,
                ControllerServicesActions.loadControllerServices({ request: { processGroupId: 'test' } })
            );
            expect(state.status).toBe('loading');

            const service = {
                id: 'cs-1',
                permissions: { canRead: true, canWrite: true },
                component: { id: 'cs-1', name: 'Service' }
            } as any;

            state = controllerServicesReducer(
                state,
                ControllerServicesActions.createControllerService({ request: {} as any })
            );
            expect(state.saving).toBe(true);

            state = controllerServicesReducer(
                state,
                ControllerServicesActions.createControllerServiceSuccess({ response: { controllerService: service } })
            );
            expect(state.saving).toBe(false);
            expect(state.controllerServices).toHaveLength(1);
        });
    });
});
