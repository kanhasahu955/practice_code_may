const str = "javascript";

const vowels = "aeiou";

let count = 0;

for (let char of str.toLowerCase()) {
  if (vowels.includes(char)) {
    count++;
  }
}

console.log(count);