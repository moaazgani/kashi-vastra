import type { PolicyContact, PolicyPageData } from '../types/policy'

export const contact: PolicyContact = {
  instagram: 'https://instagram.com/Kashivastraa',
  whatsapp: '7905727698',
  email: 'kashi.vastraa@gmail.com',
  phone: '+91 79057 27698',
  business: 'Hanuman Fatak, Varanasi, Uttar Pradesh 221001, India',
  grievance: 'Inzemam',
}

export const terms: PolicyPageData = {
  eyebrow: 'Kashi Vastra',
  title: 'Terms',
  lastUpdated: '2 January 2027',
  intro:
    'These terms describe how orders are placed, paid for, cancelled and supported.',
  sections: [
    {
      title: 'Business Information',
      paragraphs: [
        `${contact.business}.`,
      ],
    },
    {
      title: 'Orders and Payment',
      paragraphs: [
        'We accept prepaid UPI payments only. Cash on delivery is not available.',
        'An order is confirmed only after payment verification and a call from us.',
        'Prices are stated in Indian Rupees (INR).',
        'Colours may vary slightly due to screen settings and lighting.',
        'Unpaid orders are cancelled after 24 hours.',
      ],
    },
    {
      title: 'Cancellation',
      paragraphs: [
        'Cancellation is allowed before dispatch.',
        'Eligible cancellations receive a full refund.',
        'We may cancel an order if stock is unavailable or payment is not verified.',
        'If money has been received, we refund it within 2 to 4 days.',
      ],
    },
    {
      title: 'Account Information',
      paragraphs: [
        'Users must provide correct details and keep their password safe.',
      ],
    },
    {
      title: 'Complaints',
      paragraphs: [
        `Our complaints contact is ${contact.grievance}. Complaints are acknowledged within 48 hours and resolved within 1 month.`,
      ],
    },
    {
      title: 'Policy Changes',
      paragraphs: [
        'Policies may change. Changes do not affect orders that have already been placed.',
      ],
    },
    {
      title: 'Law and Jurisdiction',
      paragraphs: [
        'Indian law applies. Courts in Varanasi have jurisdiction, subject to consumer protection law.',
      ],
    },
    {
      title: 'Country of Origin',
      paragraphs: [
        'India.',
      ],
    },
  ],
}

export const privacy: PolicyPageData = {
  eyebrow: 'Kashi Vastra',
  title: 'Privacy',
  lastUpdated: '2 January 2027',
  intro:
    'This policy explains the customer information used to process orders.',
  sections: [
    {
      title: 'Information We Collect',
      paragraphs: [
        'We collect your name, phone number, email address, delivery address, order details and UTR.',
      ],
    },
    {
      title: 'How We Use Information',
      paragraphs: [
        'We use this information to process, verify and fulfil orders.',
      ],
    },
    {
      title: 'Services We Use',
      paragraphs: [
        'Our services include Render, Neon, Cloudinary, Brevo and website hosting.',
      ],
    },
    {
      title: 'Data Sharing',
      paragraphs: [
        'We do not sell customer data.',
      ],
    },
    {
      title: 'Data Deletion',
      paragraphs: [
        'Customers can ask us to delete their data, except records that the law requires us to retain.',
      ],
    },
  ],
}

export const shippingReturns: PolicyPageData = {
  eyebrow: 'Kashi Vastra',
  title: 'Shipping and Returns',
  lastUpdated: '2 January 2027',
  intro:
    'Information about delivery, cancellation and return requests.',
  sections: [
    {
      title: 'Shipping',
      paragraphs: [
        'Shipping is free.',
        'Orders are delivered by courier within 5 to 9 days.',
        'If delivery is late, the customer may cancel the order for a full refund.',
      ],
    },
    {
      title: 'Cancellation',
      paragraphs: [
        'Cancellation is allowed before dispatch, with a full refund.',
      ],
    },
    {
      title: 'Returns',
      paragraphs: [
        'We do not accept change-of-mind returns.',
        'Damaged, defective, wrong or not-as-described sarees may be reported within 12 hours of delivery.',
      ],
    },
    {
      title: 'Return Request',
      paragraphs: [
        'Please include photos with the report. An unboxing video is helpful but not compulsory.',
        'We replace the saree first. If a replacement is not possible or suitable, we provide a refund within 2 to 4 days.',
        'We pay the return courier for our mistakes.',
      ],
    },
  ],
}
