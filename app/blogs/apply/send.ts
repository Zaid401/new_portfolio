"use server";
import { allowed, database } from "@/lib/db";
export async function apply(_: string, data: FormData) {
  const [name, email, pitch, sample] = ["name", "email", "pitch", "sample"].map(
    (k) => String(data.get(k) || "").trim(),
  );
  if (
    !name ||
    name.length > 100 ||
    !/^\S+@[^@\s]+\.\S+$/.test(email) ||
    email.length > 254 ||
    !pitch ||
    pitch.length > 4000 ||
    sample.length > 500 ||
    (sample && !/^https?:\/\//i.test(sample))
  )
    return "Check your details and include your story idea.";
  try {
    if (!(await allowed("writer", 5)))
      return "Please wait ten minutes before applying again.";
    await (
      await database()
    ).execute({
      sql: "INSERT INTO enquiries(created,name,email,phone,company,subject,message) VALUES(?,?,?,'','','Writer application',?)",
      args: [
        Date.now(),
        name,
        email,
        pitch + (sample ? "\n\nWriting sample · " + sample : ""),
      ],
    });
    return "sent";
  } catch {
    return "Couldn’t save your application. Please try again.";
  }
}
