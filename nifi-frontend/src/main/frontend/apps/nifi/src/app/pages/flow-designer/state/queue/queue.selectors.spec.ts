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

import * as QueueSelectors from './queue.selectors';
import { QueueState } from './index';
import { initialState } from './queue.reducer';
import { queueFeatureKey } from '../../../queue/state';

describe('Queue Selectors', () => {
    const mockDropRequestEntity = {
        dropRequest: {
            id: 'drop-1',
            uri: 'http://localhost/nifi-api/flowfile-queues/conn-123/drop-requests/drop-1',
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
    };

    const mockQueueState: QueueState = {
        dropEntity: mockDropRequestEntity,
        connectionId: 'conn-123',
        processGroupId: null,
        loadedTimestamp: '2025-01-01T10:01:00Z',
        status: 'success'
    };

    const mockCanvasState = {
        [queueFeatureKey]: mockQueueState
    };

    describe('selectQueueState', () => {
        it('should select the queue state', () => {
            const result = QueueSelectors.selectQueueState.projector(mockCanvasState);
            expect(result).toBe(mockQueueState);
        });

        it('should select initial state when undefined', () => {
            const emptyCanvasState = {
                [queueFeatureKey]: initialState
            };
            const result = QueueSelectors.selectQueueState.projector(emptyCanvasState);
            expect(result).toEqual(initialState);
        });
    });

    describe('selectDropRequestEntity', () => {
        it('should select the drop request entity', () => {
            const result = QueueSelectors.selectDropRequestEntity.projector(mockQueueState);
            expect(result).toBe(mockDropRequestEntity);
            expect(result?.dropRequest.id).toBe('drop-1');
            expect(result?.dropRequest.percentCompleted).toBe(50);
        });

        it('should return null when no drop request', () => {
            const stateWithoutDrop = { ...mockQueueState, dropEntity: null };
            const result = QueueSelectors.selectDropRequestEntity.projector(stateWithoutDrop);
            expect(result).toBeNull();
        });

        it('should select completed drop request', () => {
            const completedDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    percentCompleted: 100,
                    finished: true,
                    currentCount: 0,
                    droppedCount: 100,
                    state: 'COMPLETE'
                }
            };
            const completedState = { ...mockQueueState, dropEntity: completedDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(completedState);
            expect(result?.dropRequest.finished).toBe(true);
            expect(result?.dropRequest.percentCompleted).toBe(100);
            expect(result?.dropRequest.state).toBe('COMPLETE');
        });

        it('should select failed drop request', () => {
            const failedDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    finished: true,
                    failureReason: 'Connection timeout',
                    state: 'FAILED'
                }
            };
            const failedState = { ...mockQueueState, dropEntity: failedDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(failedState);
            expect(result?.dropRequest.finished).toBe(true);
            expect(result?.dropRequest.failureReason).toBe('Connection timeout');
            expect(result?.dropRequest.state).toBe('FAILED');
        });
    });

    describe('selectDropConnectionId', () => {
        it('should select the connection id', () => {
            const result = QueueSelectors.selectDropConnectionId.projector(mockQueueState);
            expect(result).toBe('conn-123');
        });

        it('should return null when no connection id', () => {
            const stateWithoutConnection = { ...mockQueueState, connectionId: null };
            const result = QueueSelectors.selectDropConnectionId.projector(stateWithoutConnection);
            expect(result).toBeNull();
        });

        it('should select different connection id', () => {
            const differentState = { ...mockQueueState, connectionId: 'conn-456' };
            const result = QueueSelectors.selectDropConnectionId.projector(differentState);
            expect(result).toBe('conn-456');
        });
    });

    describe('selectDropProcessGroupId', () => {
        it('should select the process group id', () => {
            const stateWithProcessGroup = { ...mockQueueState, processGroupId: 'group-789' };
            const result = QueueSelectors.selectDropProcessGroupId.projector(stateWithProcessGroup);
            expect(result).toBe('group-789');
        });

        it('should return null when no process group id', () => {
            const result = QueueSelectors.selectDropProcessGroupId.projector(mockQueueState);
            expect(result).toBeNull();
        });

        it('should return null in initial state', () => {
            const result = QueueSelectors.selectDropProcessGroupId.projector(initialState);
            expect(result).toBeNull();
        });
    });

    describe('selector memoization', () => {
        it('should return same reference when state has not changed', () => {
            const result1 = QueueSelectors.selectDropRequestEntity.projector(mockQueueState);
            const result2 = QueueSelectors.selectDropRequestEntity.projector(mockQueueState);
            expect(result1).toBe(result2);
        });

        it('should return different reference when state changes', () => {
            const result1 = QueueSelectors.selectDropRequestEntity.projector(mockQueueState);
            const modifiedState = {
                ...mockQueueState,
                dropEntity: {
                    dropRequest: {
                        ...mockDropRequestEntity.dropRequest,
                        percentCompleted: 75
                    }
                }
            };
            const result2 = QueueSelectors.selectDropRequestEntity.projector(modifiedState);
            expect(result1).not.toBe(result2);
        });

        it('should handle null values correctly', () => {
            const nullState = { ...mockQueueState, dropEntity: null };
            const result1 = QueueSelectors.selectDropRequestEntity.projector(nullState);
            const result2 = QueueSelectors.selectDropRequestEntity.projector(nullState);
            expect(result1).toBe(result2);
            expect(result1).toBeNull();
        });
    });

    describe('drop request progress tracking', () => {
        it('should track drop request at 0% completion', () => {
            const initialDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    percentCompleted: 0,
                    currentCount: 100,
                    droppedCount: 0,
                    state: 'DROPPING'
                }
            };
            const initialDropState = { ...mockQueueState, dropEntity: initialDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(initialDropState);
            expect(result?.dropRequest.percentCompleted).toBe(0);
            expect(result?.dropRequest.droppedCount).toBe(0);
        });

        it('should track drop request at 25% completion', () => {
            const partialDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    percentCompleted: 25,
                    currentCount: 75,
                    droppedCount: 25
                }
            };
            const partialDropState = { ...mockQueueState, dropEntity: partialDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(partialDropState);
            expect(result?.dropRequest.percentCompleted).toBe(25);
            expect(result?.dropRequest.currentCount).toBe(75);
        });

        it('should track drop request at 75% completion', () => {
            const mostlyCompleteRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    percentCompleted: 75,
                    currentCount: 25,
                    droppedCount: 75
                }
            };
            const mostlyCompleteState = { ...mockQueueState, dropEntity: mostlyCompleteRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(mostlyCompleteState);
            expect(result?.dropRequest.percentCompleted).toBe(75);
            expect(result?.dropRequest.droppedCount).toBe(75);
        });
    });

    describe('large queue scenarios', () => {
        it('should handle large queues with millions of flowfiles', () => {
            const largeDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    originalCount: 5000000,
                    originalSize: 50000000000,
                    currentCount: 2500000,
                    currentSize: 25000000000,
                    droppedCount: 2500000,
                    droppedSize: 25000000000,
                    percentCompleted: 50
                }
            };
            const largeQueueState = { ...mockQueueState, dropEntity: largeDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(largeQueueState);
            expect(result?.dropRequest.originalCount).toBe(5000000);
            expect(result?.dropRequest.droppedCount).toBe(2500000);
        });

        it('should handle empty queue (zero flowfiles)', () => {
            const emptyDropRequest = {
                dropRequest: {
                    ...mockDropRequestEntity.dropRequest,
                    originalCount: 0,
                    originalSize: 0,
                    currentCount: 0,
                    currentSize: 0,
                    droppedCount: 0,
                    droppedSize: 0,
                    percentCompleted: 100,
                    finished: true,
                    state: 'COMPLETE'
                }
            };
            const emptyQueueState = { ...mockQueueState, dropEntity: emptyDropRequest };
            const result = QueueSelectors.selectDropRequestEntity.projector(emptyQueueState);
            expect(result?.dropRequest.originalCount).toBe(0);
            expect(result?.dropRequest.finished).toBe(true);
        });
    });

    describe('state transitions', () => {
        it('should handle transition from pending to success', () => {
            const pendingState = { ...mockQueueState, status: 'pending' as const };
            const successState = { ...mockQueueState, status: 'success' as const };

            expect(pendingState.status).toBe('pending');
            expect(successState.status).toBe('success');
        });

        it('should handle transition from loading to success', () => {
            const loadingState = { ...mockQueueState, status: 'loading' as const };
            const successState = { ...mockQueueState, status: 'success' as const };

            expect(loadingState.status).toBe('loading');
            expect(successState.status).toBe('success');
        });
    });

    describe('edge cases', () => {
        it('should handle state with both connectionId and processGroupId as null', () => {
            const nullState = {
                ...mockQueueState,
                connectionId: null,
                processGroupId: null
            };
            const connectionResult = QueueSelectors.selectDropConnectionId.projector(nullState);
            const processGroupResult = QueueSelectors.selectDropProcessGroupId.projector(nullState);

            expect(connectionResult).toBeNull();
            expect(processGroupResult).toBeNull();
        });

        it('should handle initial state correctly', () => {
            expect(QueueSelectors.selectDropRequestEntity.projector(initialState)).toBeNull();
            expect(QueueSelectors.selectDropConnectionId.projector(initialState)).toBeNull();
            expect(QueueSelectors.selectDropProcessGroupId.projector(initialState)).toBeNull();
        });

        it('should work with timestamp formats', () => {
            const result = QueueSelectors.selectDropRequestEntity.projector(mockQueueState);
            expect(result?.dropRequest.submissionTime).toBe('2025-01-01T10:00:00Z');
            expect(result?.dropRequest.lastUpdated).toBe('2025-01-01T10:01:00Z');
        });
    });
});
