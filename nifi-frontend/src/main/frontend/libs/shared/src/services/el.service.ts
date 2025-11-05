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

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

/**
 * Service for accessing NiFi Expression Language (EL) documentation.
 *
 * The Expression Language is a powerful feature in NiFi that allows users to
 * dynamically reference and manipulate FlowFile attributes, system properties,
 * and other values using a domain-specific language. This service provides
 * access to the comprehensive EL guide documentation.
 *
 * @remarks
 * Expression Language is used extensively throughout NiFi for:
 * - Property values in processors
 * - Routing decisions in connections
 * - Dynamic attribute manipulation
 * - Content transformation
 *
 * Common EL examples:
 * - `${filename}` - Reference a FlowFile attribute
 * - `${now():format('yyyy-MM-dd')}` - Get current date formatted
 * - `${attribute:toUpper()}` - Transform attribute to uppercase
 * - `${uuid}` - Generate a UUID
 *
 * @example
 * ```typescript
 * constructor(private elService: ElService) {}
 *
 * showElGuide() {
 *   this.elService.getElGuide().subscribe(html => {
 *     // Display the EL guide HTML in a dialog or panel
 *     this.openHelpDialog(html);
 *   });
 * }
 * ```
 *
 * @see {@link https://nifi.apache.org/docs/nifi-docs/html/expression-language-guide.html}
 */
@Injectable({ providedIn: 'root' })
export class ElService {
    private static readonly DOCS: string = '../nifi-api';

    constructor(private httpClient: HttpClient) {}

    /**
     * Fetches the Expression Language Guide documentation as HTML.
     *
     * Retrieves the comprehensive guide that documents all available EL functions,
     * their syntax, parameters, return types, and usage examples. This guide is
     * essential for users to understand how to leverage Expression Language in
     * their data flows.
     *
     * @returns An Observable that emits the EL guide as an HTML string.
     *   The HTML includes:
     *   - Overview of Expression Language syntax
     *   - Complete function reference (string, date, math, encoding, etc.)
     *   - Attribute scopes and variable registry
     *   - Usage examples and best practices
     *   - Type coercion rules
     *
     * @example
     * ```typescript
     * this.elService.getElGuide().subscribe({
     *   next: (htmlContent) => {
     *     // htmlContent is raw HTML that can be safely rendered
     *     this.helpContent = htmlContent;
     *   },
     *   error: (err) => console.error('Failed to load EL guide', err)
     * });
     * ```
     */
    getElGuide(): Observable<any> {
        return this.httpClient.get(`${ElService.DOCS}/html/expression-language-guide.html`, { responseType: 'text' });
    }
}
