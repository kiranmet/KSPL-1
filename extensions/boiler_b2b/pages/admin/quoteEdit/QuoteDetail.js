
import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@components/common/ui/Card';
import { Table, TableHead, TableHeader, TableRow, TableBody, TableCell } from '@components/common/ui/Table';
import { Button } from '@components/common/ui/Button';
import { InputField } from '@components/common/form/InputField'; // Assuming standard input
import { Select } from '@components/common/ui/Select'; // Assuming select component exists or standard select
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

export default function QuoteDetail({ quote }) {
    if (!quote) return <div>Loading...</div>;

    const [items, setItems] = useState(quote.items.map(i => ({ ...i, adminPrice: i.adminPrice || '' })));
    const [status, setStatus] = useState(quote.status);
    const [saving, setSaving] = useState(false);

    const [emailing, setEmailing] = useState(false);

    const handleEmail = async () => {
        if (!confirm('Generate PDF and email to customer?')) return;
        setEmailing(true);
        try {
            const response = await fetch('/api/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: `mutation EmailQuote($id: Int!) { emailQuote(id: $id) }`,
                    variables: { id: parseInt(quote.quoteRequestId) }
                })
            });
            const result = await response.json();
            if (result.errors) throw new Error(result.errors[0].message);

            toast.success('Email sent successfully');
            setStatus('quoted'); // Optimistic update
        } catch (e) {
            toast.error(e.message);
        } finally {
            setEmailing(false);
        }
    };

    const handlePriceChange = (index, value) => {

        const newItems = [...items];
        newItems[index].adminPrice = value;
        setItems(newItems);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Construct Mutation payload
            const payload = items.map(item => ({
                quoteItemId: item.quoteItemId,
                adminPrice: item.adminPrice
            }));

            const response = await fetch('/api/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: `
                        mutation UpdateQuote($id: Int!, $items: [QuoteItemInput], $status: String) {
                            updateQuote(id: $id, items: $items, status: $status) {
                                quoteRequestId
                                status
                            }
                        }
                    `,
                    variables: {
                        id: parseInt(quote.quoteRequestId),
                        items: payload,
                        status: status
                    }
                })
            });

            const result = await response.json();
            if (result.errors) throw new Error(result.errors[0].message);

            toast.success('Quote updated successfully');
        } catch (e) {
            toast.error(e.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Quote #{quote.quoteRequestId} - {quote.companyName || 'Guest'}</h2>
                <div className="flex gap-2">
                    <select
                        className="border p-2 rounded"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="new">New</option>
                        <option value="quoted">Quoted</option>
                        <option value="closed">Closed</option>
                    </select>
                    <Button onClick={handleSave} isLoading={saving}>
                        {_('Save & Update')}
                    </Button>
                    <Button variant="outline" onClick={handleEmail} isLoading={emailing}>
                        {_('Email Quote')}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="mb-6 grid grid-cols-2 gap-4">
                    <div>
                        <h3 className="font-bold">Contact Info</h3>
                        <p>{quote.contactPerson}</p>
                        <p>{quote.notes}</p>
                    </div>
                    <div>
                        <h3 className="font-bold">Delivery</h3>
                        <p>{quote.deliveryLocation}</p>
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead>Specs</TableHead>
                            <TableHead>Admin Price</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item, index) => (
                            <TableRow key={item.quoteItemId}>
                                <TableCell>
                                    <strong>{item.productName}</strong><br />
                                    <span className="text-xs text-gray-500">SKU: {item.sku}</span>
                                </TableCell>
                                <TableCell>{item.qty}</TableCell>
                                <TableCell>
                                    {/* Display fetched specs if available in item/product */}
                                    <span className="text-xs">IBR: {item.isIbr ? 'Yes' : 'No'}</span>
                                </TableCell>
                                <TableCell>
                                    <input
                                        type="number"
                                        className="border p-1 w-24"
                                        value={item.adminPrice}
                                        onChange={(e) => handlePriceChange(index, e.target.value)}
                                        placeholder="0.00"
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

export const layout = {
    areaId: 'content',
    sortOrder: 10
};

export const query = `
  query AdminQuote($id: Int!) {
    quote: adminQuote(id: $id) {
        quoteRequestId
        status
        notes
        companyName
        contactPerson
        deliveryLocation
        items {
            quoteItemId
            productName
            sku
            qty
            adminPrice
            isIbr 
        }
    }
  }
`;
// Note: isIbr needs to be in the resolver for items
