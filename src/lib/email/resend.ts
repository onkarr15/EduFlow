/**
 * Lightweight server-only Resend email sender for Study Circle invitations.
 * Never exposes RESEND_API_KEY to the browser.
 */
export async function sendInvitationEmail(params: {
  to: string;
  subject: string;
  inviteUrl: string;
  inviterName: string;
  contextLabel: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      sent: false,
      reason: "RESEND_API_KEY not configured; share the invite link directly.",
    };
  }

  const from =
    process.env.RESEND_FROM_EMAIL || "EduFlow <onboarding@resend.dev>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
            <h2 style="color: #3730a3;">You're invited to ${params.contextLabel} on EduFlow</h2>
            <p style="color: #334155;">${params.inviterName} invited you to connect and stay accountable on EduFlow.</p>
            <p style="margin: 24px 0;">
              <a href="${params.inviteUrl}" style="background: #3730a3; color: #fff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                Accept Invitation
              </a>
            </p>
            <p style="color: #64748b; font-size: 12px;">This link expires in 7 days.</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      return { sent: false, reason: "Email provider rejected the request." };
    }

    return { sent: true };
  } catch {
    return { sent: false, reason: "Failed to reach email provider." };
  }
}
