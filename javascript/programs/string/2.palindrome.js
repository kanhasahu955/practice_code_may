const str = "madam";

const reversed = str.split("").reverse().join("");

console.log(str === reversed);


let isPalindrome = true;

for (let i = 0; i < str.length / 2; i++) {
  if (str[i] !== str[str.length - 1 - i]) {
    isPalindrome = false;
    break;
  }
}

console.log(isPalindrome);