const referenceData = [
  { platform: "delivery", distance_km: 1.2, duration_min: 8, fair_fare: 20 },
  { platform: "delivery", distance_km: 2.0, duration_min: 12, fair_fare: 31 },
  { platform: "delivery", distance_km: 3.1, duration_min: 18, fair_fare: 46 },
  { platform: "delivery", distance_km: 4.4, duration_min: 24, fair_fare: 63 },
  { platform: "delivery", distance_km: 5.8, duration_min: 32, fair_fare: 85 },
  { platform: "delivery", distance_km: 7.5, duration_min: 42, fair_fare: 112 },
  { platform: "delivery", distance_km: 10.0, duration_min: 55, fair_fare: 150 },
  { platform: "delivery", distance_km: 13.5, duration_min: 72, fair_fare: 200 },
  { platform: "ride", distance_km: 1.5, duration_min: 8, fair_fare: 51 },
  { platform: "ride", distance_km: 2.8, duration_min: 14, fair_fare: 90 },
  { platform: "ride", distance_km: 4.0, duration_min: 20, fair_fare: 128 },
  { platform: "ride", distance_km: 6.2, duration_min: 31, fair_fare: 196 },
  { platform: "ride", distance_km: 8.5, duration_min: 43, fair_fare: 273 },
  { platform: "ride", distance_km: 11.0, duration_min: 55, fair_fare: 348 },
  { platform: "ride", distance_km: 14.5, duration_min: 74, fair_fare: 473 },
];

function transpose(matrix) {
  return matrix[0].map((_, columnIndex) => matrix.map((row) => row[columnIndex]));
}

function multiply(a, b) {
  return a.map((row) =>
    b[0].map((_, columnIndex) =>
      row.reduce((sum, value, rowIndex) => sum + value * b[rowIndex][columnIndex], 0)
    )
  );
}

function invert(matrix) {
  const n = matrix.length;
  const augmented = matrix.map((row, rowIndex) => [
    ...row,
    ...Array.from({ length: n }, (_, columnIndex) => (rowIndex === columnIndex ? 1 : 0)),
  ]);

  for (let pivotIndex = 0; pivotIndex < n; pivotIndex += 1) {
    let bestRow = pivotIndex;

    for (let row = pivotIndex + 1; row < n; row += 1) {
      if (Math.abs(augmented[row][pivotIndex]) > Math.abs(augmented[bestRow][pivotIndex])) {
        bestRow = row;
      }
    }

    if (Math.abs(augmented[bestRow][pivotIndex]) < 1e-12) {
      throw new Error("Matrix is singular and cannot be inverted");
    }

    [augmented[pivotIndex], augmented[bestRow]] = [augmented[bestRow], augmented[pivotIndex]];

    const pivot = augmented[pivotIndex][pivotIndex];
    augmented[pivotIndex] = augmented[pivotIndex].map((value) => value / pivot);

    for (let row = 0; row < n; row += 1) {
      if (row === pivotIndex) continue;

      const factor = augmented[row][pivotIndex];
      augmented[row] = augmented[row].map(
        (value, columnIndex) => value - factor * augmented[pivotIndex][columnIndex]
      );
    }
  }

  return augmented.map((row) => row.slice(n));
}

function trainModel(platform) {
  const rows = referenceData.filter((row) => row.platform === platform);
  const x = rows.map((row) => [1, row.distance_km, row.duration_min]);
  const y = rows.map((row) => [row.fair_fare]);
  const xt = transpose(x);
  const coefficients = multiply(multiply(invert(multiply(xt, x)), xt), y);

  return {
    intercept: coefficients[0][0],
    distance: coefficients[1][0],
    duration: coefficients[2][0],
  };
}

const models = {
  delivery: trainModel("delivery"),
  ride: trainModel("ride"),
};

export function checkFairness({ platform, distance_km, duration_min, actual_fare }) {
  const model = models[platform] || models.delivery;
  const distance = Number(distance_km);
  const duration = Number(duration_min);
  const actual = Number(actual_fare);

  if (!Number.isFinite(distance) || !Number.isFinite(duration) || !Number.isFinite(actual)) {
    throw new Error("Invalid fare, distance, or duration");
  }

  const predicted = model.intercept + model.distance * distance + model.duration * duration;
  const predicted_fair_fare = Math.max(0, Math.round(predicted * 100) / 100);
  const ratio = predicted_fair_fare === 0 ? 1 : Math.round((actual / predicted_fair_fare) * 100) / 100;

  return {
    predicted_fair_fare,
    ratio,
    is_underpaid: actual < predicted_fair_fare * 0.85,
  };
}

export { referenceData };
