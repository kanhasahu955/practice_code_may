const arr = [1, 2, 3, 5];

const n = 5;

const expected = (n * (n + 1)) / 2;

const actual = arr.reduce((a, b) => a + b, 0);

console.log(expected - actual);