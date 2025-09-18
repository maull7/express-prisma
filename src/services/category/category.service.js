import { prisma } from "../../../config/prisma.js";
import { slugify } from "../../utils/slug.js";

export const findAll = async () => {
  return prisma.category.findMany()
}

export const store = async ({ name }) => {
  const base = slugify(name);
  let slug = base;
  let counter = 1;

  // cek apakah slug sudah ada di DB
  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${base}-${counter}`;
    counter++;
  }

  return prisma.category.create({
    data: { name, slug },
  });
};

export const show = async (id) => {
  return prisma.category.findUnique({
    where: { id: Number(id) },
  });
};

export const update = async (id, { name }) => {
   const base = slugify(name);
  let slug = base;
  let counter = 1;

  // cek apakah slug sudah ada di DB
  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${base}-${counter}`;
    counter++;
  }

  return prisma.category.update({
    where: { id: Number(id) },
    data: { name, slug },
  });
};

export const remove = async (id) => {
  return prisma.category.delete({
    where: { id: Number(id) },
  });
};
