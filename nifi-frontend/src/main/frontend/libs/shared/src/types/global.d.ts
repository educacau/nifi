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

export {};

declare global {
    interface Window {
        Prism: typeof import('prismjs');
    }
}

/**
 * Type declarations for PrismJS language components and plugins.
 * These modules don't have official TypeScript definitions.
 */
declare module 'prismjs/components/prism-bash';
declare module 'prismjs/components/prism-json';
declare module 'prismjs/components/prism-java';
declare module 'prismjs/components/prism-groovy';
declare module 'prismjs/components/prism-xml-doc';
declare module 'prismjs/components/prism-yaml';
declare module 'prismjs/components/prism-sql';
declare module 'prismjs/plugins/line-numbers/prism-line-numbers';
