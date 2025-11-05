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
import { ControllerServicesEffects } from './controller-services.effects';
import * as ControllerServicesActions from './controller-services.actions';
import { ControllerServiceService } from '../../service/controller-service.service';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { selectStatus } from './controller-services.selectors';
import { HttpErrorResponse } from '@angular/common/http';

describe('ControllerServicesEffects', () => {
    let actions$: ReplaySubject<Action>;
    let effects: ControllerServicesEffects;
    let controllerServiceService: jasmine.SpyObj<ControllerServiceService>;
    let store: MockStore;

    const mockControllerServices = [
        {
            id: 'cs-1',
            permissions: { canRead: true, canWrite: true },
            component: {
                id: 'cs-1',
                name: 'DBCPConnectionPool',
                type: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                state: 'ENABLED'
            }
        }
    ];

    const mockFlowResponse = {
        processGroupFlow: {
            id: 'root',
            breadcrumb: {
                id: 'root',
                permissions: { canRead: true, canWrite: true },
                versionedFlowState: '',
                breadcrumb: { id: 'root', name: 'NiFi Flow' }
            },
            parameterContext: null
        }
    };

    beforeEach(() => {
        const controllerServiceServiceSpy = jasmine.createSpyObj('ControllerServiceService', [
            'getControllerServices',
            'getFlow',
            'createControllerService',
            'deleteControllerService'
        ]);

        TestBed.configureTestingModule({
            providers: [
                ControllerServicesEffects,
                provideMockActions(() => actions$),
                provideMockStore({
                    selectors: [
                        {
                            selector: selectStatus,
                            value: 'pending'
                        }
                    ]
                }),
                { provide: ControllerServiceService, useValue: controllerServiceServiceSpy },
                {
                    provide: MatDialog,
                    useValue: {
                        open: jasmine.createSpy('open')
                    }
                },
                {
                    provide: Router,
                    useValue: {
                        navigate: jasmine.createSpy('navigate')
                    }
                }
            ]
        });

        effects = TestBed.inject(ControllerServicesEffects);
        actions$ = new ReplaySubject<Action>(1);
        controllerServiceService = TestBed.inject(
            ControllerServiceService
        ) as jasmine.SpyObj<ControllerServiceService>;
        store = TestBed.inject(MockStore);
    });

    describe('loadControllerServices$', () => {
        it('should load controller services successfully', (done) => {
            const request = { processGroupId: 'root' };
            const response = {
                processGroupId: 'root',
                controllerServices: mockControllerServices,
                breadcrumb: mockFlowResponse.processGroupFlow.breadcrumb,
                parameterContext: null,
                loadedTimestamp: '2025-01-01T00:00:00Z'
            };

            controllerServiceService.getControllerServices.and.returnValue(of(mockControllerServices as any));
            controllerServiceService.getFlow.and.returnValue(of(mockFlowResponse as any));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe((action) => {
                expect(action.type).toBe(ControllerServicesActions.loadControllerServicesSuccess.type);
                expect(controllerServiceService.getControllerServices).toHaveBeenCalledWith('root');
                expect(controllerServiceService.getFlow).toHaveBeenCalledWith('root');
                done();
            });
        });

        it('should handle load controller services error', (done) => {
            const request = { processGroupId: 'root' };
            const errorResponse = new HttpErrorResponse({
                status: 500,
                statusText: 'Internal Server Error'
            });

            controllerServiceService.getControllerServices.and.returnValue(throwError(() => errorResponse));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe((action) => {
                expect(action.type).toContain('Error');
                done();
            });
        });
    });

    describe('action dispatching', () => {
        it('should dispatch loadControllerServices action', () => {
            const request = { processGroupId: 'test-group' };
            const action = ControllerServicesActions.loadControllerServices({ request });

            expect(action.type).toBe('[Controller Services] Load Controller Services');
            expect(action.request).toEqual(request);
        });

        it('should dispatch createControllerService action', () => {
            const request = {
                revision: { version: 0 },
                controllerServiceType: 'org.apache.nifi.dbcp.DBCPConnectionPool',
                controllerServiceBundle: {
                    group: 'org.apache.nifi',
                    artifact: 'nifi-dbcp-service-nar',
                    version: '2.0.0'
                }
            } as any;

            const action = ControllerServicesActions.createControllerService({ request });

            expect(action.type).toBe('[Controller Services] Create Controller Service');
            expect(action.request).toEqual(request);
        });

        it('should dispatch deleteControllerService action', () => {
            const request = {
                controllerService: {
                    id: 'cs-1',
                    permissions: { canRead: true, canWrite: true },
                    component: { id: 'cs-1', name: 'Test Service' }
                } as any
            };

            const action = ControllerServicesActions.deleteControllerService({ request });

            expect(action.type).toBe('[Controller Services] Delete Controller Service');
            expect(action.request).toEqual(request);
        });

        it('should dispatch resetControllerServicesState action', () => {
            const action = ControllerServicesActions.resetControllerServicesState();

            expect(action.type).toBe('[Controller Services] Reset Controller Services State');
        });
    });

    describe('error handling', () => {
        it('should handle network errors', (done) => {
            const request = { processGroupId: 'root' };
            const networkError = new HttpErrorResponse({
                error: 'Network error',
                status: 0,
                statusText: 'Unknown Error'
            });

            controllerServiceService.getControllerServices.and.returnValue(throwError(() => networkError));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe({
                next: (action) => {
                    expect(action.type).toContain('Error');
                    done();
                },
                error: (error) => {
                    fail('Should not throw error: ' + error);
                }
            });
        });

        it('should handle 404 errors', (done) => {
            const request = { processGroupId: 'nonexistent' };
            const notFoundError = new HttpErrorResponse({
                status: 404,
                statusText: 'Not Found'
            });

            controllerServiceService.getControllerServices.and.returnValue(throwError(() => notFoundError));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe({
                next: (action) => {
                    expect(action.type).toContain('Error');
                    done();
                },
                error: (error) => {
                    fail('Should not throw error: ' + error);
                }
            });
        });
    });

    describe('state management', () => {
        it('should check status before loading', (done) => {
            const request = { processGroupId: 'root' };

            store.overrideSelector(selectStatus, 'loading');

            controllerServiceService.getControllerServices.and.returnValue(of(mockControllerServices as any));
            controllerServiceService.getFlow.and.returnValue(of(mockFlowResponse as any));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe((action) => {
                expect(action.type).toBe(ControllerServicesActions.loadControllerServicesSuccess.type);
                done();
            });
        });
    });

    describe('integration scenarios', () => {
        it('should handle multiple concurrent load requests', (done) => {
            const request1 = { processGroupId: 'group-1' };
            const request2 = { processGroupId: 'group-2' };

            controllerServiceService.getControllerServices.and.returnValue(of(mockControllerServices as any));
            controllerServiceService.getFlow.and.returnValue(of(mockFlowResponse as any));

            actions$.next(ControllerServicesActions.loadControllerServices({ request: request1 }));
            actions$.next(ControllerServicesActions.loadControllerServices({ request: request2 }));

            let callCount = 0;
            effects.loadControllerServices$.subscribe(() => {
                callCount++;
                if (callCount === 2) {
                    expect(controllerServiceService.getControllerServices).toHaveBeenCalledTimes(2);
                    done();
                }
            });
        });

        it('should handle empty controller services list', (done) => {
            const request = { processGroupId: 'empty-group' };
            const emptyResponse = {
                processGroupId: 'empty-group',
                controllerServices: [],
                breadcrumb: mockFlowResponse.processGroupFlow.breadcrumb,
                parameterContext: null,
                loadedTimestamp: '2025-01-01T00:00:00Z'
            };

            controllerServiceService.getControllerServices.and.returnValue(of([]));
            controllerServiceService.getFlow.and.returnValue(of(mockFlowResponse as any));

            actions$.next(ControllerServicesActions.loadControllerServices({ request }));

            effects.loadControllerServices$.subscribe((action) => {
                expect(action.type).toBe(ControllerServicesActions.loadControllerServicesSuccess.type);
                done();
            });
        });
    });
});
