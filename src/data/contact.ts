// Contatos profissionais exibidos no site e usados pelo formulário de orçamento.
export const contact = {
  email: "franciscosmwork@outlook.com",
  phoneDisplay: "+55 (51) 99746-5222",
  phoneE164: "+5551997465222",
};

export const contactLinks = {
  email: `mailto:${contact.email}`,
  phone: `tel:${contact.phoneE164}`,
  whatsapp: `https://wa.me/${contact.phoneE164.slice(1)}`,
};

export function whatsappUrl(text: string) {
  return `${contactLinks.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function emailUrl(subject: string, body: string) {
  return `${contactLinks.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
