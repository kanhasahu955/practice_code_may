function decompress(str) {
    let result = "";

    for (let i = 0; i < str.length; i += 2) {
        result += str[i].repeat(Number(str[i + 1]));
    }

    return result;
}

console.log(decompress("a4b2c4"));