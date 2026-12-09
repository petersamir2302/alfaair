import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@/lib/supabase/server';

const COMPANY_EMAIL = 'alfa.air.condition.1995@gmail.com';

type IncomingItem = {
  productId?: string | null;
  productName?: string;
  productNameAr?: string;
  productNameEn?: string;
  quantity: number | string;
};

type OrderLine = {
  productId: string | null;
  nameAr: string;
  nameEn: string;
  quantity: number;
  orderId: string | null;
};

const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/**
 * Accepts either one product (productId, productName, quantity, ...) or a whole cart (items: [...]).
 * A cart is saved as one row per product but sends ONE email to the company and ONE to the customer,
 * one after the other, so Gmail never gets several logins at the same moment.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, notes } = body;

    const rawItems: IncomingItem[] = Array.isArray(body.items) && body.items.length > 0
      ? body.items
      : [{ productId: body.productId, productName: body.productName, productNameAr: body.productNameAr, productNameEn: body.productNameEn, quantity: body.quantity }];

    if (!name || !phone || !email || rawItems.some((i) => !(i.productName || i.productNameAr) || !i.quantity)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = await createClient();
    const lines: OrderLine[] = [];

    // 1) Check stock for every item before saving anything
    const stock = new Map<string, number>();
    for (const item of rawItems) {
      const qty = parseInt(String(item.quantity));
      let nameAr = item.productNameAr || item.productName || '';
      let nameEn = item.productNameEn || item.productName || '';
      if (item.productId) {
        const { data: product } = await supabase
          .from('products')
          .select('name_ar, name_en, inventory')
          .eq('id', item.productId)
          .single();
        if (product) {
          nameAr = product.name_ar;
          nameEn = product.name_en;
          const inv = product.inventory ?? 0;
          if (inv === 0) {
            return NextResponse.json({ error: `${nameAr}: Product is out of stock` }, { status: 400 });
          }
          if (qty > inv) {
            return NextResponse.json({ error: `${nameAr}: Only ${inv} items available in stock` }, { status: 400 });
          }
          stock.set(item.productId, inv);
        }
      }
      lines.push({ productId: item.productId || null, nameAr, nameEn, quantity: qty, orderId: null });
    }

    // 2) Save every line (the order is never lost, even if email fails)
    for (const line of lines) {
      const { data: order, error: dbError } = await supabase
        .from('orders')
        .insert({
          product_id: line.productId,
          product_name_ar: line.nameAr,
          product_name_en: line.nameEn,
          quantity: line.quantity,
          customer_name: name,
          customer_phone: phone,
          customer_email: email,
          notes: notes || null,
          email_sent: false,
        })
        .select()
        .single();
      if (dbError) console.error('[order] database error:', dbError);
      line.orderId = order?.id ?? null;
    }

    // 3) Emails: one for the company, one for the customer, sent one after the other
    const totalUnits = lines.reduce((s, l) => s + l.quantity, 0);
    const itemsText = lines.map((l) => `- ${l.nameAr} × ${l.quantity}`).join('\n');
    const itemsHtml = lines.map((l) => `<li><strong>${esc(l.nameAr)}</strong> × ${l.quantity}</li>`).join('');
    const waLink = `https://wa.me/${String(phone).replace(/\D/g, '').replace(/^0/, '20')}`;

    const smtpUser = process.env.SMTP_USER || COMPANY_EMAIL;
    const smtpPass = process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD;

    let companyEmailSent = false;
    let emailErrorMsg: string | null = null;

    if (!smtpPass) {
      emailErrorMsg = 'SMTP_PASSWORD / GMAIL_APP_PASSWORD is not set on the server';
      console.error('[order] ' + emailErrorMsg);
    } else {
      const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: smtpUser, pass: smtpPass } });

      try {
        await transporter.sendMail({
          from: `"Alfa Air Website" <${smtpUser}>`,
          to: COMPANY_EMAIL,
          replyTo: email,
          subject: `🛒 طلب جديد: ${totalUnits} تكييف - ${name} - ${phone}`,
          text: `طلب جديد من الموقع\n\n${itemsText}\n\nالإجمالي: ${totalUnits} قطعة\n\nالعميل: ${name}\nالموبايل: ${phone}\nواتساب: ${waLink}\nالإيميل: ${email}\n${notes ? `\nملاحظات:\n${notes}\n` : ''}`,
          html: `<div dir="rtl" style="font-family:Arial,sans-serif">
            <h2>🛒 طلب جديد من الموقع</h2>
            <ul>${itemsHtml}</ul>
            <p><strong>الإجمالي:</strong> ${totalUnits} قطعة</p>
            <h3>العميل</h3>
            <ul>
              <li><strong>الاسم:</strong> ${esc(name)}</li>
              <li><strong>الموبايل:</strong> ${esc(phone)} — <a href="${waLink}">كلمه واتساب</a></li>
              <li><strong>الإيميل:</strong> ${esc(email)}</li>
            </ul>
            ${notes ? `<h3>ملاحظات</h3><p>${esc(notes).replace(/\n/g, '<br>')}</p>` : ''}
          </div>`,
        });
        companyEmailSent = true;
      } catch (err) {
        emailErrorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[order] company email failed:', err);
      }

      // The customer's confirmation never decides whether the company was told
      try {
        await transporter.sendMail({
          from: `"Alfa Air ألفا إير" <${smtpUser}>`,
          to: email,
          subject: 'استلمنا طلبك - ألفا إير',
          text: `شكراً لطلبك من ألفا إير!\n\n${itemsText}\n\nهنكلمك قريب على ${phone} علشان نأكد التفاصيل.\n\nألفا إير`,
          html: `<div dir="rtl" style="font-family:Arial,sans-serif">
            <h2>شكراً لطلبك من ألفا إير!</h2>
            <p>استلمنا طلبك وهنكلمك قريب على ${esc(phone)} علشان نأكد التفاصيل.</p>
            <ul>${itemsHtml}</ul>
            <p><strong>فريق ألفا إير</strong></p>
          </div>`,
        });
      } catch (err) {
        console.error('[order] customer confirmation email failed:', err);
      }
    }

    // 4) Record email status, update stock
    for (const line of lines) {
      if (line.orderId) {
        const { error } = await supabase
          .from('orders')
          .update({ email_sent: companyEmailSent, email_error: emailErrorMsg })
          .eq('id', line.orderId);
        if (error) {
          // email_error column may not exist: still record email_sent
          await supabase.from('orders').update({ email_sent: companyEmailSent }).eq('id', line.orderId);
        }
      }
      if (line.productId && stock.has(line.productId)) {
        const newInventory = Math.max(0, (stock.get(line.productId) as number) - line.quantity);
        stock.set(line.productId, newInventory);
        await supabase.from('products').update({ inventory: newInventory }).eq('id', line.productId);
      }
    }

    return NextResponse.json({
      success: true,
      id: lines[0]?.orderId ?? null,
      emailSent: companyEmailSent,
      message: companyEmailSent
        ? 'Order sent successfully'
        : 'Order received and saved (email notification failed, but order is saved)',
    });
  } catch (error) {
    console.error('[order] error processing order:', error);
    return NextResponse.json({ error: 'Failed to process order' }, { status: 500 });
  }
}
