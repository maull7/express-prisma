// src/controllers/category.controller.js
import * as categoryService from "../services/category/category.service.js";
import {success,notFound, error} from "../utils/response.js"

export async function store(req, res, next) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "name wajib diisi" });
    }
    const result = await categoryService.store({ name });
    return success(res,result,"Category Success create",201);
  } catch (err) {
    return error(res,err.message,"Error",500)
  }
}

export async function findAll(req, res, next) {
  try {
    const result = await categoryService.findAll();
    if (result.length > 0)  {

      return success(res,result,"Category Success Fetch",201)
    } else {
      return notFound(res,result,404);
    }
  } catch (err) {
    return error(res,err.message, "error",404)
  }
}

export async function show(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await categoryService.show(id);
    if (!result) {
       return notFound(res,"Category Not Found",404);
    }
   return success(res,result,"Success Category Find",200);
  } catch (err) {
    error(res,err.message,500)
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await categoryService.show(id)
    if (!data) {
        return notFound(res,"Category Not Found",404);
    }
    const { name } = req.body;
    const result = await categoryService.update(id, { name });

    return res.status(200).json(result);
  } catch (err) {
   error(res,err.message,500)
  }
}

export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await categoryService.show(id);
    if (!result) {
      return notFound(res,"Category id : " + id + " not found");
    }
    await categoryService.remove(id);
    return success(res,[],"SUccess Deleted Category",200) // no content
  } catch (err) {
    return error(res,err.message,500)
  }
}
