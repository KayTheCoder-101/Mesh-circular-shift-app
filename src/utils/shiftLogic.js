export function getInitialGrid(p) {
  return Array.from({ length: p }, (_, i) => i);
}

function toMatrix(arr, size) {
  const matrix = [];
  for (let i = 0; i < size; i++) {
    matrix.push(arr.slice(i * size, (i + 1) * size));
  }
  return matrix;
}

function toArray(matrix) {
  return matrix.flat();
}

export function rowShift(grid, p, q) {
  const size = Math.sqrt(p);
  const shift = q % size;

  const matrix = toMatrix(grid, size);

  const shifted = matrix.map(row =>
    row.map((_, i) => row[(i - shift + size) % size])
  );

  return toArray(shifted);
}

export function colShift(grid, p, q) {
  const size = Math.sqrt(p);
  const shift = Math.floor(q / size);

  const matrix = toMatrix(grid, size);

  const result = Array.from({ length: size }, () =>
    Array(size).fill(0)
  );

  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) {
      const newR = (r + shift) % size;
      result[newR][c] = matrix[r][c];
    }
  }

  return toArray(result);
}

export function fullShift(p, q) {
  const init = getInitialGrid(p);
  const row = rowShift(init, p, q);
  const col = colShift(row, p, q);

  return {
    initial: init,
    afterRow: row,
    final: col,
  };
}