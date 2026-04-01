// router.js
import express from "express";
import { vista1 } from "./controllers/auth/auth.controller.js";

export const RouterS1 = express.Router();

RouterS1.get("/info2", vista1);
