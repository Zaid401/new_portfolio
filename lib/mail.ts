import "server-only";

type Mail = { to: string; subject: string; text: string; html: string };

/**
 * Sends through Resend's HTTP API when RESEND_API_KEY and MAIL_FROM are set.
 * In local development without them, the message is printed to the server
 * console instead so the links can still be tested.
 */
export async function sendMail(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        "\n[mail] (dev, not sent) to: " +
          mail.to +
          "\n" +
          mail.subject +
          "\n" +
          mail.text +
          "\n",
      );
      return true;
    }
    console.error("[mail] RESEND_API_KEY / MAIL_FROM are not configured");
    return false;
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...mail, from, to: [mail.to] }),
    });
    if (!r.ok) console.error("[mail] Resend error", r.status, await r.text());
    return r.ok;
  } catch (error) {
    console.error("[mail] send failed", error);
    return false;
  }
}

const escape = (s: string) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

/** A plain, single-button transactional email. */
export function linkMail(
  to: string,
  subject: string,
  intro: string,
  label: string,
  url: string,
  footer: string,
): Mail {
  return {
    to,
    subject,
    text: intro + "\n\n" + label + ": " + url + "\n\n" + footer,
    html:
      '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#1a1a1a;line-height:1.6">' +
      "<p>" +
      escape(intro) +
      "</p>" +
      '<p style="margin:28px 0"><a href="' +
      escape(url) +
      '" style="background:#ff4d12;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600">' +
      escape(label) +
      "</a></p>" +
      '<p style="font-size:13px;color:#666">' +
      escape(footer) +
      "<br>Or paste this link into your browser:<br>" +
      escape(url) +
      "</p></div>",
  };
}
