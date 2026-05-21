function isValid(str) {
    const stack = [];

    const pairs = {
        ')': '(',
        '}': '{',
        ']': '['
    };

    for (let char of str) {

        // Opening brackets
        if (char === '(' || char === '{' || char === '[') {
            stack.push(char);
        }

        // Closing brackets
        else if (char === ')' || char === '}' || char === ']') {

            // Check top of stack
            if (stack.pop() !== pairs[char]) {
                return false;
            }
        }
    }

    // Stack should be empty
    return stack.length === 0;
}

console.log(isValid("()")); // true
console.log(isValid("()[]{}")); // true
console.log(isValid("(]")); // false
console.log(isValid("([{}])")); // true
console.log(isValid("(((")); // false


function isValid(str) {
    const stack = [];
    const map = {
        '(': ')',
        '{': '}',
        '[': ']'
    };

    for (let char of str) {

        if (map[char]) {
            stack.push(map[char]);
        } else {
            if (stack.pop() !== char) {
                return false;
            }
        }
    }

    return stack.length === 0;
}

console.log(isValid("([{}])"));