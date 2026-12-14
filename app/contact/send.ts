"use server";
import { allowed, database } from "@/lib/db";
export async function send(_: string, form: FormData) {
  const keys = ["name", "email", "phone", "company", "subject", "message"];
  const fields = keys.map((key) => String(form.get(key) ?? "").trim());
  const [name, email, phone, , subject, message] = fields;
  if (
    !name ||
    !subject ||
    !message ||
    (email && !/^\S+@[^@\s]+\.\S+$/.test(email)) ||
    !/^\+?[\d(). -]+$/.test(phone) ||
    !/^\d{7,15}$/.test(phone.replace(/\D/g, "")) ||
    fields.some((s, i) => s.length > [100, 254, 32, 120, 150, 4000][i])
  )
    return "Check your contact details and include a short project brief.";
  try {
    if (!(await allowed("contact", 6)))
      return "Please wait ten minutes before sending another enquiry.";
    const db = await database();
    await db.execute({
      sql: "INSERT INTO enquiries(created,name,email,phone,company,subject,message) VALUES(?,?,?,?,?,?,?)",
      args: [Date.now(), ...fields],
    });
    return "sent";
  } catch {
    return "I couldn’t save your enquiry. Please try again or email me directly.";
  }
}
