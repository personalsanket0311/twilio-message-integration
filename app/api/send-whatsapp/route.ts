import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
);

interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, message }: FormData = await req.json();

    // 1. Notify the business owner
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: process.env.OWNER_WHATSAPP!,
      body: `📋 New Form Submission!\n\n👤 Name: ${name}\n📧 Email: ${email}\n📱 Phone: ${phone}\n💬 Message: ${message}`,
    });

    // 2. Send confirmation to the user
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: `whatsapp:${phone}`,
      body: `Hi ${name}! ✅ We received your message and will get back to you shortly!\n\nThank you for reaching out! 🙏`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    const error = err as Error;
    console.error("Twilio error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}