export interface WhatsAppCartItem {
  name: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  customName?: string;
  customMessage?: string;
}

export interface WhatsAppCustomer {
  name: string;
  phone: string;
  address: string;
  city: string;
  giftMessage?: string;
  notes?: string;
}

export function generateWhatsAppOrderUrl(params: {
  businessNumber: string;
  orderId?: string;
  items: WhatsAppCartItem[];
  customer: WhatsAppCustomer;
  subtotal: number;
  deliveryFee: number;
  total: number;
}) {
  const cleanPhone = params.businessNumber.replace(/[^0-9]/g, "");

  const itemsText = params.items
    .map((item, i) => {
      const options = [item.size, item.color].filter(Boolean).join(" / ");
      const personalization = [item.customName, item.customMessage]
        .filter(Boolean)
        .join(" - ");
      return [
        `${i + 1}. *${item.name}* x${item.quantity} - LKR ${(
          item.price * item.quantity
        ).toLocaleString()}`,
        options ? `   Options: ${options}` : "",
        personalization ? `   Personalization: ${personalization}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  const message = `
Hello Giftora! I would like to place an order.${params.orderId ? ` (*#${params.orderId}*)` : ""}

*Order Details:*
${itemsText}

Subtotal: LKR ${params.subtotal.toLocaleString()}
Delivery: LKR ${params.deliveryFee.toLocaleString()}
*Total: LKR ${params.total.toLocaleString()}*

*Delivery Details:*
Name: ${params.customer.name}
Phone: ${params.customer.phone}
Address: ${params.customer.address}
City: ${params.customer.city}${params.customer.giftMessage ? `\nGift Message: ${params.customer.giftMessage}` : ""}${params.customer.notes ? `\nNotes: ${params.customer.notes}` : ""}

Please confirm my order. Thank you!
  `.trim();

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
