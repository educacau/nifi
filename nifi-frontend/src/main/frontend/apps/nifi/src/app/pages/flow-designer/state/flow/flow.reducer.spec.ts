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

import { flowReducer, initialState } from './flow.reducer';
import * as FlowActions from './flow.actions';
import { FlowState } from './index';
import { ComponentType } from '@nifi/shared';

describe('Flow Reducer', () => {
    describe('initial state', () => {
        it('should have the correct initial state', () => {
            expect(initialState).toBeDefined();
            expect(initialState.id).toBe('root');
            expect(initialState.status).toBe('pending');
            expect(initialState.dragging).toBe(false);
            expect(initialState.saving).toBe(false);
            expect(initialState.versionSaving).toBe(false);
            expect(initialState.transitionRequired).toBe(false);
            expect(initialState.skipTransform).toBe(false);
            expect(initialState.allowTransition).toBe(false);
            expect(initialState.navigationCollapsed).toBe(false);
            expect(initialState.operationCollapsed).toBe(false);
            expect(initialState.flowAnalysisOpen).toBe(false);
            expect(initialState.addedCache).toEqual([]);
            expect(initialState.removedCache).toEqual([]);
            expect(initialState.changeVersionRequest).toBeNull();
            expect(initialState.pollingProcessor).toBeNull();
            expect(initialState.refreshRpgDetails).toBeNull();
        });

        it('should have correct flow structure', () => {
            expect(initialState.flow.processGroupFlow.flow.processors).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.connections).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.processGroups).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.inputPorts).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.outputPorts).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.remoteProcessGroups).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.labels).toEqual([]);
            expect(initialState.flow.processGroupFlow.flow.funnels).toEqual([]);
        });
    });

    describe('resetFlowState action', () => {
        it('should reset to initial state', () => {
            const modifiedState: FlowState = {
                ...initialState,
                id: 'test-id',
                dragging: true,
                saving: true,
                status: 'success'
            };

            const action = FlowActions.resetFlowState();
            const result = flowReducer(modifiedState, action);

            expect(result).toEqual(initialState);
        });
    });

    describe('loadProcessGroup action', () => {
        it('should set status to loading and clear caches', () => {
            const stateWithCaches: FlowState = {
                ...initialState,
                addedCache: ['id1', 'id2'],
                removedCache: ['id3', 'id4']
            };

            const action = FlowActions.loadProcessGroup({
                request: { id: 'test-group', transitionRequired: true }
            });
            const result = flowReducer(stateWithCaches, action);

            expect(result.status).toBe('loading');
            expect(result.addedCache).toEqual([]);
            expect(result.removedCache).toEqual([]);
            expect(result.transitionRequired).toBe(true);
        });

        it('should handle transitionRequired being false', () => {
            const action = FlowActions.loadProcessGroup({
                request: { id: 'test-group', transitionRequired: false }
            });
            const result = flowReducer(initialState, action);

            expect(result.transitionRequired).toBe(false);
        });
    });

    describe('loadProcessGroupSuccess action', () => {
        it('should update flow state with response', () => {
            const response = {
                id: 'new-group-id',
                flow: {
                    revision: { version: 1 },
                    permissions: { canRead: true, canWrite: true },
                    processGroupFlow: {
                        id: 'new-group-id',
                        uri: 'http://test',
                        parentGroupId: null,
                        breadcrumb: {
                            id: 'root',
                            permissions: { canRead: true, canWrite: true },
                            versionedFlowState: '',
                            breadcrumb: { id: 'root', name: 'NiFi Flow' }
                        },
                        parameterContext: null,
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
                flowStatus: {
                    controllerStatus: {
                        activeThreadCount: 5,
                        terminatedThreadCount: 0,
                        queued: '10 (1 MB)',
                        flowFilesQueued: 10,
                        bytesQueued: 1024,
                        runningCount: 3,
                        stoppedCount: 2,
                        invalidCount: 0,
                        disabledCount: 0,
                        activeRemotePortCount: 0,
                        inactiveRemotePortCount: 0
                    }
                },
                controllerBulletins: {
                    bulletins: [],
                    controllerServiceBulletins: [],
                    flowRegistryClientBulletins: [],
                    parameterProviderBulletins: [],
                    reportingTaskBulletins: []
                },
                registryClients: [],
                connectedStateChanged: false
            };

            const action = FlowActions.loadProcessGroupSuccess({ response });
            const result = flowReducer(initialState, action);

            expect(result.id).toBe('new-group-id');
            expect(result.status).toBe('success');
            expect(result.flowStatus.controllerStatus.activeThreadCount).toBe(5);
            expect(result.flowStatus.controllerStatus.runningCount).toBe(3);
        });
    });

    describe('loadProcessGroupComplete action', () => {
        it('should set status to complete', () => {
            const stateWithSuccess: FlowState = {
                ...initialState,
                status: 'success'
            };

            const response = {
                id: 'test-group',
                flow: initialState.flow,
                flowStatus: initialState.flowStatus,
                controllerBulletins: initialState.controllerBulletins,
                connectedStateChanged: false,
                registryClients: []
            };

            const action = FlowActions.loadProcessGroupComplete({ response });
            const result = flowReducer(stateWithSuccess, action);

            expect(result.status).toBe('complete');
        });
    });

    describe('setDragging action', () => {
        it('should set dragging to true', () => {
            const action = FlowActions.setDragging({ dragging: true });
            const result = flowReducer(initialState, action);

            expect(result.dragging).toBe(true);
        });

        it('should set dragging to false', () => {
            const stateWithDragging: FlowState = { ...initialState, dragging: true };
            const action = FlowActions.setDragging({ dragging: false });
            const result = flowReducer(stateWithDragging, action);

            expect(result.dragging).toBe(false);
        });
    });

    describe('setTransitionRequired action', () => {
        it('should set transitionRequired to true', () => {
            const action = FlowActions.setTransitionRequired({ transitionRequired: true });
            const result = flowReducer(initialState, action);

            expect(result.transitionRequired).toBe(true);
        });

        it('should set transitionRequired to false', () => {
            const action = FlowActions.setTransitionRequired({ transitionRequired: false });
            const result = flowReducer(initialState, action);

            expect(result.transitionRequired).toBe(false);
        });
    });

    describe('setSkipTransform action', () => {
        it('should set skipTransform to true', () => {
            const action = FlowActions.setSkipTransform({ skipTransform: true });
            const result = flowReducer(initialState, action);

            expect(result.skipTransform).toBe(true);
        });

        it('should set skipTransform to false', () => {
            const action = FlowActions.setSkipTransform({ skipTransform: false });
            const result = flowReducer(initialState, action);

            expect(result.skipTransform).toBe(false);
        });
    });

    describe('setAllowTransition action', () => {
        it('should set allowTransition to true', () => {
            const action = FlowActions.setAllowTransition({ allowTransition: true });
            const result = flowReducer(initialState, action);

            expect(result.allowTransition).toBe(true);
        });
    });

    describe('navigateWithoutTransform action', () => {
        it('should set skipTransform to true', () => {
            const action = FlowActions.navigateWithoutTransform({ url: ['/'] });
            const result = flowReducer(initialState, action);

            expect(result.skipTransform).toBe(true);
        });
    });

    describe('setNavigationCollapsed action', () => {
        it('should set navigationCollapsed', () => {
            const action = FlowActions.setNavigationCollapsed({ navigationCollapsed: true });
            const result = flowReducer(initialState, action);

            expect(result.navigationCollapsed).toBe(true);
        });
    });

    describe('setOperationCollapsed action', () => {
        it('should set operationCollapsed', () => {
            const action = FlowActions.setOperationCollapsed({ operationCollapsed: true });
            const result = flowReducer(initialState, action);

            expect(result.operationCollapsed).toBe(true);
        });
    });

    describe('setFlowAnalysisOpen action', () => {
        it('should set flowAnalysisOpen', () => {
            const action = FlowActions.setFlowAnalysisOpen({ flowAnalysisOpen: true });
            const result = flowReducer(initialState, action);

            expect(result.flowAnalysisOpen).toBe(true);
        });
    });

    describe('createProcessor action', () => {
        it('should set saving to true', () => {
            const action = FlowActions.createProcessor({
                request: {
                    type: ComponentType.Processor,
                    position: { x: 100, y: 200 },
                    revision: { version: 0 },
                    processorType: 'org.apache.nifi.processors.standard.GenerateFlowFile',
                    processorBundle: { group: 'org.apache.nifi', artifact: 'nifi-standard-nar', version: '2.0.0' }
                }
            });
            const result = flowReducer(initialState, action);

            expect(result.saving).toBe(true);
        });
    });

    describe('createComponentSuccess action', () => {
        it('should add a processor to the flow', () => {
            const processor = {
                id: 'processor-1',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                position: { x: 100, y: 200 },
                component: {
                    id: 'processor-1',
                    type: 'org.apache.nifi.processors.standard.GenerateFlowFile',
                    name: 'GenerateFlowFile'
                }
            };

            const action = FlowActions.createComponentSuccess({
                response: {
                    type: ComponentType.Processor,
                    payload: processor
                }
            });
            const result = flowReducer(initialState, action);

            expect(result.flow.processGroupFlow.flow.processors).toHaveLength(1);
            expect(result.flow.processGroupFlow.flow.processors[0]).toEqual(processor);
        });

        it('should add a connection to the flow', () => {
            const connection = {
                id: 'connection-1',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                position: { x: 0, y: 0 },
                component: {
                    id: 'connection-1',
                    source: { id: 'processor-1', type: ComponentType.Processor },
                    destination: { id: 'processor-2', type: ComponentType.Processor }
                }
            };

            const action = FlowActions.createComponentSuccess({
                response: {
                    type: ComponentType.Connection,
                    payload: connection
                }
            });
            const result = flowReducer(initialState, action);

            expect(result.flow.processGroupFlow.flow.connections).toHaveLength(1);
            expect(result.flow.processGroupFlow.flow.connections[0]).toEqual(connection);
        });
    });

    describe('createComponentComplete action', () => {
        it('should reset saving and dragging flags and update addedCache', () => {
            const stateWithSaving: FlowState = {
                ...initialState,
                saving: true,
                dragging: true
            };

            const action = FlowActions.createComponentComplete({
                response: {
                    type: ComponentType.Processor,
                    payload: { id: 'new-processor-id' }
                }
            });
            const result = flowReducer(stateWithSaving, action);

            expect(result.saving).toBe(false);
            expect(result.dragging).toBe(false);
            expect(result.addedCache).toContain('new-processor-id');
        });
    });

    describe('deleteComponentsSuccess action', () => {
        it('should remove components from flow', () => {
            const processor1 = {
                id: 'processor-1',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                position: { x: 100, y: 200 },
                component: { id: 'processor-1' }
            };

            const processor2 = {
                id: 'processor-2',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                position: { x: 300, y: 400 },
                component: { id: 'processor-2' }
            };

            const stateWithProcessors: FlowState = {
                ...initialState,
                flow: {
                    ...initialState.flow,
                    processGroupFlow: {
                        ...initialState.flow.processGroupFlow,
                        flow: {
                            ...initialState.flow.processGroupFlow.flow,
                            processors: [processor1, processor2]
                        }
                    }
                }
            };

            const action = FlowActions.deleteComponentsSuccess({
                response: [{ id: 'processor-1', type: ComponentType.Processor }]
            });
            const result = flowReducer(stateWithProcessors, action);

            expect(result.flow.processGroupFlow.flow.processors).toHaveLength(1);
            expect(result.flow.processGroupFlow.flow.processors[0].id).toBe('processor-2');
            expect(result.removedCache).toContain('processor-1');
        });
    });

    describe('updateComponentSuccess action', () => {
        it('should update existing processor in flow', () => {
            const existingProcessor = {
                id: 'processor-1',
                revision: { version: 1 },
                permissions: { canRead: true, canWrite: true },
                position: { x: 100, y: 200 },
                component: { id: 'processor-1', name: 'Old Name' }
            };

            const stateWithProcessor: FlowState = {
                ...initialState,
                flow: {
                    ...initialState.flow,
                    processGroupFlow: {
                        ...initialState.flow.processGroupFlow,
                        flow: {
                            ...initialState.flow.processGroupFlow.flow,
                            processors: [existingProcessor]
                        }
                    }
                },
                saving: true
            };

            const updatedProcessor = {
                ...existingProcessor,
                revision: { version: 2 },
                component: { ...existingProcessor.component, name: 'New Name' }
            };

            const action = FlowActions.updateComponentSuccess({
                response: {
                    id: 'processor-1',
                    type: ComponentType.Processor,
                    response: updatedProcessor
                }
            });
            const result = flowReducer(stateWithProcessor, action);

            expect(result.flow.processGroupFlow.flow.processors).toHaveLength(1);
            expect(result.flow.processGroupFlow.flow.processors[0].component.name).toBe('New Name');
            expect(result.flow.processGroupFlow.flow.processors[0].revision.version).toBe(2);
            expect(result.saving).toBe(false);
        });
    });

    describe('flowBannerError action', () => {
        it('should reset dragging and saving flags', () => {
            const stateWithFlags: FlowState = {
                ...initialState,
                dragging: true,
                saving: true,
                versionSaving: true
            };

            const action = FlowActions.flowBannerError({
                errorContext: {
                    key: 'flow-error',
                    title: 'Error',
                    message: 'An error occurred'
                }
            });
            const result = flowReducer(stateWithFlags, action);

            expect(result.dragging).toBe(false);
            expect(result.saving).toBe(false);
            expect(result.versionSaving).toBe(false);
        });
    });

    describe('startPollingProcessorUntilStopped action', () => {
        it('should set pollingProcessor', () => {
            const request = { id: 'processor-1' };
            const action = FlowActions.startPollingProcessorUntilStopped({ request });
            const result = flowReducer(initialState, action);

            expect(result.pollingProcessor).toEqual(request);
        });
    });

    describe('stopPollingProcessor action', () => {
        it('should clear pollingProcessor', () => {
            const stateWithPolling: FlowState = {
                ...initialState,
                pollingProcessor: { id: 'processor-1' }
            };

            const action = FlowActions.stopPollingProcessor();
            const result = flowReducer(stateWithPolling, action);

            expect(result.pollingProcessor).toBeNull();
        });
    });

    describe('setRegistryClients action', () => {
        it('should set registry clients', () => {
            const registryClients = [
                {
                    id: 'registry-1',
                    revision: { version: 1 },
                    uri: 'http://localhost/nifi-api/controller/registry-clients/registry-1',
                    permissions: { canRead: true, canWrite: true },
                    component: { id: 'registry-1', name: 'Test Registry' }
                }
            ] as any;

            const action = FlowActions.setRegistryClients({ request: registryClients });
            const result = flowReducer(initialState, action);

            expect(result.registryClients).toEqual(registryClients);
        });
    });

    describe('edge cases', () => {
        it('should handle undefined state gracefully', () => {
            const action = FlowActions.resetFlowState();
            const result = flowReducer(undefined, action);

            expect(result).toEqual(initialState);
        });

        it('should not mutate original state', () => {
            const originalState = { ...initialState };
            const action = FlowActions.setDragging({ dragging: true });
            flowReducer(initialState, action);

            expect(initialState).toEqual(originalState);
        });
    });
});
