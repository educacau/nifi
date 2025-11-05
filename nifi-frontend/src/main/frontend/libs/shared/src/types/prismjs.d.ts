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

/**
 * Type declarations for PrismJS language components and plugins.
 * These modules don't have official TypeScript definitions, so we provide minimal
 * type-safe declarations to avoid using @ts-expect-error throughout the codebase.
 */

/**
 * PrismJS language component modules.
 * Each language component extends Prism.languages with syntax definitions.
 */
declare module 'prismjs/components/prism-bash' {
    const prismBash: void;
    export default prismBash;
}

declare module 'prismjs/components/prism-json' {
    const prismJson: void;
    export default prismJson;
}

declare module 'prismjs/components/prism-java' {
    const prismJava: void;
    export default prismJava;
}

declare module 'prismjs/components/prism-groovy' {
    const prismGroovy: void;
    export default prismGroovy;
}

declare module 'prismjs/components/prism-xml-doc' {
    const prismXmlDoc: void;
    export default prismXmlDoc;
}

declare module 'prismjs/components/prism-yaml' {
    const prismYaml: void;
    export default prismYaml;
}

declare module 'prismjs/components/prism-sql' {
    const prismSql: void;
    export default prismSql;
}

/**
 * PrismJS line numbers plugin.
 * Adds line numbers to code blocks when using the 'line-numbers' class.
 */
declare module 'prismjs/plugins/line-numbers/prism-line-numbers' {
    const prismLineNumbers: void;
    export default prismLineNumbers;
}
