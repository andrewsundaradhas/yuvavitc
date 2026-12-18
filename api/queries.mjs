import { Resend } from "resend";

// D-042: the Resend key lives in Vercel → Project → Settings → Environment Variables as RESEND_API_KEY
// (locally: .env.local). Never commit it: a key pushed to GitHub was revoked within the hour (secret scanning).
// It must be a key from the Resend account registered on yuvavitc@gmail.com — the onboarding@resend.dev sender
// can only deliver to the address that owns the Resend account.

export default async function handler(req, res) {
  // Allow only POST requests
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  try {
    const { message, email, website } = req.body || {};

    // Honeypot spam protection
    if (website) {
      return res.status(200).json({ success: true });
    }

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 600
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message",
      });
    }

    // Validate optional email
    if (
      email &&
      (typeof email !== "string" ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not set (Vercel → Settings → Environment Variables)");
    }
    const resend = new Resend(process.env.RESEND_API_KEY);

    // Subjects are plain text in every mail app (no bold possible), so keep it short and scannable:
    // "Website Query: <first words of the message>". Newlines are stripped so the header stays one line.
    const body = message.trim();
    const oneLine = body.replace(/\s+/g, " ");
    const preview = oneLine.length > 60 ? `${oneLine.slice(0, 57).trimEnd()}…` : oneLine;
    const subject = `Website Query: ${preview}`;

    const received = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
    });
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const from = email
      ? `<a href="mailto:${esc(email)}" style="color:#c03f13">${esc(email)}</a>`
      : "Not provided";

    const { data, error } = await resend.emails.send({
      from: "YUVA Website <onboarding@resend.dev>",
      to: ["yuvavitc@gmail.com"],
      replyTo: email || undefined,
      subject,
      html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1d1d1b;max-width:560px">
  <h1 style="font-size:22px;font-weight:bold;margin:0 0 4px">Website Query</h1>
  <p style="margin:0 0 20px;color:#55504b">YUVA VIT Chennai website · ${esc(received)} IST</p>
  <p style="margin:0 0 6px"><strong>From:</strong> ${from}</p>
  <p style="margin:16px 0 6px"><strong>Message:</strong></p>
  <div style="white-space:pre-wrap;border-left:3px solid #c03f13;padding:8px 12px;background:#f4f1ee">${esc(body)}</div>
  <p style="margin:20px 0 0;color:#55504b;font-size:13px">${email ? "Reply to this email to answer them directly." : "No reply address was given."}</p>
</div>`,
      text: `WEBSITE QUERY
YUVA VIT Chennai website · ${received} IST

From: ${email || "Not provided"}

Message:
${body}

${email ? "Reply to this email to answer them directly." : "No reply address was given."}`,
    });

    if (error) {
      console.error("Resend error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to send email",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Query sent successfully",
      id: data.id,
    });

  } catch (error) {
    console.error("API error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}
