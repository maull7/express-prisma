// src/services/product/product.service.js
import { prisma } from "../../../config/prisma.js";
import { slugify } from "../../utils/slug.js";
import { Prisma } from "@prisma/client";
/** Helper: buat slug unik, opsional exclude id sendiri (saat update) */
async function uniqueSlugForProduct(base, excludeId = null) {
  let slug = base;
  let counter = 1;

  // selama ada product dengan slug sama
  // kalau ketemu record sendiri (excludeId), masih dianggap tersedia
  /* eslint-disable no-constant-condition */
  while (true) {
    const found = await prisma.product.findUnique({ where: { slug } });
    if (!found || (excludeId && found.id === excludeId)) break;
    slug = `${base}-${counter}`;
    counter++;
  }

  return slug;
}

export async function findAll() {
  return prisma.product.findMany({
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

export async function store({ name, categoryId,price,image,stock }) {
  // pastikan input valid
  if (!name) throw new Error("name wajib diisi");
  if (!categoryId) throw new Error("categoryId wajib diisi");

  const base = slugify(name);
  const slug = await uniqueSlugForProduct(base);

  return prisma.product.create({
    data: {
      name,
      slug,
      categoryId: Number(categoryId),
      price: new Prisma.Decimal(String(price)), // aman untuk Decimal
      stock: Number(stock),                     // <-- KUNCI: ubah ke Int
      image: image ?? null,
    },
    include: { category: true },
  });
}

export async function show(id) {
  return prisma.product.findUnique({
    where: { id: Number(id) },
    include: { category: true },
  });
}

export async function remove(id) {
  return prisma.product.delete({
    where: { id: Number(id) },
  });
}

export async function update(id, { name, categoryId,price,stock,image }) {
  const productId = Number(id);

  // siapkan payload data yang diubah

  const base = slugify(name);
  const slug = await uniqueSlugForProduct(base);
  if (typeof categoryId !== "undefined") {
    categoryId = Number(categoryId);
  }

  return prisma.product.update({
    where: { id: productId },
    data : {
      name,
      slug,
      categoryId: Number(categoryId),
      price: new Prisma.Decimal(String(price)), // aman untuk Decimal
      stock: Number(stock),                     // <-- KUNCI: ubah ke Int
      image: image ?? null,
    },
    include: { category: true },
  });
}
