import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { normalizeLocale, type AppLocale } from '@/lib/i18nRouting';
import { SITE_URL } from '@/lib/site';
import {
  getAdminNotificationEmail,
  sendAccountWelcomeEmail,
  sendAdminNewAccountNotificationEmail,
} from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(`${SITE_URL}/fr/login?confirm_error=invalid`);
  }

  let locale: AppLocale = 'fr';

  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split('|');
    if (parts.length !== 5) {
      return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=invalid`);
    }

    const [userId, email, expiryStr, localeStr, signature] = parts;
    locale = normalizeLocale(localeStr);

    if (!userId || !email || !expiryStr || !signature) {
      return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=invalid`);
    }

    const expiry = parseInt(expiryStr, 10);
    if (!Number.isFinite(expiry) || Date.now() > expiry) {
      return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=expired`);
    }

    const secret =
      process.env.AUTH_CONFIRM_SECRET ||
      process.env.AUTH_SECRET ||
      process.env.NEWSLETTER_SECRET ||
      process.env.DATABASE_URL ||
      'fallback-auth-key';
    const payload = `${userId}|${email}|${expiryStr}|${locale}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const signatureBuffer = Buffer.from(signature, 'hex');

    if (
      expectedBuffer.length !== signatureBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
    ) {
      return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=invalid`);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=invalid`);
    }

    // Idempotent check: already confirmed -> do not re-send emails
    if (user.emailConfirmed || user.emailConfirmedAt) {
      return NextResponse.redirect(
        `${SITE_URL}/${locale}/login?already_confirmed=1`
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailConfirmed: true,
        emailConfirmedAt: new Date(),
      },
    });

    const username =
      String(user.username || user.displayName || '').trim() ||
      (locale === 'de' ? 'Kundin / Kunde' : 'Client(e)');
    const adminEmail = await getAdminNotificationEmail();

    await Promise.all([
      sendAccountWelcomeEmail(user.email, username, locale).catch(console.error),
      sendAdminNewAccountNotificationEmail({
        email: user.email,
        username,
        locale,
        adminEmail,
      }).catch(console.error),
    ]);

    return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirmed=1`);
  } catch (err) {
    console.error('[Auth Confirm] Unhandled error:', err);
    return NextResponse.redirect(`${SITE_URL}/${locale}/login?confirm_error=invalid`);
  }
}
