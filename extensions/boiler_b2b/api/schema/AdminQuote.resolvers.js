const { select, update } = require('@evershop/postgres-query-builder');
const { camelCase } = require('@evershop/evershop/src/lib/util/camelCase');
const { generateQuotePdf } = require('../../services/QuotePdfService');
const { sendEmail } = require('@evershop/evershop/src/lib/mail/sendEmail');

module.exports = {
    Query: {
        adminQuotes: async (root, { filters = [] }, { pool }) => {
            const query = select().from('quote_request');

            // Basic filtering logic (expand as needed)
            // This is a simplified version of Evershop's grid filter handler
            // In a full implementation, we'd use the filter processors

            const quotes = await query.execute(pool);
            // Mocking pagination for now or fetching all
            // Real implementation would handle limit/offset from filters

            const items = await Promise.all(quotes.map(async (q) => {
                // Fetch items/customer for each quote if needed, or rely on field resolvers
                // For the grid, we mainly need the main info
                const customer = q.customer_id ? await select().from('customer').where('customer_id', '=', q.customer_id).load(pool) : null;
                return {
                    ...camelCase(q),
                    customerName: customer ? customer.full_name : 'Guest',
                    customerEmail: customer ? customer.email : 'N/A'
                };
            }));

            return {
                items: items,
                total: items.length,
                currentFilters: filters
            };
        },
        adminQuote: async (root, { id }, { pool }) => {
            const quote = await select().from('quote_request').where('id', '=', id).load(pool);
            if (!quote) return null;

            const quoteItems = await select().from('quote_item').where('quote_request_id', '=', id).execute(pool);

            // Hydrate product details for items
            const itemsWithProducts = await Promise.all(quoteItems.map(async (item) => {
                const product = await select().from('product').where('product_id', '=', item.product_id).load(pool);
                const desc = await select().from('product_description').where('product_description_product_id', '=', item.product_id).load(pool);
                return {
                    ...camelCase(item),
                    productName: desc ? desc.name : 'Unknown Product',
                    sku: product ? product.sku : 'Unknown'
                };
            }));

            return {
                ...camelCase(quote),
                items: itemsWithProducts
            };
        }
    },
    Mutation: {
        updateQuote: async (root, { id, items, status }, { pool }) => {
            // 1. Update Status
            if (status) {
                await update('quote_request')
                    .given({ status: status, updated_at: new Date() })
                    .where('id', '=', id)
                    .execute(pool);
            }

            // 2. Update Items (Prices)
            if (items && items.length > 0) {
                for (const item of items) {
                    await update('quote_item')
                        .given({ admin_price: item.adminPrice })
                        .where('id', '=', item.quoteItemId)
                        .execute(pool);
                }
            }

            return module.exports.Query.adminQuote(root, { id }, { pool });
        },
        emailQuote: async (root, { id }, { pool }) => {
            // 1. Fetch Quote Details
            const quote = await select().from('quote_request').where('id', '=', id).load(pool);
            if (!quote) throw new Error('Quote not found');

            const customer = await select().from('customer').where('customer_id', '=', quote.customer_id).load(pool);
            if (!customer) throw new Error('Customer not found for this quote');

            const items = await select().from('quote_item').where('quote_request_id', '=', id).execute(pool);
            const itemsWithProducts = await Promise.all(items.map(async (item) => {
                const product = await select().from('product').where('product_id', '=', item.product_id).load(pool);
                const desc = await select().from('product_description').where('product_description_product_id', '=', item.product_id).load(pool);
                return {
                    ...camelCase(item),
                    productName: desc ? desc.name : 'Unknown Product',
                    sku: product ? product.sku : 'Unknown'
                };
            }));

            // 2. Generate PDF
            const pdfBuffer = await generateQuotePdf(camelCase(quote), itemsWithProducts);

            // 3. Send Email
            await sendEmail('quote_email', {
                to: customer.email,
                subject: `Your Quote #${quote.id} is Ready`,
                template: 'quote_email_template',
                body: `Dear ${customer.full_name},\n\nPlease find attached your quotation.\n\nBest regards,\nBoiler Parts Co.`,
                attachments: [
                    {
                        filename: `Quote_${quote.id}.pdf`,
                        content: pdfBuffer,
                        contentType: 'application/pdf'
                    }
                ]
            });

            // 4. Update status to 'quoted'
            await update('quote_request')
                .given({ status: 'quoted', updated_at: new Date() })
                .where('id', '=', id)
                .execute(pool);

            return true;
        }
    }
};
