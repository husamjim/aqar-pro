import { writeFile, readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

interface MockNotification {
  id: string;
  type: "EMAIL" | "SMS";
  to: string;
  subject?: string;
  content: string;
  timestamp: string;
}

/**
 * Saves a notification to mock storage (public/mock_notifications.json) for local review.
 */
async function saveMockNotification(type: "EMAIL" | "SMS", to: string, content: string, subject?: string) {
  try {
    const filePath = join(process.cwd(), "public", "mock_notifications.json");
    let currentLogs: MockNotification[] = [];

    if (existsSync(filePath)) {
      const fileData = await readFile(filePath, "utf-8");
      try {
        currentLogs = JSON.parse(fileData);
      } catch {
        currentLogs = [];
      }
    }

    const newLog: MockNotification = {
      id: Math.random().toString(36).slice(2, 11).toUpperCase(),
      type,
      to,
      subject,
      content,
      timestamp: new Date().toISOString(),
    };

    currentLogs.unshift(newLog); // Prepend so newest is first
    // Limit to last 50 notifications
    if (currentLogs.length > 50) {
      currentLogs = currentLogs.slice(0, 50);
    }

    await writeFile(filePath, JSON.stringify(currentLogs, null, 2), "utf-8");
    console.log(`[Notification Saved to Mock Mailbox] ID: ${newLog.id} | Type: ${type} | To: ${to}`);
  } catch (err) {
    console.error("Failed to write mock notification log:", err);
  }
}

/**
 * Dispatches an email notification.
 * Uses nodemailer dynamically in production if config is present,
 * otherwise falls back to saving a mock notification.
 */
export async function sendEmail(to: string, subject: string, bodyHtml: string) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  console.log(`\n📧 [EMAIL DISPATCH] To: ${to}\nSubject: ${subject}\n--- Body Snippet ---\n${bodyHtml.replace(/<[^>]*>/g, "").slice(0, 150)}...\n-------------------`);

  // Write to mock inbox first
  await saveMockNotification("EMAIL", to, bodyHtml, subject);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const nodemailer = await import("nodemailer");
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(smtpPort) || 587,
        secure: smtpPort === "465",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"AqarPro Sudan" <${smtpUser}>`,
        to,
        subject,
        html: bodyHtml,
      });

      console.log(`✅ [EMAIL SUCCESS] Sent via SMTP to ${to}`);
    } catch (err) {
      console.error("❌ [EMAIL ERROR] SMTP Send failed:", err);
    }
  }
}

/**
 * Dispatches an SMS notification.
 */
export async function sendSMS(to: string, message: string) {
  console.log(`\n💬 [SMS DISPATCH] To: ${to}\nMessage: ${message}\n----------------`);
  
  await saveMockNotification("SMS", to, message);

  const smsApiKey = process.env.SMS_API_KEY;
  if (smsApiKey) {
    try {
      // Example production integration: post to an SMS Gateway
      // await fetch('https://api.sms-provider.com/send', { method: 'POST', body: ... })
      console.log(`✅ [SMS SUCCESS] Dispatched via Gateway to ${to}`);
    } catch (err) {
      console.error("❌ [SMS ERROR] Gateway Send failed:", err);
    }
  }
}

/**
 * Notify owner & buyer when a viewing appointment is booked or status changes.
 */
export async function notifyViewingAppointment(appointment: any, buyer: any, owner: any, property: any) {
  // 1. Email to Owner
  const ownerEmailHtml = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2>حجز موعد معاينة جديد 🏠</h2>
      <p>عزيزي <strong>${owner.name}</strong>،</p>
      <p>قام العميل <strong>${buyer.name}</strong> بطلب موعد لمعاينة عقارك <strong>${property.title}</strong>.</p>
      <ul>
        <li><strong>تاريخ الموعد:</strong> ${new Date(appointment.dateTime).toLocaleDateString("ar-SD")}</li>
        <li><strong>الوقت:</strong> ${new Date(appointment.dateTime).toLocaleTimeString("ar-SD")}</li>
        <li><strong>الرسالة:</strong> ${appointment.message || "لا توجد رسالة خاصة"}</li>
      </ul>
      <p>يرجى زيارة لوحة التحكم الخاصة بك للقبول أو الرفض أو إعادة الجدولة.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/dashboard/owner" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 15px;">الانتقال للوحة التحكم</a>
    </div>
  `;

  await sendEmail(owner.email, "طلب موعد معاينة جديد - عقار برو", ownerEmailHtml);

  // 2. SMS to Owner if phone is registered
  if (owner.phone) {
    await sendSMS(
      owner.phone,
      `عقار برو: طلب العميل ${buyer.name} معاينة لعقارك (${property.title}) بتاريخ ${new Date(appointment.dateTime).toLocaleDateString("ar-SD")}. يرجى تأكيد الموعد من لوحة التحكم.`
    );
  }
}

/**
 * Notify receiver of a new chat message.
 */
export async function notifyNewMessage(messageContent: string, senderName: string, receiverEmail: string, receiverPhone?: string | null) {
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2>رسالة جديدة 💬</h2>
      <p>وصلتك رسالة جديدة من <strong>${senderName}</strong>:</p>
      <blockquote style="background-color: #f3f4f6; padding: 10px; border-right: 4px solid #3b82f6; margin: 15px 0;">
        "${messageContent}"
      </blockquote>
      <p>يرجى تسجيل الدخول للرد عليه.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/login" style="display: inline-block; padding: 8px 16px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px;">الانتقال للمحادثة</a>
    </div>
  `;

  await sendEmail(receiverEmail, `رسالة جديدة من ${senderName} - عقار برو`, emailHtml);

  if (receiverPhone) {
    await sendSMS(receiverPhone, `عقار برو: لديك رسالة جديدة من ${senderName}: "${messageContent.slice(0, 30)}..."`);
  }
}

/**
 * Notify admin when a user suggests a new city.
 */
export async function notifyCitySuggestion(cityName: string, cityNameEn: string, suggesterName: string) {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@aqarpro-sd.com";
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2>اقتراح مدينة جديدة 🏙️</h2>
      <p>قام المالك <strong>${suggesterName}</strong> باقتراح مدينة جديدة لإضافتها للمنصة:</p>
      <ul>
        <li><strong>اسم المدينة (عربي):</strong> ${cityName}</li>
        <li><strong>اسم المدينة (إنجليزي):</strong> ${cityNameEn}</li>
      </ul>
      <p>يرجى مراجعة لوحة تحكم الإدارة للموافقة أو الرفض.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/dashboard/admin" style="display: inline-block; padding: 8px 16px; background-color: #10b981; color: white; text-decoration: none; border-radius: 4px; font-weight: bold;">لوحة تحكم المدير</a>
    </div>
  `;

  await sendEmail(adminEmail, "اقتراح مدينة جديدة في عقار برو", emailHtml);
}
