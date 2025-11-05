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

import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

type Nullable<T> = T | null;

@Injectable({
    providedIn: 'root'
})
export class PlatformService {
    constructor(
        @Inject(PLATFORM_ID) private readonly platformId: object,
        private readonly ngZone: NgZone
    ) {}

    static readDisableAnimationsPreference(): 'true' | 'false' {
        const entry = PlatformService.safeReadLocalStorage('disable-animations');
        let value = '';

        if (entry) {
            try {
                const parsed = JSON.parse(entry);
                if (typeof parsed?.item === 'string') {
                    value = parsed.item;
                } else if (typeof parsed === 'string') {
                    value = parsed;
                }
            } catch {
                value = entry;
            }
        }

        if (value !== 'true' && value !== 'false') {
            const mediaQuery = PlatformService.safeMatchMedia('(prefers-reduced-motion: reduce)');
            value = mediaQuery?.matches ? 'true' : 'false';
        }

        return value === 'true' ? 'true' : 'false';
    }

    isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    getWindow(): Nullable<Window> {
        return this.isBrowser() ? window : null;
    }

    getDocument(): Nullable<Document> {
        return this.isBrowser() ? document : null;
    }

    matchMedia(query: string): Nullable<MediaQueryList> {
        const win = this.getWindow();
        if (!win?.matchMedia) {
            return null;
        }

        try {
            return win.matchMedia(query);
        } catch {
            return null;
        }
    }

    isSecureContext(): boolean {
        return !!this.getWindow()?.isSecureContext;
    }

    getLocalStorage(): Nullable<globalThis.Storage> {
        const win = this.getWindow();
        if (!win?.localStorage) {
            return null;
        }

        try {
            return win.localStorage;
        } catch {
            return null;
        }
    }

    getLocalStorageItem(key: string): string | null {
        const storage = this.getLocalStorage();
        if (!storage) {
            return null;
        }

        try {
            return storage.getItem(key);
        } catch {
            return null;
        }
    }

    setLocalStorageItem(key: string, value: string): void {
        const storage = this.getLocalStorage();
        if (!storage) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                storage.setItem(key, value);
            } catch {
                // ignore quota errors and continue
            }
        });
    }

    removeLocalStorageItem(key: string): void {
        const storage = this.getLocalStorage();
        if (!storage) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                storage.removeItem(key);
            } catch {
                // ignore quota errors and continue
            }
        });
    }

    addDocumentEventListener<K extends keyof DocumentEventMap>(
        type: K,
        listener: (event: DocumentEventMap[K]) => void
    ): () => void {
        const doc = this.getDocument();
        if (!doc) {
            return () => {};
        }

        const handler = (event: DocumentEventMap[K]) => this.ngZone.run(() => listener(event));
        doc.addEventListener(type, handler as EventListener);

        return () => doc.removeEventListener(type, handler as EventListener);
    }

    addMediaQueryListener(query: string, listener: (event: MediaQueryListEvent) => void): () => void {
        const mediaQuery = this.matchMedia(query);
        if (!mediaQuery) {
            return () => {};
        }

        const handler = (event: MediaQueryListEvent) => this.ngZone.run(() => listener(event));

        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handler);
            return () => mediaQuery.removeEventListener('change', handler);
        } else if (mediaQuery.addListener) {
            mediaQuery.addListener(handler);
            return () => mediaQuery.removeListener(handler);
        }

        return () => {};
    }

    scrollToTop(): void {
        const win = this.getWindow();
        if (!win?.scrollTo) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                win.scrollTo({ left: 0, top: 0 });
            } catch {
                win.scrollTo(0, 0);
            }
        });
    }

    open(url: string, target: string = '_blank', features?: string): void {
        const win = this.getWindow();
        if (!win) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                win.open(url, target, features ?? 'noreferrer');
            } catch {
                // ignore failures to open windows (e.g., blocked popups)
            }
        });
    }

    navigateTo(url: string): void {
        const win = this.getWindow();
        if (!win) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                win.location.href = url;
            } catch {
                // ignore navigation failures
            }
        });
    }

    reloadPage(): void {
        const win = this.getWindow();
        if (!win) {
            return;
        }

        this.runOutsideAngular(() => {
            try {
                win.location.reload();
            } catch {
                // ignore reload failures
            }
        });
    }

    runOutsideAngular<T>(fn: () => T): T {
        return this.ngZone.runOutsideAngular(fn);
    }

    private static safeReadLocalStorage(key: string): string | null {
        if (typeof window === 'undefined' || !window.localStorage) {
            return null;
        }

        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    private static safeMatchMedia(query: string): MediaQueryList | null {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return null;
        }

        try {
            return window.matchMedia(query);
        } catch {
            return null;
        }
    }
}
