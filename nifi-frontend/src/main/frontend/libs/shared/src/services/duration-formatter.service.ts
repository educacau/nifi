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

/**
 * Duration Formatter Service
 *
 * Pure ESM replacement for humanize-duration library.
 * Formats millisecond durations into human-readable strings.
 *
 * @example
 * formatDuration(1000) // "1 second"
 * formatDuration(65000) // "1 minute, 5 seconds"
 * formatDuration(3661000) // "1 hour, 1 minute, 1 second"
 */
@Injectable({
    providedIn: 'root'
})
export class DurationFormatterService {
    private readonly MILLISECOND = 1;
    private readonly SECOND = this.MILLISECOND * 1000;
    private readonly MINUTE = this.SECOND * 60;
    private readonly HOUR = this.MINUTE * 60;
    private readonly DAY = this.HOUR * 24;
    private readonly WEEK = this.DAY * 7;
    private readonly MONTH = this.DAY * 30;
    private readonly YEAR = this.DAY * 365;

    /**
     * Format duration in milliseconds to human-readable string
     *
     * @param milliseconds - Duration in milliseconds
     * @param options - Formatting options
     * @returns Formatted duration string
     */
    public format(
        milliseconds: number,
        options: {
            /** Round values instead of showing decimals */
            round?: boolean;
            /** Maximum number of units to display */
            largest?: number;
            /** Delimiter between units */
            delimiter?: string;
            /** Use short unit names (e.g., "1h" instead of "1 hour") */
            shortFormat?: boolean;
        } = {}
    ): string {
        const { round = false, largest = Infinity, delimiter = ', ', shortFormat = false } = options;

        // Handle edge cases
        if (milliseconds === 0) {
            return shortFormat ? '0ms' : '0 milliseconds';
        }

        if (milliseconds < 0) {
            return '-' + this.format(-milliseconds, options);
        }

        const units: Array<{ value: number; singular: string; plural: string; short: string }> = [
            { value: this.YEAR, singular: 'year', plural: 'years', short: 'y' },
            { value: this.MONTH, singular: 'month', plural: 'months', short: 'mo' },
            { value: this.WEEK, singular: 'week', plural: 'weeks', short: 'w' },
            { value: this.DAY, singular: 'day', plural: 'days', short: 'd' },
            { value: this.HOUR, singular: 'hour', plural: 'hours', short: 'h' },
            { value: this.MINUTE, singular: 'minute', plural: 'minutes', short: 'm' },
            { value: this.SECOND, singular: 'second', plural: 'seconds', short: 's' }
        ];

        const parts: string[] = [];
        let remaining = milliseconds;

        for (const unit of units) {
            if (remaining >= unit.value && parts.length < largest) {
                const count = round ? Math.floor(remaining / unit.value) : remaining / unit.value;
                const roundedCount = round ? count : Math.round(count * 10) / 10;

                if (roundedCount >= 1) {
                    const label = shortFormat
                        ? unit.short
                        : roundedCount === 1
                          ? unit.singular
                          : unit.plural;

                    parts.push(`${roundedCount}${shortFormat ? '' : ' '}${label}`);
                    remaining -= Math.floor(count) * unit.value;
                }
            }
        }

        // Handle milliseconds if needed and no larger units were found
        if (parts.length === 0 || (remaining >= 1 && parts.length < largest)) {
            const ms = round ? Math.floor(remaining) : remaining;
            if (ms > 0) {
                const label = shortFormat ? 'ms' : ms === 1 ? 'millisecond' : 'milliseconds';
                parts.push(`${ms}${shortFormat ? '' : ' '}${label}`);
            }
        }

        return parts.length > 0 ? parts.join(delimiter) : shortFormat ? '0ms' : '0 milliseconds';
    }

    /**
     * Legacy compatibility method for humanize-duration API
     * Matches the function signature of humanizer()
     *
     * @param duration - Duration in milliseconds
     * @param options - Formatting options
     * @returns Formatted duration string
     */
    public formatDuration(duration: number, options?: { round?: boolean }): string {
        return this.format(duration, { round: options?.round ?? false, largest: 2 });
    }
}

/**
 * Standalone function for use outside Angular DI
 */
export function humanizeDuration(
    milliseconds: number,
    options: {
        round?: boolean;
        largest?: number;
        delimiter?: string;
        shortFormat?: boolean;
    } = {}
): string {
    const formatter = new DurationFormatterService();
    return formatter.format(milliseconds, options);
}

/**
 * Factory function to create a humanizer compatible with legacy humanize-duration API
 */
export function createHumanizer(): (duration: number, options?: { round?: boolean }) => string {
    const formatter = new DurationFormatterService();
    return (duration: number, options?: { round?: boolean }) => formatter.formatDuration(duration, options);
}
