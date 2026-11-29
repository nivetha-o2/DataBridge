import express from "express";
const app =   express();
const PORT = 3000;

app.use(express.json());

app.listen(PORT,()=>{
    console.log(`DataBridge Server running on port ${PORT}`)
})

