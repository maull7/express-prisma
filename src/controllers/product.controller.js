// src/controllers/category.controller.js
import * as productService from "../services/product/product.service.js";
import {success,notFound, error} from "../utils/response.js"


function toRelativeUploadsPath(absPath) {
  return absPath.replace(process.cwd(), "").replace(/\\/g, "/").replace(/^\/?/, "/");
}

function toAbsolutePath(relPath) {
  return path.join(process.cwd(), relPath.replace(/^\//, ""));
}


export async function store(req, res) {
  try {
    const { name, categoryId } = req.body;
    const priceRaw = req.body.price; // boleh string "19999.99"
    const stockRaw = req.body.stock; // boleh string "10"

    // --- validasi dasar ---
    if (!name || !name.trim()) return res.status(400).json({ message: "name wajib diisi" });
    if (!categoryId) return res.status(400).json({ message: "categoryId wajib diisi" });
    if (priceRaw === undefined || priceRaw === null || priceRaw === "")
      return res.status(400).json({ message: "price wajib diisi" });
    if (stockRaw === undefined || stockRaw === null || stockRaw === "")
      return res.status(400).json({ message: "stock wajib diisi" });

    // validasi angka
    if (isNaN(Number(stockRaw))) return res.status(400).json({ message: "stock harus angka" });
    if (isNaN(Number(priceRaw))) return res.status(400).json({ message: "price harus angka" });

    let image = undefined;
    if (req.file) {
      image = toRelativeUploadsPath(req.file.path);
    } else if (req.body.image && typeof req.body.image === "string") {
      image = req.body.image; // URL langsung
    }

    // kirim ke service (service akan handle slug + convert tipe)
    const result = await productService.store({
      name,
      categoryId,
      price: priceRaw,
      stock: stockRaw,
      image, // bisa undefined/null
    });

    return success(res, result, "Product success create", 201);
  } catch (err) {
    console.log(err)
    return error(res, err.messagge, 500);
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
    const data = await productService.show(id);
    if (!data) {
      return notFound(res, "Product Not Found", 404);
    }

    const { name, categoryId } = req.body;
    const priceRaw = req.body.price;
    const stockRaw = req.body.stock;

    // validasi dasar
    if (!name?.trim()) return res.status(400).json({ message: "name wajib diisi" });
    if (!categoryId) return res.status(400).json({ message: "categoryId wajib diisi" });
    if (priceRaw === undefined || priceRaw === null || priceRaw === "")
      return res.status(400).json({ message: "price wajib diisi" });
    if (stockRaw === undefined || stockRaw === null || stockRaw === "")
      return res.status(400).json({ message: "stock wajib diisi" });

    // validasi angka
    if (isNaN(Number(stockRaw))) return res.status(400).json({ message: "stock harus angka" });
    if (isNaN(Number(priceRaw))) return res.status(400).json({ message: "price harus angka" });

    // handle image
    let image = undefined;
    if (req.file) {
      // kalau ada gambar baru → hapus file lama kalau ada
      if (data.image) {
        try {
          const absOld = toAbsolutePath(data.image);
          if (fs.existsSync(absOld)) {
            fs.unlinkSync(absOld);
            console.log("Old image deleted:", absOld);
          }
        } catch (e) {
          console.warn("Failed to delete old image:", e.message);
        }
      }
      image = toRelativeUploadsPath(req.file.path);
    } else if (req.body.image && typeof req.body.image === "string") {
      image = req.body.image; // URL langsung
    }

    const result = await productService.update(id, {
      name,
      categoryId,
      price: priceRaw,
      stock: stockRaw,
      image,
    });

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return error(res, err.message, 500);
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
