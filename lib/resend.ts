import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

const from = process.env.RESEND_FROM_EMAIL ?? "Planner <onboarding@resend.dev>"

/**
 * Send a reminder email via Resend. Returns `{ data }` on success or
 * `{ error }` on failure — callers use `void` since email is best-effort and
 * should never block creating the in-app notification.
 */
export async function sendReminderEmail(params: {
  to: string
  subject: string
  body: string
}) {
  const { to, subject, body } = params
  if (!process.env.RESEND_API_KEY) {
    const error = "RESEND_API_KEY is not configured"
    console.error("[Resend] ", error)
    return { error }
  }

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html: body,
    })
    if (error) {
      console.error("[Resend] ", error)
      return { error }
    }
    return { data }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error"
    console.error("[Resend] ", message)
    return { error: message }
  }
}
