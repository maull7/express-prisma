// src/routes/product.routes.js
import { Router } from "express";
import { store, findAll, show, update, remove } from "../src/controllers/product.controller.js";
import { uploadImage } from "../src/middleware/upload.middleware.js";
const r = Router();

r.get("/", findAll);
r.post("/store",uploadImage.single("image"), store);
r.get("/:id/show", show);
r.put("/:id/update",uploadImage.single("image"), update);
r.delete("/:id/delete", remove);

export default r;
