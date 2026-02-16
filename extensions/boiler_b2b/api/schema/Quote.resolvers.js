const { select, insert } = require('@evershop/postgres-query-builder');
const { camelCase } = require('@evershop/evershop/src/lib/util/camelCase');
const { v4: uuidv4 } = require('uuid');

module.exports = {
    Mutation: {
        submitQuoteRequest: async (root, { cartId, companyName, gstNumber, contactPerson, deliveryLocation }, { pool, customer }) => {
            // 1. Get Cart Items
            const cart = await select().from('cart').where('uuid', '=', cartId).load(pool);
            if (!cart) {
                throw new Error('Cart not found');
            }

            const cartItems = await select().from('cart_item').where('cart_id', '=', cart.cart_id).execute(pool);
            if (cartItems.length === 0) {
                throw new Error('Cart is empty');
            }

            // 2. Create Quote Request
            const quoteData = {
                customer_id: customer ? customer.userId : null, // Assuming customer context has userId or similar
                status: 'new',
                notes: `Company: ${companyName}, GST: ${gstNumber}, Contact: ${contactPerson}, Location: ${deliveryLocation}`,
                created_at: new Date(),
                updated_at: new Date()
            };

            const quoteRequest = await insert('quote_request').given(quoteData).execute(pool);
            const quoteRequestId = quoteRequest.insertId; // Check if insertId is returned correctly by this builder

            // 3. Move items to Quote Items
            for (const item of cartItems) {
                await insert('quote_item').given({
                    quote_request_id: quoteRequestId,
                    product_id: item.product_id,
                    qty: item.qty
                }).execute(pool);
            }

            // 4. Clear Cart (Optional, but usually expected)
            // await delete('cart_item').where('cart_id', '=', cart.cart_id).execute(pool); 
            // Keeping it simple for now, maybe just return success.

            return {
                quoteRequestId: quoteRequestId,
                customerId: quoteData.customer_id,
                status: quoteData.status,
                notes: quoteData.notes,
                createdAt: quoteData.created_at,
                items: [] // Return items if needed, but for now just the request info
            };
        }
    }
};
