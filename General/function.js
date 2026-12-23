function drawLine() {
    console.log("-", "*".repeat(30))
}


drawLine();


// Functions with parameters and Arguments 

function greet(name) {
    console.log(`Hello, ${name}! welcome to the world of backend development!`)
}

greet("Ada");
greet("Grace");
greet("John");



function addNumbers(num1, num2) {
    let sum = num1 + num2;
    console.log(`Sum: ${sum}`);
}

addNumbers(5, 10);


//Types of functions

//Function Expression: a function stored in a variable.
const multiplyNumbers = function(num1, num2) {
    let product = num1 * num2;
    console.log(`Product: ${product}`);
}


// Arrow function
const divideNumbers = (num1, num2) => {
    let quotient = num1 / num2;
    console.log(`Quotient: ${quotient}`);
}

divideNumbers(20, 5);





const kachi = new Calculator

kachi.add(10, 5);