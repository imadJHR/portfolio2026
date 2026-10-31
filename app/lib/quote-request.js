import { services, budgets, windowsGroups } from "./quote-options"

function selection(value, options, required = false) {
  if (!Array.isArray(value) || value.length > options.length) return null
  const allowed = new Set(options.map((option) => option.value))
  if (value.some((item) => typeof item !== "string" || !allowed.has(item))) return null
  const unique = [...new Set(value)]
  return required && !unique.length ? null : unique
}

export function validateQuote(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null
  const text = (key, max) => typeof input[key] === "string" && input[key].length <= max ? input[key].trim() : ""
  const name = text("name", 120)
  const email = text("email", 254)
  const phone = text("phone", 40)
  const need = text("need", 6000)
  if (name.length < 2 || /[\r\n\x00]/.test(name)) return null
  if (!/^[^\s<>@,;:]+@[^\s<>@,;:]+\.[^\s<>@,;:]+$/.test(email)) return null
  if (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 7) return null
  if (need.length < 10 || /\x00/.test(need)) return null
  if (!["fr", "en"].includes(input.language)) return null
  const selectedServices = selection(input.services, services, true)
  if (!selectedServices) return null
  const budget = typeof input.budget === "string" ? input.budget : ""
  if (!budgets.some((option) => option.value === budget)) return null
  const data = { name, email, phone, need, language: input.language, services: selectedServices, budget, softwareTypes: [], softwareFeatures: [] }
  if (selectedServices.includes("logiciel-windows")) {
    for (const group of windowsGroups) {
      const values = selection(input[group.key] ?? [], group.options, group.key === "softwareTypes")
      if (!values) return null
      data[group.key] = values
    }
  }
  return data
}
