// src/services/transaction/transaction.service.js
import { prisma } from "../../../config/prisma.js";
import { Prisma } from "@prisma/client";

/**
 * items: Array<{ productId: number, quantity: number, price?: string|number }>
 * price optional → kalau kosong pakai product.price
 */
export async function createTransaction({ noTrx, userId, items }) {
  if (!noTrx?.trim()) throw new Error("noTrx wajib diisi");
  if (!userId?.trim()) throw new Error("userId wajib diisi");
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("items wajib berupa array dan tidak boleh kosong");
  }

  // Jalankan atomically
  return prisma.$transaction(async (tx) => {
    // (Opsional) validasi user ada
    const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new Error("User tidak ditemukan");

    // Tarik produk yang dibutuhkan sekaligus
    const productIds = items.map((it) => Number(it.productId));
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, price: true, stock: true },
    });

    // Map biar cepat lookup
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Validasi masing-masing item & siapkan detail
    let subtotal = new Prisma.Decimal(0);
    const detailsPayload = [];

    for (const raw of items) {
      const productId = Number(raw.productId);
      const qty = Number(raw.quantity);

      if (!productId || Number.isNaN(productId)) throw new Error("productId harus angka");
      if (!qty || Number.isNaN(qty) || qty <= 0) throw new Error("quantity harus angka > 0");

      const prod = productMap.get(productId);
      if (!prod) throw new Error(`Product ${productId} tidak ditemukan`);

      if (prod.stock < qty) {
        throw new Error(`Stok product ${productId} tidak cukup (stok: ${prod.stock}, butuh: ${qty})`);
      }

      // harga yang dipakai untuk detail (frozen)
      const priceDecimal = raw.price != null
        ? new Prisma.Decimal(String(raw.price).replace(/\./g, "").replace(/,/g, "."))
        : new Prisma.Decimal(prod.price); // pakai harga produk saat ini

      const lineTotal = priceDecimal.mul(qty);
      subtotal = subtotal.add(lineTotal);

      detailsPayload.push({
        productId,
        quantity: qty,
        price: priceDecimal, // Decimal
      });
    }

    // Buat header transaksi
    const trx = await tx.transaction.create({
      data: {
        noTrx,
        userId,
        subtotal,
        total: subtotal, // sementara samakan
      },
    });

    // Insert details (gunakan createMany)
    await tx.transactionDetail.createMany({
      data: detailsPayload.map((d) => ({
        transactionId: trx.id,
        productId: d.productId,
        quantity: d.quantity,
        price: d.price,
      })),
    });

    // Update stok (decrement)
    // (bisa di-batch dengan updateMany, tapi perlu loop untuk nilai decrement per-product)
    for (const d of detailsPayload) {
      await tx.product.update({
        where: { id: d.productId },
        data: { stock: { decrement: d.quantity } },
      });
    }

    // Kembalikan transaksi lengkap
    const full = await tx.transaction.findUnique({
      where: { id: trx.id },
      include: {
        user: {
          select: {
          id: true,
          email : true
        }
        },
        details: {
          include: { product: true },
          orderBy: { id: "asc" },
        },
      },
    });

    return full;
  });
}

export async function getTransactionById(id) {
  const trxId = Number(id);
  if (!trxId) throw new Error("id tidak valid");
  return prisma.transaction.findUnique({
    where: { id: trxId },
    include: {
     user: {
          select: {
          id: true,
          email : true
        }
        },
      details: { include: { product: true }, orderBy: { id: "asc" } },
    },
  });
}

export async function listTransactions() {
  return prisma.transaction.findMany({
    orderBy: { id: "desc" },
    include: {
     user: {
          select: {
          id: true,
          email : true
        }
        },
      details: { include: { product: true } },
    },
  });
}
