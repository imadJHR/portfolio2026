import { services, budgets, windowsGroups } from "./quote-options"

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character])
const labelStyle = "margin:0 0 8px;color:#6c6c72;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;line-height:1.5"

export function buildQuoteEmail(data, { reference, date = new Date() }) {
  // The notification is for the studio; keep its labels in French, including for English enquiries.
  const serviceLabels = data.services.map((value) => services.find((service) => service.value === value).label)
  const budget = budgets.find((item) => item.value === data.budget)?.label
  const budgetLabel = data.budget ? budget : "À définir ensemble"
  const dateLabel = date.toLocaleString("fr-MA", { timeZone: "Africa/Casablanca", dateStyle: "long", timeStyle: "short" })
  const details = data.services.includes("logiciel-windows") ? windowsGroups.map((group) => ({
    label: group.fr,
    value: group.options.filter((option) => data[group.key].includes(option.value)).map((option) => option.fr).join(" · ") || "À définir ensemble",
  })) : []
  const row = (label, value) => `<tr><td style="padding:16px 0;border-bottom:1px solid #e2e2e6"><p style="${labelStyle}">${escapeHtml(label)}</p><p style="margin:0;color:#111113;font-size:16px;line-height:1.6;overflow-wrap:anywhere;word-break:break-word">${value}</p></td></tr>`
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>Nouvelle demande de devis — Nemsi Media</title>
<style>@media only screen and (max-width:480px){.email-pad{padding:24px!important}.email-title{font-size:36px!important}.email-button{display:block!important;text-align:center!important}}</style></head>
<body style="margin:0;padding:0;background:#f4f4f6;color:#111113;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%">
<div style="display:none;font-size:1px;max-height:0;overflow:hidden;opacity:0">${escapeHtml(data.name)} — ${escapeHtml(serviceLabels.join(", "))} — ${escapeHtml(budgetLabel)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f6"><tr><td align="center" style="padding:24px 12px">
<!--[if mso]><table role="presentation" width="640"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #e2e2e6">
<tr><td class="email-pad" style="padding:36px 40px 28px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td width="44" style="width:44px;background:#111113;color:#ffffff;font-size:30px;font-weight:700;text-align:center;line-height:44px">N<span style="color:#8b5cf6;font-size:14px">&#8226;</span></td><td style="padding-left:14px;color:#111113;font-size:12px;font-weight:700;letter-spacing:2px">NEMSI MEDIA</td></tr></table>
<div style="height:28px;line-height:28px">&nbsp;</div><div style="border-top:1px solid #111113;padding-top:20px">
<p style="${labelStyle};color:#5f22c9">NOUVEAU PROJET / DEMANDE DE DEVIS</p>
<h1 class="email-title" style="margin:18px 0;color:#111113;font-size:48px;font-weight:700;letter-spacing:-2px;line-height:1.04">Un nouveau projet.<br>À vous de jouer.</h1>
<p style="margin:0;color:#6c6c72;font-size:15px;line-height:1.7">Une demande vient d’arriver depuis le site. Voici les informations pour préparer votre premier échange.</p>
</div></td></tr>
<tr><td class="email-pad" style="padding:0 40px 32px">
<p style="${labelStyle}">01 / LE CONTACT</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
${row("Nom / entreprise", escapeHtml(data.name))}
${row("Email", `<a href="mailto:${encodeURIComponent(data.email)}" style="color:#5f22c9;text-decoration:underline">${escapeHtml(data.email)}</a>`)}
${row("Téléphone", `<a href="tel:${escapeHtml(data.phone.replace(/[^+\d]/g, ""))}" style="color:#111113;text-decoration:none">${escapeHtml(data.phone)}</a>`)}
</table></td></tr>
<tr><td class="email-pad" style="padding:0 40px 32px">
<p style="${labelStyle}">02 / LE PROJET</p>
<p style="${labelStyle};margin-top:20px">Services souhaités</p>
<div style="line-height:2.2">${serviceLabels.map((label) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 10px;border:1px solid #e2e2e6;color:#111113;font-size:12px;line-height:1.6">${escapeHtml(label)}</span>`).join("")}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${details.map((detail) => row(detail.label, escapeHtml(detail.value))).join("")}
${row("Description du besoin", escapeHtml(data.need).replace(/\r?\n/g, "<br>"))}</table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;background:#f5f1fc;border-left:3px solid #5f22c9"><tr><td style="padding:20px"><p style="${labelStyle};color:#5f22c9">Budget estimé</p><p style="margin:0;color:#111113;font-size:24px;font-weight:700;line-height:1.3">${escapeHtml(budgetLabel)}</p></td></tr></table>
</td></tr>
<tr><td class="email-pad" style="padding:0 40px 36px"><a class="email-button" href="mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent("Votre projet avec Nemsi Media — " + reference)}" style="display:inline-block;padding:16px 24px;background:#5f22c9;border:1px solid #5f22c9;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;line-height:1.4;mso-padding-alt:16px 24px">Répondre au client &#8599;</a></td></tr>
<tr><td class="email-pad" style="padding:24px 40px;border-top:1px solid #e2e2e6"><p style="margin:0 0 12px;color:#111113;font-size:22px;font-weight:700;letter-spacing:-.8px;line-height:1.3">Digital. Clair. Marocain.</p><p style="margin:0;color:#6c6c72;font-size:11px;line-height:1.8">Référence : ${escapeHtml(reference)}<br>${escapeHtml(dateLabel)} · Casablanca, Maroc<br>Langue du formulaire : ${data.language === "en" ? "anglais" : "français"}<br><a href="https://www.nemsimedia.ma" style="color:#6c6c72;text-decoration:underline">nemsimedia.ma</a></p></td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`
  const text = [
    "NEMSI MEDIA — Nouvelle demande de devis", `Référence : ${reference}`, dateLabel, "",
    `Nom : ${data.name}`, `Email : ${data.email}`, `Téléphone : ${data.phone}`, "",
    `Services : ${serviceLabels.join(", ")}`, ...details.map((detail) => `${detail.label} : ${detail.value}`),
    `Budget : ${budgetLabel}`, "", "Description du besoin :", data.need, "",
    `Langue du formulaire : ${data.language === "en" ? "anglais" : "français"}`, "https://www.nemsimedia.ma",
  ].join("\n")
  return { subject: `[Devis ${reference}] ${data.name}`, html, text }
}
