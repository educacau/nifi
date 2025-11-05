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

import * as FlowSelectors from './flow.selectors';
import { FlowState, flowFeatureKey } from './index';
import { initialState } from './flow.reducer';
import { ComponentType } from '@nifi/shared';

describe('Flow Selectors', () => {
    const mockFlowState: FlowState = {
        ...initialState,
        id: 'test-group-id',
        status: 'success',
        saving: true,
        versionSaving: true,
        dragging: true,
        transitionRequired: true,
        skipTransform: true,
        allowTransition: true,
        navigationCollapsed: true,
        operationCollapsed: true,
        flowAnalysisOpen: true,
        flow: {
            revision: { version: 5 },
            permissions: { canRead: true, canWrite: true },
            processGroupFlow: {
                id: 'test-group-id',
                uri: 'http://test',
                parentGroupId: 'parent-group-id',
                breadcrumb: {
                    id: 'root',
                    permissions: { canRead: true, canWrite: true },
                    versionedFlowState: 'UP_TO_DATE',
                    breadcrumb: { id: 'root', name: 'NiFi Flow' }
                },
                parameterContext: {
                    id: 'param-ctx-1',
                    permissions: { canRead: true, canWrite: true },
                    component: { id: 'param-ctx-1', name: 'Test Parameters' }
                },
                flow: {
                    processors: [],
                    connections: [],
                    processGroups: [],
                    inputPorts: [],
                    outputPorts: [],
                    remoteProcessGroups: [],
                    labels: [],
                    funnels: []
                },
                lastRefreshed: '2025-01-01T00:00:00Z'
            }
        },
        pollingProcessor: { id: 'processor-1' },
        changeVersionRequest: {
            processGroupRevision: { version: 1 },
            request: {
                requestId: 'req-1',
                processGroupId: 'test-group-id',
                uri: 'http://test',
                lastUpdated: '2025-01-01T00:00:00Z',
                complete: false,
                percentCompleted: 50,
                state: 'IN_PROGRESS'
            }
        },
        refreshRpgDetails: {
            request: {
                id: 'rpg-1',
                refreshTimestamp: '2025-01-01T00:00:00Z'
            },
            polling: true
        }
    };

    const mockCanvasState = {
        [flowFeatureKey]: mockFlowState
    };

    describe('selectFlowState', () => {
        it('should select the flow state', () => {
            const result = FlowSelectors.selectFlowState.projector(mockCanvasState);
            expect(result).toBe(mockFlowState);
        });
    });

    describe('selectFlowLoadingStatus', () => {
        it('should select the loading status', () => {
            const result = FlowSelectors.selectFlowLoadingStatus.projector(mockFlowState);
            expect(result).toBe('success');
        });

        it('should select loading status when loading', () => {
            const loadingState = { ...mockFlowState, status: 'loading' as const };
            const result = FlowSelectors.selectFlowLoadingStatus.projector(loadingState);
            expect(result).toBe('loading');
        });

        it('should select loading status when pending', () => {
            const pendingState = { ...mockFlowState, status: 'pending' as const };
            const result = FlowSelectors.selectFlowLoadingStatus.projector(pendingState);
            expect(result).toBe('pending');
        });
    });

    describe('selectChangeVersionRequest', () => {
        it('should select the change version request', () => {
            const result = FlowSelectors.selectChangeVersionRequest.projector(mockFlowState);
            expect(result).toBe(mockFlowState.changeVersionRequest);
            expect(result?.request.requestId).toBe('req-1');
        });

        it('should return null when no change version request', () => {
            const stateWithoutRequest = { ...mockFlowState, changeVersionRequest: null };
            const result = FlowSelectors.selectChangeVersionRequest.projector(stateWithoutRequest);
            expect(result).toBeNull();
        });
    });

    describe('selectPollingProcessor', () => {
        it('should select the polling processor', () => {
            const result = FlowSelectors.selectPollingProcessor.projector(mockFlowState);
            expect(result).toEqual({ id: 'processor-1' });
        });

        it('should return null when not polling', () => {
            const stateWithoutPolling = { ...mockFlowState, pollingProcessor: null };
            const result = FlowSelectors.selectPollingProcessor.projector(stateWithoutPolling);
            expect(result).toBeNull();
        });
    });

    describe('selectSaving', () => {
        it('should select saving flag when true', () => {
            const result = FlowSelectors.selectSaving.projector(mockFlowState);
            expect(result).toBe(true);
        });

        it('should select saving flag when false', () => {
            const stateNotSaving = { ...mockFlowState, saving: false };
            const result = FlowSelectors.selectSaving.projector(stateNotSaving);
            expect(result).toBe(false);
        });
    });

    describe('selectVersionSaving', () => {
        it('should select version saving flag when true', () => {
            const result = FlowSelectors.selectVersionSaving.projector(mockFlowState);
            expect(result).toBe(true);
        });

        it('should select version saving flag when false', () => {
            const stateNotSaving = { ...mockFlowState, versionSaving: false };
            const result = FlowSelectors.selectVersionSaving.projector(stateNotSaving);
            expect(result).toBe(false);
        });
    });

    describe('selectCurrentProcessGroupId', () => {
        it('should select the current process group id', () => {
            const result = FlowSelectors.selectCurrentProcessGroupId.projector(mockFlowState);
            expect(result).toBe('test-group-id');
        });

        it('should select root when at root level', () => {
            const rootState = { ...mockFlowState, id: 'root' };
            const result = FlowSelectors.selectCurrentProcessGroupId.projector(rootState);
            expect(result).toBe('root');
        });
    });

    describe('selectCurrentProcessGroupRevision', () => {
        it('should select the current process group revision', () => {
            const result = FlowSelectors.selectCurrentProcessGroupRevision.projector(mockFlowState);
            expect(result).toEqual({ version: 5 });
        });
    });

    describe('selectRefreshRpgDetails', () => {
        it('should select refresh RPG details', () => {
            const result = FlowSelectors.selectRefreshRpgDetails.projector(mockFlowState);
            expect(result).toBe(mockFlowState.refreshRpgDetails);
            expect(result?.request.id).toBe('rpg-1');
            expect(result?.polling).toBe(true);
        });

        it('should return null when not refreshing RPG', () => {
            const stateWithoutRefresh = { ...mockFlowState, refreshRpgDetails: null };
            const result = FlowSelectors.selectRefreshRpgDetails.projector(stateWithoutRefresh);
            expect(result).toBeNull();
        });
    });

    describe('selectCurrentParameterContext', () => {
        it('should select the current parameter context', () => {
            const result = FlowSelectors.selectCurrentParameterContext.projector(mockFlowState);
            expect(result).toBe(mockFlowState.flow.processGroupFlow.parameterContext);
            expect(result?.id).toBe('param-ctx-1');
        });

        it('should return null when no parameter context', () => {
            const stateWithoutContext = {
                ...mockFlowState,
                flow: {
                    ...mockFlowState.flow,
                    processGroupFlow: {
                        ...mockFlowState.flow.processGroupFlow,
                        parameterContext: null
                    }
                }
            };
            const result = FlowSelectors.selectCurrentParameterContext.projector(stateWithoutContext);
            expect(result).toBeNull();
        });
    });

    describe('selectCanvasPermissions', () => {
        it('should select canvas permissions', () => {
            const result = FlowSelectors.selectCanvasPermissions.projector(mockFlowState);
            expect(result).toEqual({ canRead: true, canWrite: true });
        });

        it('should select read-only permissions', () => {
            const readOnlyState = {
                ...mockFlowState,
                flow: {
                    ...mockFlowState.flow,
                    permissions: { canRead: true, canWrite: false }
                }
            };
            const result = FlowSelectors.selectCanvasPermissions.projector(readOnlyState);
            expect(result).toEqual({ canRead: true, canWrite: false });
        });
    });

    describe('selectBreadcrumbs', () => {
        it('should select breadcrumbs', () => {
            const result = FlowSelectors.selectBreadcrumbs.projector(mockFlowState);
            expect(result).toBe(mockFlowState.flow.processGroupFlow.breadcrumb);
            expect(result.breadcrumb.name).toBe('NiFi Flow');
        });
    });

    describe('selectParentProcessGroupId', () => {
        it('should select parent process group id', () => {
            const result = FlowSelectors.selectParentProcessGroupId.projector(mockFlowState);
            expect(result).toBe('parent-group-id');
        });

        it('should return null for root process group', () => {
            const rootState = {
                ...mockFlowState,
                flow: {
                    ...mockFlowState.flow,
                    processGroupFlow: {
                        ...mockFlowState.flow.processGroupFlow,
                        parentGroupId: null
                    }
                }
            };
            const result = FlowSelectors.selectParentProcessGroupId.projector(rootState);
            expect(result).toBeNull();
        });
    });

    describe('route-based selectors', () => {
        describe('selectProcessGroupIdFromRoute', () => {
            it('should select process group id from route params', () => {
                const route = {
                    params: { processGroupId: 'group-from-route' }
                };
                const result = FlowSelectors.selectProcessGroupIdFromRoute.projector(route);
                expect(result).toBe('group-from-route');
            });

            it('should return null when no route', () => {
                const result = FlowSelectors.selectProcessGroupIdFromRoute.projector(null);
                expect(result).toBeNull();
            });
        });

        describe('selectProcessGroupRoute', () => {
            it('should select process group from route when no component selection', () => {
                const route = {
                    params: { processGroupId: 'group-123' }
                };
                const result = FlowSelectors.selectProcessGroupRoute.projector(route);
                expect(result).toBe('group-123');
            });

            it('should return null when components are selected', () => {
                const route = {
                    params: {
                        processGroupId: 'group-123',
                        ids: 'comp-1,comp-2'
                    }
                };
                const result = FlowSelectors.selectProcessGroupRoute.projector(route);
                expect(result).toBeNull();
            });

            it('should return null when single component type is selected', () => {
                const route = {
                    params: {
                        processGroupId: 'group-123',
                        type: ComponentType.Processor
                    }
                };
                const result = FlowSelectors.selectProcessGroupRoute.projector(route);
                expect(result).toBeNull();
            });
        });

        describe('selectAnySelectedComponentIds', () => {
            it('should select multiple component ids from route', () => {
                const route = {
                    params: { ids: 'comp-1,comp-2,comp-3' }
                };
                const result = FlowSelectors.selectAnySelectedComponentIds.projector(route);
                expect(result).toEqual(['comp-1', 'comp-2', 'comp-3']);
            });

            it('should select single component id from route', () => {
                const route = {
                    params: { id: 'single-comp' }
                };
                const result = FlowSelectors.selectAnySelectedComponentIds.projector(route);
                expect(result).toEqual(['single-comp']);
            });

            it('should return empty array when no components selected', () => {
                const route = { params: {} };
                const result = FlowSelectors.selectAnySelectedComponentIds.projector(route);
                expect(result).toEqual([]);
            });

            it('should return empty array when route is null', () => {
                const result = FlowSelectors.selectAnySelectedComponentIds.projector(null);
                expect(result).toEqual([]);
            });
        });

        describe('selectBulkSelectedComponentIds', () => {
            it('should select bulk component ids', () => {
                const route = {
                    params: { ids: 'bulk-1,bulk-2' }
                };
                const result = FlowSelectors.selectBulkSelectedComponentIds.projector(route);
                expect(result).toEqual(['bulk-1', 'bulk-2']);
            });

            it('should return empty array for single component', () => {
                const route = {
                    params: { id: 'single-comp' }
                };
                const result = FlowSelectors.selectBulkSelectedComponentIds.projector(route);
                expect(result).toEqual([]);
            });
        });

        describe('selectSingleSelectedComponent', () => {
            it('should select single component with type', () => {
                const route = {
                    params: {
                        id: 'processor-123',
                        type: ComponentType.Processor
                    }
                };
                const result = FlowSelectors.selectSingleSelectedComponent.projector(route);
                expect(result).toEqual({
                    id: 'processor-123',
                    componentType: ComponentType.Processor
                });
            });

            it('should return null when no id or type', () => {
                const route = { params: {} };
                const result = FlowSelectors.selectSingleSelectedComponent.projector(route);
                expect(result).toBeNull();
            });

            it('should return null when route is null', () => {
                const result = FlowSelectors.selectSingleSelectedComponent.projector(null);
                expect(result).toBeNull();
            });
        });

        describe('selectSingleEditedComponent', () => {
            it('should select edited component when on edit route', () => {
                const route = {
                    routeConfig: { path: 'edit' },
                    params: {
                        id: 'processor-456',
                        type: ComponentType.Processor
                    }
                };
                const result = FlowSelectors.selectSingleEditedComponent.projector(route);
                expect(result).toEqual({
                    id: 'processor-456',
                    componentType: ComponentType.Processor
                });
            });

            it('should return null when not on edit route', () => {
                const route = {
                    routeConfig: { path: 'view' },
                    params: {
                        id: 'processor-456',
                        type: ComponentType.Processor
                    }
                };
                const result = FlowSelectors.selectSingleEditedComponent.projector(route);
                expect(result).toBeNull();
            });
        });
    });

    describe('selector memoization', () => {
        it('should return same reference when state has not changed', () => {
            const result1 = FlowSelectors.selectCurrentProcessGroupId.projector(mockFlowState);
            const result2 = FlowSelectors.selectCurrentProcessGroupId.projector(mockFlowState);
            expect(result1).toBe(result2);
        });

        it('should return different reference when state changes', () => {
            const result1 = FlowSelectors.selectCurrentProcessGroupId.projector(mockFlowState);
            const modifiedState = { ...mockFlowState, id: 'different-id' };
            const result2 = FlowSelectors.selectCurrentProcessGroupId.projector(modifiedState);
            expect(result1).not.toBe(result2);
        });
    });
});
