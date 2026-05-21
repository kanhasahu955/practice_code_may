const str = "hello";

console.log(str.split("").reverse().join(""));

let reversed = "";

for (let i = str.length - 1; i >= 0; i--) {
  reversed += str[i];
}

console.log(reversed);