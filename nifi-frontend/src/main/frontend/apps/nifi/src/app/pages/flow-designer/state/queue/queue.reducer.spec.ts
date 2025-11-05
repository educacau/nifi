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

import { queueReducer, initialState } from './queue.reducer';
import * as QueueActions from './queue.actions';
import { QueueState } from './index';

describe('Queue Reducer', () => {
    describe('initial state', () => {
        it('should have the correct initial state', () => {
            expect(initialState).toBeDefined();
            expect(initialState.dropEntity).toBeNull();
            expect(initialState.connectionId).toBeNull();
            expect(initialState.processGroupId).toBeNull();
            expect(initialState.loadedTimestamp).toBe('N/A');
            expect(initialState.status).toBe('pending');
        });
    });

    describe('resetQueueState action', () => {
        it('should reset to initial state', () => {
            const modifiedState: QueueState = {
                dropEntity: {
                    dropRequest: {
                        id: 'drop-1',
                        uri: 'http://test',
                        submissionTime: '2025-01-01T10:00:00Z',
                        lastUpdated: '2025-01-01T10:01:00Z',
                        percentCompleted: 50,
                        finished: false,
                        failureReason: '',
                        currentCount: 50,
                        currentSize: 5000,
                        current: '50 / 5 KB',
                        originalCount: 100,
                        originalSize: 10000,
                        original: '100 / 10 KB',
                        droppedCount: 50,
                        droppedSize: 5000,
                        dropped: '50 / 5 KB',
                        state: 'DROPPING'
                    }
                },
                connectionId: 'conn-123',
                processGroupId: 'group-456',
                loadedTimestamp: '2025-01-01T10:00:00Z',
                status: 'success'
            };

            const action = QueueActions.resetQueueState();
            const result = queueReducer(modifiedState, action);

            expect(result).toEqual(initialState);
        });
    });

    describe('submitEmptyQueueRequest action', () => {
        it('should set connectionId and status to loading', () => {
            const action = QueueActions.submitEmptyQueueRequest({
                request: { connectionId: 'conn-123' }
            });
            const result = queueReducer(initialState, action);

            expect(result.connectionId).toBe('conn-123');
            expect(result.status).toBe('loading');
            expect(result.processGroupId).toBeNull();
        });

        it('should clear previous processGroupId when submitting single connection request', () => {
            const stateWithProcessGroup: QueueState = {
                ...initialState,
                processGroupId: 'old-group'
            };

            const action = QueueActions.submitEmptyQueueRequest({
                request: { connectionId: 'conn-123' }
            });
            const result = queueReducer(stateWithProcessGroup, action);

            expect(result.connectionId).toBe('conn-123');
            expect(result.processGroupId).toBeNull();
        });
    });

    describe('submitEmptyQueuesRequest action', () => {
        it('should set processGroupId and status to loading', () => {
            const action = QueueActions.submitEmptyQueuesRequest({
                request: { processGroupId: 'group-456' }
            });
            const result = queueReducer(initialState, action);

            expect(result.processGroupId).toBe('group-456');
            expect(result.status).toBe('loading');
            expect(result.connectionId).toBeNull();
        });

        it('should clear previous connectionId when submitting process group request', () => {
            const stateWithConnection: QueueState = {
                ...initialState,
                connectionId: 'old-conn'
            };

            const action = QueueActions.submitEmptyQueuesRequest({
                request: { processGroupId: 'group-456' }
            });
            const result = queueReducer(stateWithConnection, action);

            expect(result.processGroupId).toBe('group-456');
            expect(result.connectionId).toBeNull();
        });
    });

    describe('submitEmptyQueueRequestSuccess action', () => {
        it('should update dropEntity, loadedTimestamp, and set status to success', () => {
            const dropEntity = {
                dropRequest: {
                    id: 'drop-1',
                    uri: 'http://localhost/nifi-api/flowfile-queues/conn-123/drop-requests/drop-1',
                    submissionTime: '2025-01-01T10:00:00Z',
                    lastUpdated: '2025-01-01T10:00:30Z',
                    percentCompleted: 0,
                    finished: false,
                    failureReason: '',
                    currentCount: 100,
                    currentSize: 10000,
                    current: '100 / 10 KB',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 0,
                    droppedSize: 0,
                    dropped: '0 / 0 bytes',
                    state: 'DROPPING'
                }
            };

            const action = QueueActions.submitEmptyQueueRequestSuccess({
                response: { dropEntity }
            });
            const result = queueReducer(initialState, action);

            expect(result.dropEntity).toEqual(dropEntity);
            expect(result.loadedTimestamp).toBe('2025-01-01T10:00:30Z');
            expect(result.status).toBe('success');
        });

        it('should handle partially completed drop request', () => {
            const dropEntity = {
                dropRequest: {
                    id: 'drop-2',
                    uri: 'http://localhost/nifi-api/flowfile-queues/conn-456/drop-requests/drop-2',
                    submissionTime: '2025-01-01T11:00:00Z',
                    lastUpdated: '2025-01-01T11:01:00Z',
                    percentCompleted: 75,
                    finished: false,
                    failureReason: '',
                    currentCount: 25,
                    currentSize: 2500,
                    current: '25 / 2.5 KB',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 75,
                    droppedSize: 7500,
                    dropped: '75 / 7.5 KB',
                    state: 'DROPPING'
                }
            };

            const action = QueueActions.submitEmptyQueueRequestSuccess({
                response: { dropEntity }
            });
            const result = queueReducer(initialState, action);

            expect(result.dropEntity?.dropRequest.percentCompleted).toBe(75);
            expect(result.dropEntity?.dropRequest.droppedCount).toBe(75);
            expect(result.dropEntity?.dropRequest.currentCount).toBe(25);
        });

        it('should handle completed drop request', () => {
            const dropEntity = {
                dropRequest: {
                    id: 'drop-3',
                    uri: 'http://localhost/nifi-api/flowfile-queues/conn-789/drop-requests/drop-3',
                    submissionTime: '2025-01-01T12:00:00Z',
                    lastUpdated: '2025-01-01T12:02:00Z',
                    percentCompleted: 100,
                    finished: true,
                    failureReason: '',
                    currentCount: 0,
                    currentSize: 0,
                    current: '0 / 0 bytes',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 100,
                    droppedSize: 10000,
                    dropped: '100 / 10 KB',
                    state: 'COMPLETE'
                }
            };

            const action = QueueActions.submitEmptyQueueRequestSuccess({
                response: { dropEntity }
            });
            const result = queueReducer(initialState, action);

            expect(result.dropEntity?.dropRequest.finished).toBe(true);
            expect(result.dropEntity?.dropRequest.percentCompleted).toBe(100);
            expect(result.dropEntity?.dropRequest.state).toBe('COMPLETE');
            expect(result.dropEntity?.dropRequest.currentCount).toBe(0);
        });

        it('should handle failed drop request', () => {
            const dropEntity = {
                dropRequest: {
                    id: 'drop-4',
                    uri: 'http://localhost/nifi-api/flowfile-queues/conn-999/drop-requests/drop-4',
                    submissionTime: '2025-01-01T13:00:00Z',
                    lastUpdated: '2025-01-01T13:00:15Z',
                    percentCompleted: 10,
                    finished: true,
                    failureReason: 'Connection lost',
                    currentCount: 90,
                    currentSize: 9000,
                    current: '90 / 9 KB',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 10,
                    droppedSize: 1000,
                    dropped: '10 / 1 KB',
                    state: 'FAILED'
                }
            };

            const action = QueueActions.submitEmptyQueueRequestSuccess({
                response: { dropEntity }
            });
            const result = queueReducer(initialState, action);

            expect(result.dropEntity?.dropRequest.finished).toBe(true);
            expect(result.dropEntity?.dropRequest.failureReason).toBe('Connection lost');
            expect(result.dropEntity?.dropRequest.state).toBe('FAILED');
        });
    });

    describe('pollEmptyQueueRequestSuccess action', () => {
        it('should update dropEntity with polling results', () => {
            const initialDropEntity = {
                dropRequest: {
                    id: 'drop-1',
                    uri: 'http://test',
                    submissionTime: '2025-01-01T10:00:00Z',
                    lastUpdated: '2025-01-01T10:00:30Z',
                    percentCompleted: 25,
                    finished: false,
                    failureReason: '',
                    currentCount: 75,
                    currentSize: 7500,
                    current: '75 / 7.5 KB',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 25,
                    droppedSize: 2500,
                    dropped: '25 / 2.5 KB',
                    state: 'DROPPING'
                }
            };

            const stateWithDrop: QueueState = {
                ...initialState,
                dropEntity: initialDropEntity,
                status: 'success'
            };

            const updatedDropEntity = {
                dropRequest: {
                    ...initialDropEntity.dropRequest,
                    lastUpdated: '2025-01-01T10:01:00Z',
                    percentCompleted: 50,
                    currentCount: 50,
                    currentSize: 5000,
                    current: '50 / 5 KB',
                    droppedCount: 50,
                    droppedSize: 5000,
                    dropped: '50 / 5 KB'
                }
            };

            const action = QueueActions.pollEmptyQueueRequestSuccess({
                response: { dropEntity: updatedDropEntity }
            });
            const result = queueReducer(stateWithDrop, action);

            expect(result.dropEntity?.dropRequest.percentCompleted).toBe(50);
            expect(result.dropEntity?.dropRequest.droppedCount).toBe(50);
            expect(result.dropEntity?.dropRequest.lastUpdated).toBe('2025-01-01T10:01:00Z');
            expect(result.loadedTimestamp).toBe('2025-01-01T10:01:00Z');
            expect(result.status).toBe('success');
        });

        it('should handle polling completion', () => {
            const stateWithDrop: QueueState = {
                ...initialState,
                dropEntity: {
                    dropRequest: {
                        id: 'drop-1',
                        uri: 'http://test',
                        submissionTime: '2025-01-01T10:00:00Z',
                        lastUpdated: '2025-01-01T10:01:00Z',
                        percentCompleted: 90,
                        finished: false,
                        failureReason: '',
                        currentCount: 10,
                        currentSize: 1000,
                        current: '10 / 1 KB',
                        originalCount: 100,
                        originalSize: 10000,
                        original: '100 / 10 KB',
                        droppedCount: 90,
                        droppedSize: 9000,
                        dropped: '90 / 9 KB',
                        state: 'DROPPING'
                    }
                },
                status: 'success'
            };

            const completedDropEntity = {
                dropRequest: {
                    id: 'drop-1',
                    uri: 'http://test',
                    submissionTime: '2025-01-01T10:00:00Z',
                    lastUpdated: '2025-01-01T10:02:00Z',
                    percentCompleted: 100,
                    finished: true,
                    failureReason: '',
                    currentCount: 0,
                    currentSize: 0,
                    current: '0 / 0 bytes',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 100,
                    droppedSize: 10000,
                    dropped: '100 / 10 KB',
                    state: 'COMPLETE'
                }
            };

            const action = QueueActions.pollEmptyQueueRequestSuccess({
                response: { dropEntity: completedDropEntity }
            });
            const result = queueReducer(stateWithDrop, action);

            expect(result.dropEntity?.dropRequest.finished).toBe(true);
            expect(result.dropEntity?.dropRequest.percentCompleted).toBe(100);
            expect(result.dropEntity?.dropRequest.state).toBe('COMPLETE');
        });
    });

    describe('edge cases', () => {
        it('should handle undefined state gracefully', () => {
            const action = QueueActions.resetQueueState();
            const result = queueReducer(undefined, action);

            expect(result).toEqual(initialState);
        });

        it('should not mutate original state', () => {
            const originalState = { ...initialState };
            const action = QueueActions.submitEmptyQueueRequest({
                request: { connectionId: 'conn-123' }
            });
            queueReducer(initialState, action);

            expect(initialState).toEqual(originalState);
        });

        it('should handle large queue sizes', () => {
            const dropEntity = {
                dropRequest: {
                    id: 'drop-large',
                    uri: 'http://test',
                    submissionTime: '2025-01-01T10:00:00Z',
                    lastUpdated: '2025-01-01T10:00:30Z',
                    percentCompleted: 5,
                    finished: false,
                    failureReason: '',
                    currentCount: 950000,
                    currentSize: 9500000000,
                    current: '950,000 / 9.5 GB',
                    originalCount: 1000000,
                    originalSize: 10000000000,
                    original: '1,000,000 / 10 GB',
                    droppedCount: 50000,
                    droppedSize: 500000000,
                    dropped: '50,000 / 500 MB',
                    state: 'DROPPING'
                }
            };

            const action = QueueActions.submitEmptyQueueRequestSuccess({
                response: { dropEntity }
            });
            const result = queueReducer(initialState, action);

            expect(result.dropEntity?.dropRequest.originalCount).toBe(1000000);
            expect(result.dropEntity?.dropRequest.currentCount).toBe(950000);
        });

        it('should handle sequential requests correctly', () => {
            let state = initialState;

            state = queueReducer(
                state,
                QueueActions.submitEmptyQueueRequest({ request: { connectionId: 'conn-1' } })
            );
            expect(state.connectionId).toBe('conn-1');
            expect(state.status).toBe('loading');

            const dropEntity = {
                dropRequest: {
                    id: 'drop-1',
                    uri: 'http://test',
                    submissionTime: '2025-01-01T10:00:00Z',
                    lastUpdated: '2025-01-01T10:00:30Z',
                    percentCompleted: 0,
                    finished: false,
                    failureReason: '',
                    currentCount: 100,
                    currentSize: 10000,
                    current: '100 / 10 KB',
                    originalCount: 100,
                    originalSize: 10000,
                    original: '100 / 10 KB',
                    droppedCount: 0,
                    droppedSize: 0,
                    dropped: '0 / 0 bytes',
                    state: 'DROPPING'
                }
            };

            state = queueReducer(
                state,
                QueueActions.submitEmptyQueueRequestSuccess({ response: { dropEntity } })
            );
            expect(state.status).toBe('success');
            expect(state.dropEntity).toBeDefined();

            state = queueReducer(state, QueueActions.resetQueueState());
            expect(state).toEqual(initialState);
        });
    });
});
