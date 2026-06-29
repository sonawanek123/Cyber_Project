function analyzePassword(password){

let score=0;

let suggestions=[];

if(password.length>=8)
score++;

else
suggestions.push("Use minimum 8 characters");

if(/[A-Z]/.test(password))
score++;

else
suggestions.push("Add uppercase letter");

if(/[a-z]/.test(password))
score++;

else
suggestions.push("Add lowercase");

if(/[0-9]/.test(password))
score++;

else
suggestions.push("Add numbers");

if(/[!@#$%^&*]/.test(password))
score++;

else
suggestions.push("Add special character");

let strength="Weak";

if(score>=3)
strength="Medium";

if(score>=5)
strength="Strong";

return{
strength,
suggestions
};

}

module.exports=analyzePassword;