
import React from 'react';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import Area from '@components/common/Area';
import { Button } from '@components/common/ui/Button';

export default function QuoteSuccessPage() {
    return (
        <div className="text-center py-20 px-4">
            <h1 className="text-3xl font-bold text-green-600 mb-4">{_('Quote Request Sent!')}</h1>
            <p className="text-lg text-gray-700 mb-8">
                {_('Thank you for your interest. Our engineers have received your request and will contact you shortly with pricing and availability.')}
            </p>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
                {_('Back to Catalog')}
            </Button>
        </div>
    );
}

export const layout = {
    areaId: 'content',
    sortOrder: 10
};
