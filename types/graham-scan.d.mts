export default class GrahamScan {
    /** @type {[Number, Number][]} */
    points: [number, number][];
    clear(): void;
    getPoints(): [number, number][];
    setPoints(points: any): void;
    addPoint(point: any): void;
    /**
     * Returns the smallest convex hull of a given set of points. Runs in O(n log n).
     *
     * @return {[Number, Number][]}
     */
    getHull(): [number, number][];
    /**
     * Check the orientation of 3 points in the order given.
     *
     * It works by comparing the slope of P1->P2 vs P2->P3. If P1->P2 > P2->P3, orientation is clockwise; if
     * P1->P2 < P2->P3, counter-clockwise. If P1->P2 == P2->P3, points are co-linear.
     *
     * @param {[Number, Number]} p1
     * @param {[Number, Number]} p2
     * @param {[Number, Number]} p3
     * @return {Number} positive if orientation is clockwise, negative if counter-clockwise, 0 if co-linear
     */
    checkOrientation(p1: [number, number], p2: [number, number], p3: [number, number]): number;
    /**
     * @private
     * @param {[Number, Number]} a
     * @param {[Number, Number]} b
     * @return Number
     */
    private getAngle;
    /**
     * @private
     * @param {[Number, Number]} p1
     * @param {[Number, Number]} p2
     * @return {Number}
     */
    private euclideanDistanceSquared;
    /**
     * @private
     * @return {[Number, Number]}
     */
    private preparePivotPoint;
}
