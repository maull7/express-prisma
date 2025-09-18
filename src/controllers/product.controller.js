// src/controllers/category.controller.js
import * as productService from "../services/product/product.service.js";
import {success,notFound, error} from "../utils/response.js"

export async function store(req, res, next) {
  try {
    const { name,categoryId } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "name wajib diisi" });
    }
    const result = await productService.store({ name,categoryId });
    return success(res,result,"Product Success create",201);
  } catch (err) {
    return error(res,err.message,"Error",500)
  }
}

export async function findAll(req, res, next) {
  try {
    const result = await productService.findAll();
    if (result.length > 0)  {

      return success(res,result,"Product Success Fetch",201)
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
    const result = await productService.show(id);
    if (!result) {
       return notFound(res,"Product Not Found",404);
    }
   return success(res,result,"Success Product Find",200);
  } catch (err) {
    error(res,err.message,500)
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await productService.show(id)
    if (!data) {
        return notFound(res,"Product Not Found",404);
    }
    const { name,categoryId } = req.body;
    const result = await productService.update(id, { name,categoryId });

    return res.status(200).json(result);
  } catch (err) {
   error(res,err.message,500)
  }
}

export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await productService.show(id);
    if (!result) {
      return notFound(res,"Product id : " + id + " not found");
    }
    await productService.remove(id);
    return success(res,[],"SUccess Deleted Product",200) // no content
  } catch (err) {
    return error(res,err.message,500)
  }
}
