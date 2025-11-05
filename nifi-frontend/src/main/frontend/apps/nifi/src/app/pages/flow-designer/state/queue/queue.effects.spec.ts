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

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { QueueEffects } from './queue.effects';
import * as QueueActions from './queue.actions';
import { QueueService } from '../../service/queue.service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { DropRequestEntity } from './index';
import { EventEmitter } from '@angular/core';

describe('QueueEffects', () => {
    let actions$: ReplaySubject<Action>;
    let effects: QueueEffects;
    let queueService: jasmine.SpyObj<QueueService>;
    let dialog: jasmine.SpyObj<MatDialog>;
    let store: MockStore;

    const mockDropRequest: DropRequestEntity = {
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

    beforeEach(() => {
        const queueServiceSpy = jasmine.createSpyObj('QueueService', [
            'submitEmptyQueueRequest',
            'submitEmptyQueuesRequest',
            'pollEmptyQueueRequest',
            'deleteEmptyQueueRequest'
        ]);

        const dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

        TestBed.configureTestingModule({
            providers: [
                QueueEffects,
                provideMockActions(() => actions$),
                provideMockStore(),
                { provide: QueueService, useValue: queueServiceSpy },
                { provide: MatDialog, useValue: dialogSpy }
            ]
        });

        effects = TestBed.inject(QueueEffects);
        actions$ = new ReplaySubject<Action>(1);
        queueService = TestBed.inject(QueueService) as jasmine.SpyObj<QueueService>;
        dialog = TestBed.inject(MatDialog) as jasmine.SpyObj<MatDialog>;
        store = TestBed.inject(MockStore);
    });

    describe('submitEmptyQueueRequest$', () => {
        it('should submit empty queue request successfully', (done) => {
            const request = { connectionId: 'conn-123' };
            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(mockDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action) => {
                expect(action.type).toBe(QueueActions.submitEmptyQueueRequestSuccess.type);
                expect(queueService.submitEmptyQueueRequest).toHaveBeenCalledWith(request);
                expect(dialog.open).toHaveBeenCalled();
                done();
            });
        });

        it('should handle empty queue request error', (done) => {
            const request = { connectionId: 'conn-123' };
            const errorResponse = new HttpErrorResponse({
                status: 500,
                statusText: 'Internal Server Error'
            });

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.reject(errorResponse));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe({
                next: (action) => {
                    expect(action.type).toContain('Error');
                    done();
                },
                error: () => {
                    done();
                }
            });
        });
    });

    describe('submitEmptyQueuesRequest$', () => {
        it('should submit empty queues request for process group', (done) => {
            const request = { processGroupId: 'group-456' };
            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueuesRequest.and.returnValue(Promise.resolve(mockDropRequest));

            actions$.next(QueueActions.submitEmptyQueuesRequest({ request }));

            effects.submitEmptyQueuesRequest$.subscribe((action) => {
                expect(action.type).toBe(QueueActions.submitEmptyQueueRequestSuccess.type);
                expect(queueService.submitEmptyQueuesRequest).toHaveBeenCalledWith(request);
                done();
            });
        });
    });

    describe('action dispatching', () => {
        it('should dispatch promptEmptyQueueRequest action', () => {
            const request = { connectionId: 'conn-123' };
            const action = QueueActions.promptEmptyQueueRequest({ request });

            expect(action.type).toBe('[Queue] Prompt Empty Queue Request');
            expect(action.request).toEqual(request);
        });

        it('should dispatch submitEmptyQueueRequest action', () => {
            const request = { connectionId: 'conn-123' };
            const action = QueueActions.submitEmptyQueueRequest({ request });

            expect(action.type).toBe('[Queue] Submit Empty Queue Request');
            expect(action.request).toEqual(request);
        });

        it('should dispatch submitEmptyQueuesRequest action', () => {
            const request = { processGroupId: 'group-456' };
            const action = QueueActions.submitEmptyQueuesRequest({ request });

            expect(action.type).toBe('[Queue] Submit Empty Queues Request');
            expect(action.request).toEqual(request);
        });

        it('should dispatch submitEmptyQueueRequestSuccess action', () => {
            const response = { dropEntity: mockDropRequest };
            const action = QueueActions.submitEmptyQueueRequestSuccess({ response });

            expect(action.type).toBe('[Queue] Submit Empty Queue Request Success');
            expect(action.response).toEqual(response);
        });

        it('should dispatch pollEmptyQueueRequestSuccess action', () => {
            const response = { dropEntity: mockDropRequest };
            const action = QueueActions.pollEmptyQueueRequestSuccess({ response });

            expect(action.type).toBe('[Queue] Poll Empty Queue Request Success');
            expect(action.response).toEqual(response);
        });

        it('should dispatch resetQueueState action', () => {
            const action = QueueActions.resetQueueState();

            expect(action.type).toBe('[Queue] Reset Queue State');
        });

        it('should dispatch stopPollingEmptyQueueRequest action', () => {
            const action = QueueActions.stopPollingEmptyQueueRequest();

            expect(action.type).toBe('[Queue] Stop Polling Empty Queue Request');
        });
    });

    describe('drop request states', () => {
        it('should handle drop request in progress', (done) => {
            const request = { connectionId: 'conn-123' };
            const inProgressDropRequest: DropRequestEntity = {
                dropRequest: {
                    ...mockDropRequest.dropRequest,
                    percentCompleted: 50,
                    currentCount: 50,
                    droppedCount: 50,
                    state: 'DROPPING'
                }
            };

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(inProgressDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action: any) => {
                expect(action.response.dropEntity.dropRequest.percentCompleted).toBe(50);
                expect(action.response.dropEntity.dropRequest.state).toBe('DROPPING');
                done();
            });
        });

        it('should handle completed drop request', (done) => {
            const request = { connectionId: 'conn-123' };
            const completedDropRequest: DropRequestEntity = {
                dropRequest: {
                    ...mockDropRequest.dropRequest,
                    percentCompleted: 100,
                    finished: true,
                    currentCount: 0,
                    droppedCount: 100,
                    state: 'COMPLETE'
                }
            };

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(completedDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action: any) => {
                expect(action.response.dropEntity.dropRequest.finished).toBe(true);
                expect(action.response.dropEntity.dropRequest.percentCompleted).toBe(100);
                expect(action.response.dropEntity.dropRequest.state).toBe('COMPLETE');
                done();
            });
        });

        it('should handle failed drop request', (done) => {
            const request = { connectionId: 'conn-123' };
            const failedDropRequest: DropRequestEntity = {
                dropRequest: {
                    ...mockDropRequest.dropRequest,
                    finished: true,
                    failureReason: 'Connection lost',
                    state: 'FAILED'
                }
            };

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(failedDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action: any) => {
                expect(action.response.dropEntity.dropRequest.finished).toBe(true);
                expect(action.response.dropEntity.dropRequest.failureReason).toBe('Connection lost');
                expect(action.response.dropEntity.dropRequest.state).toBe('FAILED');
                done();
            });
        });
    });

    describe('error scenarios', () => {
        it('should handle 404 error for non-existent connection', (done) => {
            const request = { connectionId: 'nonexistent-conn' };
            const notFoundError = new HttpErrorResponse({
                status: 404,
                statusText: 'Not Found'
            });

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.reject(notFoundError));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe({
                next: (action) => {
                    expect(action.type).toContain('Error');
                    done();
                },
                error: () => {
                    done();
                }
            });
        });

        it('should handle network timeout', (done) => {
            const request = { connectionId: 'conn-123' };
            const timeoutError = new HttpErrorResponse({
                status: 0,
                statusText: 'Unknown Error',
                error: 'Timeout'
            });

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.reject(timeoutError));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe({
                next: (action) => {
                    expect(action.type).toContain('Error');
                    done();
                },
                error: () => {
                    done();
                }
            });
        });
    });

    describe('integration scenarios', () => {
        it('should handle large queue operations', (done) => {
            const request = { connectionId: 'conn-large' };
            const largeDropRequest: DropRequestEntity = {
                dropRequest: {
                    ...mockDropRequest.dropRequest,
                    originalCount: 1000000,
                    originalSize: 10000000000,
                    current: '1,000,000 / 10 GB'
                }
            };

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(largeDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action: any) => {
                expect(action.response.dropEntity.dropRequest.originalCount).toBe(1000000);
                done();
            });
        });

        it('should handle empty queue (zero flowfiles)', (done) => {
            const request = { connectionId: 'conn-empty' };
            const emptyDropRequest: DropRequestEntity = {
                dropRequest: {
                    ...mockDropRequest.dropRequest,
                    originalCount: 0,
                    originalSize: 0,
                    currentCount: 0,
                    currentSize: 0,
                    finished: true,
                    percentCompleted: 100,
                    state: 'COMPLETE'
                }
            };

            const dialogRef = {
                componentInstance: {
                    exit: new EventEmitter()
                },
                close: jasmine.createSpy('close')
            } as any;

            dialog.open.and.returnValue(dialogRef);
            queueService.submitEmptyQueueRequest.and.returnValue(Promise.resolve(emptyDropRequest));

            actions$.next(QueueActions.submitEmptyQueueRequest({ request }));

            effects.submitEmptyQueueRequest$.subscribe((action: any) => {
                expect(action.response.dropEntity.dropRequest.originalCount).toBe(0);
                expect(action.response.dropEntity.dropRequest.finished).toBe(true);
                done();
            });
        });
    });
});
