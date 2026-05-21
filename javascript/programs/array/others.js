function mergeAndAdd(arr1, arr2) {
  const maxLength = Math.max(arr1.length, arr2.length);

  const result = [];

  for (let i = 0; i < maxLength; i++) {
    result.push((arr1[i] || 0) + (arr2[i] || 0));
  }

  return result;
}

console.log(mergeAndAdd([1, 2, 3, 4], [5, 6, 7, 8, 9]));
const x = [1, 2, 3, 4];
const y = [5, 6, 7, 8, 9];

const result = y.map((item, index) => {
  return item + (x[index] || 0);
});

console.log(result);
const a = [1, 2, 3, 4];
const b = [5, 6, 7, 8];

const result1 = y.map((item, index) => {
  return item + (x[index] || 0);
});

console.log(result1);