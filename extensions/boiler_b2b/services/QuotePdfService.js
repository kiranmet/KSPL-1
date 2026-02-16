const PDFDocument = require('pdfkit');

module.exports = {
    generateQuotePdf: async (quote, items) => {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            // Header
            doc
                .fontSize(20)
                .text('QUOTATION', 50, 50, { align: 'center' })
                .moveDown();

            // Company Info (Mock)
            doc
                .fontSize(10)
                .text('Industrial Boiler Parts Co.', 50, 80)
                .text('123 Industrial Way')
                .text('Boiler City, BC 12345')
                .text('Phone: (555) 123-4567')
                .moveDown();

            // Quote Details
            doc
                .text(`Quote #: ${quote.quoteRequestId}`, 400, 80)
                .text(`Date: ${new Date(quote.createdAt).toLocaleDateString()}`, 400, 95)
                .text(`Status: ${quote.status.toUpperCase()}`, 400, 110)
                .moveDown();

            // Customer Info
            doc
                .text('Bill To:', 50, 150)
                .font('Helvetica-Bold')
                .text(quote.companyName || 'Guest', 50, 165)
                .font('Helvetica')
                .text(quote.contactPerson)
                .text(quote.deliveryLocation)
                .moveDown();

            // Table Header
            const tableTop = 250;
            doc
                .font('Helvetica-Bold')
                .text('Item', 50, tableTop)
                .text('Qty', 250, tableTop)
                .text('Unit Price', 350, tableTop)
                .text('Total', 450, tableTop);

            doc
                .moveTo(50, tableTop + 15)
                .lineTo(550, tableTop + 15)
                .stroke();

            // Table Rows
            let y = tableTop + 25;
            let grandTotal = 0;

            doc.font('Helvetica');
            items.forEach(item => {
                const price = parseFloat(item.adminPrice || 0);
                const total = price * item.qty;
                grandTotal += total;

                doc
                    .text(item.productName, 50, y, { width: 180 })
                    .text(item.qty.toString(), 250, y)
                    .text(price.toFixed(2), 350, y)
                    .text(total.toFixed(2), 450, y);

                y += 20;
            });

            doc
                .moveTo(50, y + 10)
                .lineTo(550, y + 10)
                .stroke();

            // Grand Total
            doc
                .font('Helvetica-Bold')
                .text('Grand Total:', 350, y + 25)
                .text(grandTotal.toFixed(2), 450, y + 25);

            // Footer
            doc
                .fontSize(8)
                .text('Valid for 30 days. Thank you for your business.', 50, 700, { align: 'center' });

            doc.end();
        });
    }
};
