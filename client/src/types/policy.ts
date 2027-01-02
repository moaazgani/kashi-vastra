export interface PolicyContact {
  instagram: string
  whatsapp: string
  email: string
  phone: string
  business: string
  grievance: string
}

export interface PolicySection {
  title: string
  paragraphs: string[]
}

export interface PolicyPageData {
  eyebrow: string
  title: string
  intro: string
  lastUpdated: string
  sections: PolicySection[]
}
