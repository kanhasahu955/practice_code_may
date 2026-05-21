const arr = [1, 2, 3, 4, 5];
const k = 2;

function rotate(arr, k) {
  k = k % arr.length;

  return [
    ...arr.slice(-k),
    ...arr.slice(0, arr.length - k)
  ];
}

console.log(rotate(arr, k));