
import React from 'react';
import { Card, CardContent, CardHeader } from '@components/common/ui/Card';
import { Table, TableHead, TableHeader, TableRow, TableBody, TableCell } from '@components/common/ui/Table';
import { Button } from '@components/common/ui/Button';
import { _ } from '@evershop/evershop/lib/locale/translate/_';

export default function QuoteGrid({ quotes }) {
    if (!quotes || !quotes.items) {
        return <div>Loading...</div>;
    }

    return (
        <Card>
            <CardHeader>
                <h2 className="text-xl font-bold">{_('Quote Requests')}</h2>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {quotes.items.map((quote) => (
                            <TableRow key={quote.quoteRequestId}>
                                <TableCell>#{quote.quoteRequestId}</TableCell>
                                <TableCell>{new Date(quote.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    {quote.companyName || 'Guest'}
                                    <br /><span className="text-xs text-gray-500">{quote.contactPerson}</span>
                                </TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${quote.status === 'new' ? 'bg-blue-100 text-blue-800' :
                                            quote.status === 'quoted' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-gray-100 text-gray-800'
                                        }`}>
                                        {quote.status.toUpperCase()}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.location.href = `/admin/quotes/edit/${quote.quoteRequestId}`}
                                    >
                                        {_('View/Edit')}
                                    </Button>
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
  query AdminQuotes($filters: [FilterInput]) {
    quotes: adminQuotes(filters: $filters) {
      items {
        quoteRequestId
        createdAt
        status
        notes
      }
      total
    }
  }
`;
