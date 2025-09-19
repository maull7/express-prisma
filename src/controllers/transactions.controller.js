// src/controllers/transaction.controller.js
import { createTransaction, getTransactionById, listTransactions } from "../services/transactions/transactions.service.js";
import { success, error, notFound } from "../utils/response.js";
function generateNoTrx() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  const second = String(now.getSeconds()).padStart(2, "0");

  // Format: TRXYYYYMMDDHHMMSS
return `TRX${year}${month}${day}${hour}${minute}${second}${Math.floor(Math.random() * 1000)}`;

}

export async function store(req, res) {
  try {
    const { items } = req.body;
     const userId = req.user.id;
    // items bisa datang string JSON dari form-data → parse
    const noTrx = generateNoTrx();
    const parsedItems = typeof items === "string" ? JSON.parse(items) : items;
    const data = await createTransaction({
      noTrx,
      userId,
      items: parsedItems,
    });

    return success(res, data, "Transaction created", 201);
  } catch (err) {
    console.error(err);
    // Mapping error Prisma opsional
    if (err.code === "P2002") {
      return error(res, "noTrx sudah dipakai (unique)", 409);
    }
    if (err.code === "P2003") {
      return error(res, "FK gagal (cek userId / productId / dsb)", 400);
    }
    return error(res, err.message || "Internal Server Error", 500);
  }
}

export async function show(req, res) {
  try {
    const { id } = req.params;
    const data = await getTransactionById(id);
    if (!data) return notFound(res, "Transaction not found", 404);
    return success(res, data, "OK", 200);
  } catch (err) {
    console.error(err);
    return error(res, err.message || "Internal Server Error", 500);
  }
}

export async function index(req, res) {
  try {
    const data = await listTransactions();
    return success(res, data, "OK", 200);
  } catch (err) {
    console.error(err);
    return error(res, err.message || "Internal Server Error", 500);
  }
}
