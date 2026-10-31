import nodemailer from "nodemailer"

export function getQuoteMailConfig() {
  const host = process.env.ZOHO_SMTP_HOST?.trim()
  const user = process.env.ZOHO_SMTP_USER?.trim()
  const pass = process.env.ZOHO_SMTP_PASSWORD
  const to = process.env.QUOTE_TO_EMAIL?.trim() || "contact@nemsimedia.ma"
  const port = Number(process.env.ZOHO_SMTP_PORT || "465")
  if (!host || !user || !pass || ![465, 587].includes(port)) return null
  return { host, user, pass, to, port }
}

export async function deliverQuoteEmail(config, email, replyTo) {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    requireTLS: true,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  })
  try {
    const result = await transport.sendMail({
      from: { name: "Nemsi Media · Devis", address: config.user },
      to: config.to,
      replyTo: { name: replyTo.name, address: replyTo.email },
      ...email,
    })
    if (!result.accepted?.length || result.rejected?.length) throw Object.assign(new Error("Recipient not accepted"), { code: "RECIPIENT_REJECTED" })
  } finally {
    transport.close()
  }
}
