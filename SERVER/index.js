import express from 'express';
import connectDB from './config/database.js';
import dotenv from "dotenv";
import flash from "connect-flash";
import bodyParser from 'body-parser';
import cors from 'cors';

import authRouter from "./routers/auth.router.js"
import userDataRouter from './routers/userData.router.js'
import newsRouter from './routers/news.router.js'

// config
dotenv.config();
const PORT = process.env.PORT || 8000;

const app = express();

// middlewares
app.use(flash());
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

// api routes
app.use('/api/auth',authRouter);
app.use('/api/user',userDataRouter);
app.use('/api/news',newsRouter);

// default health check route
app.get('/api',(req,res)=>{
    res.send("Hello World");
})

// global error handler
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Something went wrong"
  });
});

// connect to MongoDB then start server
connectDB()
  .then(() => {
    console.log("DB Connected Successfully");
    app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));
  })
  .catch((err) => {
    console.log("Error Occurred connecting to MongoDB:", err.message);
    process.exit(1);
  });