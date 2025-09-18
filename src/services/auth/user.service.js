import {prisma} from '../../../config/prisma.js';

export async function findUserByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

export async function createUser({ email, name, passwordHash }) {
  return prisma.user.create({
    data: { email, name, password: passwordHash }
  });
}
