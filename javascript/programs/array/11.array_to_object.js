// const arr = ["a", "b", "c"];

// const obj = Object.assign({}, arr);

// console.log(obj);

// const arr = ["a", "b", "c"];

// const obj = { ...arr };

// console.log(obj);
// const arr = [
//   ["name", "Jagannath"],
//   ["age", 27],
//   ["city", "Hyderabad"],
// ];

// const obj = Object.fromEntries(arr);

// console.log(obj);

// const arr = [
//     { id: 1, name: "A" },
//     { id: 2, name: "B" },
//     { id: 3, name: "C" }
//   ];
  
//   const result = arr.reduce((acc, item) => {
//     acc[item.id] = item;
//     return acc;
//   }, {});
  
//   console.log(result);

const arr = ["apple", "banana", "orange"];

const obj = {};

arr.forEach((item, index) => {
  obj[`item${index + 1}`] = item;
});

console.log(obj);
