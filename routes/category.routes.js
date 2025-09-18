// src/routes/category.routes.js
import { Router } from "express";
import { store, findAll, show, update, remove } from "../src/controllers/category.controller.js";

const r = Router();

r.get("/", findAll);
r.post("/store", store);
r.get("/:id/show", show);
r.put("/:id/update", update);
r.delete("/:id/delete", remove);

export default r;
