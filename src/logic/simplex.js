const EPS = 1e-9;

/**
 * Solves the covering LP
 *
 *   minimize  cost · x
 *   subject to  A x >= demand,  x >= 0
 *
 * where `A` is a list of rows (one per constraint) and every cost is > 0.
 *
 * It runs the simplex method on the dual problem
 * (maximize demand · u  subject to  Aᵀu <= cost, u >= 0). Because all costs
 * are positive, u = 0 is a feasible start, so no phase-one step is needed;
 * the primal answer x is read off the final objective row.
 *
 * Returns { x } or { infeasible: true } (demand can't be met by these columns).
 */
export function solveCoveringLP(A, cost, demand) {
  const rows = cost.length; // one dual constraint per primal variable
  const cols = demand.length; // one dual variable per primal constraint
  const width = cols + rows + 1;
  const rhs = width - 1;

  const tableau = Array.from({ length: rows }, (_, r) => {
    const line = new Float64Array(width);
    for (let c = 0; c < cols; c++) line[c] = A[c][r];
    line[cols + r] = 1;
    line[rhs] = cost[r];
    return line;
  });
  const objective = new Float64Array(width);
  demand.forEach((value, c) => (objective[c] = -value));
  const basis = Array.from({ length: rows }, (_, r) => cols + r);

  for (let iteration = 0; iteration < 10000; iteration++) {
    // Bland's rule (lowest index) avoids cycling on degenerate problems.
    let enter = -1;
    for (let c = 0; c < rhs; c++) {
      if (objective[c] < -EPS) {
        enter = c;
        break;
      }
    }
    if (enter < 0) break;

    let leave = -1;
    let best = Infinity;
    for (let r = 0; r < rows; r++) {
      const a = tableau[r][enter];
      if (a <= EPS) continue;
      const ratio = tableau[r][rhs] / a;
      if (ratio < best - EPS || (Math.abs(ratio - best) <= EPS && basis[r] < basis[leave])) {
        best = ratio;
        leave = r;
      }
    }
    // Dual unbounded means the primal has no solution.
    if (leave < 0) return { infeasible: true };

    const pivotRow = tableau[leave];
    const pivot = pivotRow[enter];
    for (let c = 0; c < width; c++) pivotRow[c] /= pivot;
    for (let r = 0; r < rows; r++) {
      if (r === leave) continue;
      const factor = tableau[r][enter];
      if (factor === 0) continue;
      const line = tableau[r];
      for (let c = 0; c < width; c++) line[c] -= factor * pivotRow[c];
    }
    const factor = objective[enter];
    for (let c = 0; c < width; c++) objective[c] -= factor * pivotRow[c];
    basis[leave] = enter;
  }

  const x = Array.from({ length: rows }, (_, r) => {
    const value = objective[cols + r];
    return value > EPS ? value : 0;
  });
  return { x };
}

/**
 * Solves the packing LP
 *
 *   maximize  gain · x
 *   subject to  A x <= limit,  x >= 0
 *
 * where every limit is >= 0, so x = 0 is a feasible start (single-phase
 * simplex from the slack basis).
 *
 * Returns { x } or { unbounded: true } (nothing caps the objective).
 */
export function solvePackingLP(A, gain, limit) {
  const rows = limit.length;
  const cols = gain.length;
  const width = cols + rows + 1;
  const rhs = width - 1;

  const tableau = A.map((row, r) => {
    const line = new Float64Array(width);
    row.forEach((value, c) => (line[c] = value));
    line[cols + r] = 1;
    line[rhs] = limit[r];
    return line;
  });
  const objective = new Float64Array(width);
  gain.forEach((value, c) => (objective[c] = -value));
  const basis = Array.from({ length: rows }, (_, r) => cols + r);

  for (let iteration = 0; iteration < 20000; iteration++) {
    let enter = -1;
    for (let c = 0; c < rhs; c++) {
      if (objective[c] < -EPS) {
        enter = c;
        break;
      }
    }
    if (enter < 0) break;

    let leave = -1;
    let best = Infinity;
    for (let r = 0; r < rows; r++) {
      const a = tableau[r][enter];
      if (a <= EPS) continue;
      const ratio = tableau[r][rhs] / a;
      if (ratio < best - EPS || (Math.abs(ratio - best) <= EPS && basis[r] < basis[leave])) {
        best = ratio;
        leave = r;
      }
    }
    if (leave < 0) return { unbounded: true };

    const pivotRow = tableau[leave];
    const pivot = pivotRow[enter];
    for (let c = 0; c < width; c++) pivotRow[c] /= pivot;
    for (let r = 0; r < rows; r++) {
      if (r === leave) continue;
      const factor = tableau[r][enter];
      if (factor === 0) continue;
      const line = tableau[r];
      for (let c = 0; c < width; c++) line[c] -= factor * pivotRow[c];
    }
    const factor = objective[enter];
    for (let c = 0; c < width; c++) objective[c] -= factor * pivotRow[c];
    basis[leave] = enter;
  }

  const x = new Array(cols).fill(0);
  basis.forEach((column, r) => {
    if (column < cols && tableau[r][rhs] > EPS) x[column] = tableau[r][rhs];
  });
  return { x };
}
