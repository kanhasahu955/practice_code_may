const arr = [10, 50, 20, 80, 70];

let first = -Infinity;
let second = -Infinity;

for (let num of arr) {
  if (num > first) {
    second = first;
    first = num;
  } else if (num > second && num !== first) {
    second = num;
  }
}

console.log(second);