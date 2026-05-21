const arr = [10, 20, 50, 5];

console.log(Math.max(...arr));


let max = arr[0];

for (let i = 1; i < arr.length; i++) {
  if (arr[i] > max) {
    max = arr[i];
  }
}

console.log(max);