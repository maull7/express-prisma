// /routes/transactions.routes.js
import { Router } from "express";
import {store,show,index} from "../src/controllers/transactions.controller.js"

const r = Router();

r.post('/transactions',store);
r.get('/:id/detail',show)
r.get('/',index);

export default r;
