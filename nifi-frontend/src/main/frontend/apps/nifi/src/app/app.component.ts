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

import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import {
    GuardsCheckEnd,
    GuardsCheckStart,
    NavigationCancel,
    NavigationStart,
    NavigationEnd,
    Router
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PlatformService, Storage, ThemingService } from '@nifi/shared';
import { MatDialog } from '@angular/material/dialog';
import { NiFiState } from './state';
import { Store } from '@ngrx/store';
import { BackNavigation } from './state/navigation';
import { popBackNavigationByRouteBoundary, pushBackNavigation } from './state/navigation/navigation.actions';
import { filter, map, tap } from 'rxjs';
import { concatLatestFrom } from '@ngrx/operators';
import { selectBackNavigation } from './state/navigation/navigation.selectors';
import { documentVisibilityChanged } from './state/document-visibility/document-visibility.actions';
import { DocumentVisibility } from './state/document-visibility';

/**
 * AppComponent for the NiFi application root.
 *
 * This component uses OnPush change detection for improved performance.
 * Change detection is triggered automatically by:
 * - @Input property changes
 * - Async pipe subscriptions
 * - Template events
 */
@Component({
    selector: 'nifi',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnDestroy {
    title = 'nifi';
    guardLoading = true;

    documentVisibilityListener: () => void = () => {
        const visibilityState = this.platformService.getDocument()?.visibilityState ?? 'hidden';
        this.store.dispatch(
            documentVisibilityChanged({
                change: {
                    documentVisibility:
                        visibilityState === 'visible' ? DocumentVisibility.Visible : DocumentVisibility.Hidden,
                    changedTimestamp: Date.now()
                }
            })
        );
    };

    private removeMediaQueryListener: () => void = () => {};
    private removeVisibilityListener: () => void = () => {};

    constructor(
        private router: Router,
        private storage: Storage,
        private themingService: ThemingService,
        private dialog: MatDialog,
        private store: Store<NiFiState>,
        private platformService: PlatformService
    ) {
        this.router.events
            .pipe(
                takeUntilDestroyed(),
                tap((event) => {
                    if (event instanceof NavigationStart) {
                        this.dialog.openDialogs.forEach((dialog) => dialog.close('ROUTED'));
                    }
                    if (event instanceof GuardsCheckStart) {
                        this.guardLoading = true;
                    }
                    if (event instanceof GuardsCheckEnd || event instanceof NavigationCancel) {
                        this.guardLoading = false;
                    }
                }),
                filter((e) => e instanceof NavigationEnd),
                map((e) => e as NavigationEnd),
                concatLatestFrom(() => this.store.select(selectBackNavigation))
            )
            .subscribe(([event, previousBackNavigation]) => {
                const extras = this.router.getCurrentNavigation()?.extras;
                if (extras?.state?.['backNavigation']) {
                    const backNavigation: BackNavigation = extras?.state?.['backNavigation'];
                    this.store.dispatch(
                        pushBackNavigation({
                            backNavigation
                        })
                    );
                } else if (previousBackNavigation) {
                    this.store.dispatch(
                        popBackNavigationByRouteBoundary({
                            url: event.url
                        })
                    );
                }
            });

        this.configureThemeListener();
        this.removeVisibilityListener = this.platformService.addDocumentEventListener(
            'visibilitychange',
            this.documentVisibilityListener
        );
    }

    ngOnDestroy(): void {
        this.removeMediaQueryListener();
        this.removeVisibilityListener();
    }

    private configureThemeListener(): void {
        let theme = this.storage.getItem('theme');
        const mediaQuery = this.platformService.matchMedia('(prefers-color-scheme: dark)');
        const darkModeOn = mediaQuery?.matches ?? false;

        this.themingService.toggleTheme(darkModeOn, theme);

        this.removeMediaQueryListener = this.platformService.addMediaQueryListener(
            '(prefers-color-scheme: dark)',
            (event) => {
                theme = this.storage.getItem('theme');
                this.themingService.toggleTheme(event.matches, theme);
            }
        );
    }
}
