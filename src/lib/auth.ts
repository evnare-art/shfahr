// Server-only authorization helpers (internal, not client-callable server actions)

import { getCurrentUser } from '@/lib/session';

/**
 * Vérifie que l'utilisateur courant est authentifié et a le rôle ADMIN.
 * Lance une erreur si non autorisé — à utiliser dans toutes les server actions admin.
 *
 * @returns L'utilisateur Prisma vérifié
 * @throws Error si non authentifié ou non admin
 */
export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized: You must be logged in.');
  }

  if (user.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required.');
  }

  return user;
}

/**
 * Vérifie que l'utilisateur courant est authentifié (n'importe quel rôle).
 *
 * @returns L'utilisateur Prisma vérifié
 * @throws Error si non authentifié
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized: You must be logged in.');
  }

  return user;
}
