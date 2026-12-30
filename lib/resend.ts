import { Resend } from "resend"

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Planner <onboarding@resend.dev>"

let resendClient: Resend | null = null

function getResend(): Resend | null {
  if (resendClient) return resendClient
  if (!process.env.RESEND_API_KEY) return null
  resendClient = new Resend(process.env.RESEND_API_KEY)
  return resendClient
}

export async function sendReminderEmail({
  to,
  subject,
  body,
}: {
  to: string
  subject: string
  body: string
}) {
  const resend = getResend()
  if (!resend) {
    console.warn("RESEND_API_KEY not set — email skipped")
    return { error: "no-api-key", data: null }
  }
  return resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject,
    html: body,
  })
}
