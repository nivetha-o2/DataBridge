import express from "express";
import importRoutes from "./routes/import.routes.js";
const app =   express();
app.use(express.json());
app.get('/health',(req,res)=>{
    res.status(200).json({status : "healthy", Service: 'DataBridge', timeStamp:new Date().toISOString()})
})
app.use("/api/imports", importRoutes);
export default app;