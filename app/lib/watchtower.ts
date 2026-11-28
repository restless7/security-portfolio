/**
 * Forwards inbound contact & lead events from sentineldev.me to APEX Watchtower
 * (https://www.apexaisolutions.dev/api/operations/watchtower-intake) for unified CRM,
 * Event Bus, AuditLog, and Telegram Alert visibility.
 */
export async function forwardToApexWatchtower(payload: {
  sourceSite?: string
  ticketId?: string
  name: string
  email: string
  company?: string
  subject: string
  message: string
  clientIp?: string
}): Promise<void> {
  const secret = process.env.APEX_INTERNAL_SERVICE_SECRET?.trim()
  if (!secret) {
    return
  }

  const endpoint =
    process.env.APEX_WATCHTOWER_URL?.trim() ||
    'https://www.apexaisolutions.dev/api/operations/watchtower-intake'

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4500)

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-apex-service-secret': secret,
      },
      body: JSON.stringify({
        sourceSite: payload.sourceSite || 'sentineldev.me',
        ticketId: payload.ticketId,
        name: payload.name,
        email: payload.email,
        company: payload.company,
        subject: payload.subject,
        message: payload.message,
        clientIp: payload.clientIp,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      console.warn('[WatchtowerForwarder] Non-OK response:', res.status)
    }
  } catch (err) {
    console.warn(
      '[WatchtowerForwarder] Non-blocking forward failed:',
      err instanceof Error ? err.message : 'Unknown error'
    )
  } finally {
    clearTimeout(timeout)
  }
}
