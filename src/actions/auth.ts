'use server';

import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { getLocale } from 'next-intl/server';
import { normalizeLocale, type AppLocale } from '@/lib/i18nRouting';
import { SITE_URL } from '@/lib/site';
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from '@/lib/session';

async function resolveAuthLocale(formData?: FormData): Promise<AppLocale> {
  const explicit = String(formData?.get('locale') || '').trim();
  if (explicit === 'fr' || explicit === 'de') {
    return explicit;
  }
  try {
    return normalizeLocale(await getLocale());
  } catch {
    return 'fr';
  }
}

export async function loginUser(formData: FormData) {
  const locale = await resolveAuthLocale(formData);
  const ip = await getClientIp();
  const rl = await checkRateLimit(`login_${ip}`, 5, 300); // 5 attempts per 5 mins
  if (!rl.success) {
    return {
      error:
        locale === 'de'
          ? 'Zu viele Anmeldeversuche. Bitte warten Sie 5 Minuten.'
          : 'Trop de tentatives de connexion. Veuillez patienter 5 minutes.',
    };
  }

  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return {
      error:
        locale === 'de'
          ? 'E-Mail-Adresse und Passwort sind erforderlich.'
          : "L'email et le mot de passe sont requis.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return {
      error:
        locale === 'de'
          ? 'Ungültige Anmeldedaten.'
          : 'Identifiants incorrects.',
    };
  }

  if (!user.emailConfirmed && user.role !== 'ADMIN') {
    return {
      error:
        locale === 'de'
          ? 'Ihre E-Mail-Adresse wurde noch nicht bestätigt. Bitte klicken Sie auf den Bestätigungslink in Ihrem Postfach.'
          : 'Votre adresse e-mail n’a pas encore été confirmée. Veuillez cliquer sur le lien reçu par e-mail.',
    };
  }

  await createSession(user.id);

  revalidatePath('/', 'layout');
  return { success: true };
}

export async function registerUser(formData: FormData) {
  const locale = await resolveAuthLocale(formData);
  const ip = await getClientIp();
  const rl = await checkRateLimit(`register_${ip}`, 5, 1800); // 5 registrations per 30 mins
  if (!rl.success) {
    return {
      error:
        locale === 'de'
          ? 'Zu viele Registrierungsversuche. Bitte versuchen Sie es später erneut.'
          : 'Trop de tentatives d’inscription. Veuillez patienter avant de réessayer.',
    };
  }

  const username = String(formData.get('username') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password || !username) {
    return {
      error:
        locale === 'de'
          ? 'Alle Felder sind erforderlich.'
          : 'Tous les champs sont requis.',
    };
  }

  if (password.length < 8) {
    return {
      error:
        locale === 'de'
          ? 'Das Passwort muss mindestens 8 Zeichen lang sein.'
          : 'Le mot de passe doit comporter au moins 8 caractères.',
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 254) {
    return {
      error:
        locale === 'de'
          ? 'Bitte geben Sie eine gültige E-Mail-Adresse an.'
          : 'Veuillez saisir une adresse e-mail valide.',
    };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser && (existingUser.passwordHash || existingUser.role === 'ADMIN')) {
    return {
      error:
        locale === 'de'
          ? 'Mit dieser E-Mail-Adresse existiert bereits ein Konto oder die Angaben sind ungültig.'
          : 'Un compte existe déjà avec cette adresse e-mail ou les données sont invalides.',
    };
  }

  const passwordHash = hashPassword(password);

  // If a guest user row already exists (from a prior guest checkout), upgrade it in place so prior orders stay linked
  const createdUser = existingUser
    ? await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          passwordHash,
          username,
          displayName: existingUser.displayName || username,
          emailConfirmed: false,
          emailConfirmedAt: null,
        },
      })
    : await prisma.user.create({
        data: {
          email,
          passwordHash,
          username,
          displayName: username,
          emailConfirmed: false,
          role: 'CUSTOMER',
        },
      });

  // Send branded bilingual confirmation email over HAM BIKE SMTP
  const secret =
    process.env.AUTH_CONFIRM_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEWSLETTER_SECRET ||
    process.env.DATABASE_URL ||
    'fallback-auth-key';
  const expiry = Date.now() + 24 * 60 * 60 * 1000;
  const payload = `${createdUser.id}|${email}|${expiry}|${locale}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  const token = Buffer.from(`${payload}|${signature}`).toString('base64url');
  const confirmUrl = `${SITE_URL}/api/auth/confirm?token=${encodeURIComponent(token)}`;

  try {
    const { sendAccountConfirmationEmail } = await import('@/lib/mailer');
    await sendAccountConfirmationEmail(email, username, confirmUrl, locale);
  } catch (mailErr) {
    console.error('[Register] Failed to send confirmation email:', mailErr);
  }

  revalidatePath('/', 'layout');

  return {
    success: true,
    message:
      locale === 'de'
        ? 'Registrierung erfolgreich! Bitte prüfen Sie Ihre E-Mails, um Ihr Konto vor der Anmeldung zu bestätigen.'
        : 'Inscription réussie ! Veuillez vérifier vos e-mails pour confirmer votre compte avant de vous connecter.',
  };
}

export async function logoutUser() {
  await destroySession(true);
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function setupAdmin(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit(`setup_admin_${ip}`, 3, 3600); // 3 attempts per hour
  if (!rl.success) {
    return { error: 'Trop de tentatives de configuration. Accès restreint.' };
  }

  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: 'Tous les champs sont requis.' };
  }

  if (password.length < 12) {
    return { error: 'Le mot de passe administrateur doit comporter au moins 12 caractères.' };
  }

  // Atomically check that there is no existing admin
  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
  if (adminCount > 0) {
    return { error: "Un administrateur existe déjà. L'initialisation est verrouillée." };
  }

  const passwordHash = hashPassword(password);
  const now = new Date();

  const adminUser = await prisma.user.upsert({
    where: { email },
    update: {
      role: 'ADMIN',
      passwordHash,
      username: 'Admin',
      displayName: 'Admin',
      emailConfirmed: true,
      emailConfirmedAt: now,
    },
    create: {
      email,
      passwordHash,
      username: 'Admin',
      displayName: 'Admin',
      emailConfirmed: true,
      emailConfirmedAt: now,
      role: 'ADMIN',
    },
  });

  await createSession(adminUser.id);

  revalidatePath('/', 'layout');
  return { success: true };
}

export async function loginAdmin(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit(`login_admin_${ip}`, 5, 900); // 5 attempts per 15 mins
  if (!rl.success) {
    return { error: 'Trop de tentatives de connexion administrateur. Accès temporairement suspendu.' };
  }

  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: "L'email et le mot de passe sont requis." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return { error: 'Identifiants incorrects.' };
  }

  if (user.role !== 'ADMIN') {
    return { error: 'Accès refusé. Vous n’êtes pas administrateur.' };
  }

  await createSession(user.id);

  revalidatePath('/admin', 'layout');
  return { success: true };
}

export async function getUserRole() {
  try {
    const user = await getCurrentUser();
    if (user) return user.role;
  } catch (e) {
    console.error('Error fetching user role', e);
  }
  return null;
}
