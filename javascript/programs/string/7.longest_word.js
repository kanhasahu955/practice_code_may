const str = "I love javascript programming";

const words = str.split(" ");

let longest = "";

for (let word of words) {
  if (word.length > longest.length) {
    longest = word;
  }
}

console.log(longest);