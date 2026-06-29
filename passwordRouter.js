const express=require("express");

const router=express.Router();

const bcrypt=require("bcrypt");

const db=require("../database/db");

const analyze=require("../utils/passwordAnalyzer");

router.post("/check",async(req,res)=>{

let password=req.body.password;

let result=analyze(password);

db.all(
"SELECT * FROM passwords",
async(err,rows)=>{

let reused=false;

for(let row of rows){

let match=
await bcrypt.compare(
password,
row.passwordHash
);

if(match){

reused=true;

break;

}

}

if(!reused){

let hash=
await bcrypt.hash(
password,
10
);

db.run(
"INSERT INTO passwords(passwordHash) VALUES(?)",
[hash]
);

}

res.json({

strength:
result.strength,

reused,

suggestions:
result.suggestions

});

});

});

module.exports=router;