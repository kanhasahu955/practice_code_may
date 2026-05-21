const obj = {
    name: "Jagannath",
    address: {
      city: "Hyderabad"
    }
  };
  
  const clone = structuredClone(obj);
  
  console.log(clone);