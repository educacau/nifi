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

import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';

type PrismModule = typeof import('prismjs');

const PRISM_LINE_NUMBER_STYLES = `
pre[class*='language-'].line-numbers {
    position: relative;
    padding-left: 3.8em;
    counter-reset: linenumber;
}

pre[class*='language-'].line-numbers > code {
    position: relative;
}

.line-numbers .line-numbers-rows {
    position: absolute;
    pointer-events: none;
    top: 0;
    font-size: 100%;
    left: 0;
    width: 3em;
    letter-spacing: -1px;
    border-right: 1px solid rgba(0, 0, 0, 0.15);
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
}

.line-numbers-rows > span {
    pointer-events: none;
    display: block;
    counter-increment: linenumber;
}

.line-numbers-rows > span:before {
    content: counter(linenumber);
    color: rgba(0, 0, 0, 0.4);
    display: block;
    padding-right: 0.8em;
    text-align: right;
}
`;

// PrismJS language components don't have TypeScript definitions.
// These are dynamic imports of JavaScript modules that extend Prism.languages at runtime.
// The @ts-expect-error suppressions are acceptable here as this is a third-party library limitation.
const LANGUAGE_LOADERS = [
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-bash'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-json'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-java'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-groovy'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-xml-doc'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-yaml'),
    // @ts-expect-error - No type definitions available for PrismJS language components
    () => import('prismjs/components/prism-sql')
];

@Injectable({ providedIn: 'root' })
export class PrismLoaderService {
    private loadPromise?: Promise<PrismModule>;

    constructor(@Inject(DOCUMENT) private readonly document: Document) {}

    async highlight(container: HTMLElement | null | undefined): Promise<void> {
        if (!container || !this.isBrowser()) {
            return;
        }

        const prism = await this.load();
        if (prism?.highlightAllUnder) {
            prism.highlightAllUnder(container);
        }
    }

    private async load(): Promise<PrismModule> {
        if (!this.isBrowser()) {
            return import('prismjs');
        }

        if (!this.loadPromise) {
            this.loadPromise = (async () => {
                const prism = await import('prismjs');
                window.Prism = prism;
                await Promise.all([
                    ...LANGUAGE_LOADERS.map((loader) => loader()),
                    // @ts-expect-error - No type definitions available for PrismJS plugins
                    import('prismjs/plugins/line-numbers/prism-line-numbers')
                ]);
                this.ensureLineNumberStyles();
                return prism;
            })();
        }

        return this.loadPromise;
    }

    private ensureLineNumberStyles(): void {
        const styleId = 'prism-line-numbers-styles';
        if (this.document?.getElementById(styleId)) {
            return;
        }

        const styleElement = this.document?.createElement('style');
        if (!styleElement) {
            return;
        }

        styleElement.id = styleId;
        styleElement.type = 'text/css';
        styleElement.textContent = PRISM_LINE_NUMBER_STYLES;
        this.document.head?.appendChild(styleElement);
    }

    private isBrowser(): boolean {
        return typeof window !== 'undefined' && typeof document !== 'undefined';
    }
}
