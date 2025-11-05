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
 * Available connection curve types based on D3.js curve functions.
 * Each type provides different visual characteristics for connection paths.
 */
export enum ConnectionCurveType {
    /**
     * Linear interpolation (straight lines between points).
     * Default behavior - creates angular paths.
     */
    LINEAR = 'linear',

    /**
     * Catmull-Rom spline interpolation.
     * Creates smooth curves that pass through all bend points.
     * Recommended for technical diagrams where precision matters.
     */
    CATMULL_ROM = 'catmull-rom',

    /**
     * Cubic basis spline (B-spline).
     * Creates very smooth curves that approximate the bend points.
     * Note: The curve may not pass exactly through the bend points.
     */
    BASIS = 'basis',

    /**
     * Cardinal spline interpolation.
     * Similar to Catmull-Rom but with adjustable tension.
     * Good balance between smoothness and precision.
     */
    CARDINAL = 'cardinal',

    /**
     * Monotone cubic interpolation in X.
     * Prevents overshooting and maintains monotonicity.
     * Best for connections that should not curve back on themselves.
     */
    MONOTONE_X = 'monotone-x',

    /**
     * Monotone cubic interpolation in Y.
     * Prevents overshooting and maintains monotonicity.
     * Best for vertical connections.
     */
    MONOTONE_Y = 'monotone-y',

    /**
     * Step function with horizontal segments first.
     * Creates right-angle paths with horizontal segments before vertical.
     */
    STEP = 'step',

    /**
     * Step function with vertical segments first.
     * Creates right-angle paths with vertical segments before horizontal.
     */
    STEP_BEFORE = 'step-before',

    /**
     * Step function with segments at midpoints.
     * Creates right-angle paths with steps at midpoints.
     */
    STEP_AFTER = 'step-after',

    /**
     * Natural cubic spline.
     * Creates smooth curves with natural boundary conditions.
     */
    NATURAL = 'natural',

    /**
     * Bundle curve for hierarchical/radial layouts.
     * Useful for edge bundling in complex diagrams.
     */
    BUNDLE = 'bundle'
}

/**
 * Metadata for each curve type including display information and parameters.
 */
export interface CurveTypeMetadata {
    type: ConnectionCurveType;
    label: string;
    description: string;
    icon: string;
    /**
     * Adjustable parameter for certain curve types.
     * - Catmull-Rom: alpha (0-1)
     * - Cardinal: tension (0-1)
     * - Bundle: beta (0-1)
     */
    parameter?: number;
}

/**
 * Default curve type configurations with metadata.
 */
export const CURVE_TYPE_OPTIONS: CurveTypeMetadata[] = [
    {
        type: ConnectionCurveType.LINEAR,
        label: 'Linear (Straight)',
        description: 'Straight lines between points - classic angular look',
        icon: '─'
    },
    {
        type: ConnectionCurveType.CATMULL_ROM,
        label: 'Catmull-Rom (Smooth)',
        description: 'Smooth curves passing through all points - recommended',
        icon: '∼',
        parameter: 0.5 // alpha: 0.5 (centripetal)
    },
    {
        type: ConnectionCurveType.BASIS,
        label: 'Basis (B-Spline)',
        description: 'Very smooth approximating curves',
        icon: '〰'
    },
    {
        type: ConnectionCurveType.CARDINAL,
        label: 'Cardinal',
        description: 'Smooth curves with adjustable tension',
        icon: '⌒',
        parameter: 0.5 // tension: 0.5 (moderate)
    },
    {
        type: ConnectionCurveType.MONOTONE_X,
        label: 'Monotone (Horizontal)',
        description: 'Smooth curves without overshooting horizontally',
        icon: '⟿'
    },
    {
        type: ConnectionCurveType.MONOTONE_Y,
        label: 'Monotone (Vertical)',
        description: 'Smooth curves without overshooting vertically',
        icon: '⤸'
    },
    {
        type: ConnectionCurveType.STEP,
        label: 'Step',
        description: 'Right-angle paths (horizontal first)',
        icon: '⌐'
    },
    {
        type: ConnectionCurveType.STEP_BEFORE,
        label: 'Step Before',
        description: 'Right-angle paths (vertical first)',
        icon: '⌙'
    },
    {
        type: ConnectionCurveType.STEP_AFTER,
        label: 'Step After',
        description: 'Right-angle paths (midpoint steps)',
        icon: '⌊'
    },
    {
        type: ConnectionCurveType.NATURAL,
        label: 'Natural Spline',
        description: 'Natural cubic spline interpolation',
        icon: '∿'
    },
    {
        type: ConnectionCurveType.BUNDLE,
        label: 'Bundle',
        description: 'Bundled curves for complex diagrams',
        icon: '⧉',
        parameter: 0.85 // beta: 0.85 (high bundling)
    }
];

/**
 * Default curve type for new installations.
 */
export const DEFAULT_CURVE_TYPE: ConnectionCurveType = ConnectionCurveType.CATMULL_ROM;

/**
 * Storage key for persisting user's curve preference.
 */
export const CURVE_PREFERENCE_STORAGE_KEY = 'nifi.canvas.connection.curve-type';
