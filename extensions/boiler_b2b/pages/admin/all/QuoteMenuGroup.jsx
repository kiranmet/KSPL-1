
import { NavigationItemGroup } from '@components/admin/NavigationItemGroup';
import { FileText } from 'lucide-react';
import React from 'react';

export default function QuoteMenuGroup({ quoteGrid }) {
    return (
        <NavigationItemGroup
            id="quoteMenuGroup"
            name="B2B"
            items={[
                {
                    Icon: FileText,
                    url: quoteGrid,
                    title: 'Quote Requests'
                }
            ]}
        />
    );
}

export const layout = {
    areaId: 'adminMenu',
    sortOrder: 40
};

export const query = `
  query Query {
    quoteGrid: url(routeId: "quoteGrid")
  }
`;
