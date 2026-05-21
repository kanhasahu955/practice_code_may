const arr = [1, [2, [3, 4]], 5];

const flat_arr = arr.flat()

function flatten(arr) {
  let result = [];

  for (let item of arr) {
    if (Array.isArray(item)) {
      result = result.concat(flatten(item));
    } else {
      result.push(item);
    }
  }

  return result;
}

console.log(flatten(arr));

const flatArr = arr.flat(Infinity);

const sum = flatArr.reduce((acc, curr) => acc + curr, 0);

console.log(sum);


function flattenAndSum(arr) {
  let result = [];
  let sum = 0;

  function flatten(array) {
    for (let item of array) {
      if (Array.isArray(item)) {
        flatten(item);
      } else {
        result.push(item);
        sum += item;
      }
    }
  }

  flatten(arr);

  return {
    flatArray: result,
    total: sum
  };
}

console.log(flattenAndSum(arr));


function getSum(arr) {
  let sum = 0;

  for (let item of arr) {
    if (Array.isArray(item)) {
      sum += getSum(item);
    } else {
      sum += item;
    }
  }

  return sum;
}

console.log(getSum(arr));