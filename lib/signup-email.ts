/**
 * Send the B2B signup verification code via Resend.
 * Copy matches Tenify-app Confirm signup / Magic Link OTP templates.
 */

const FROM =
  process.env.SIGNUP_OTP_FROM ??
  process.env.SMTP_FROM_EMAIL ??
  "Tenify <noreply@auth.tenify.ae>";

export async function sendSignupOtpEmail(
  to: string,
  code: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "Email is not configured." };
  }

  const html = `<h2>Your Tenify code</h2>
<p>Enter this code to continue signing up for Tenify for business:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p>
<p>This code expires in 15 minutes. If you didn't request it, you can ignore this email.</p>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        subject: "Your Tenify code",
        html,
      }),
    });

    if (!response.ok) {
      return { ok: false, error: "Could not send the code." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not send the code." };
  }
}
