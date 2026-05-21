const arr = [1, 2, 3, 4];
const result = arr.reverse();

console.log(result);


let left = 0;
let right = arr.length - 1;

while (left < right) {
  let temp = arr[left];
  arr[left] = arr[right];
  arr[right] = temp;

  left++;
  right--;
}

console.log(arr);