// Everything about the bakery in one place. Swap these for the client's real details.
export const CO = { phone: '(555) 010-0182', tel: '+15550100182', email: 'hello@brioselle.example' };
export const SHOP = { name: 'Brioselle', street: '21 Linden Street, Example City', hours: [['Tuesday to Friday', '8 am to 6 pm'], ['Weekend', '9 am to 5 pm'], ['Monday', 'Closed']] } as const;
export const FEE = 900, FREE = 8000, PROMO = { code: 'WISH10', off: .1 };
export const SLOTS = { morning: '9 am to 12 pm', noon: '12 pm to 3 pm', evening: '3 pm to 6 pm' } as const;
export type Slot = keyof typeof SLOTS;
