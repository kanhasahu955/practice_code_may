const arr = [1, 2, 2, 3, 3, 3];

const freq = {};

for (let num of arr) {
  freq[num] = (freq[num] || 0) + 1;
}

console.log(freq);