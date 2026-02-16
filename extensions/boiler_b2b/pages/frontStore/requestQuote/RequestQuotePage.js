
import React, { useState } from 'react';
import { _ } from '@evershop/evershop/lib/locale/translate/_';
import { Form } from '@components/common/form/Form';
import { Field } from '@components/common/form/Field';
import { Button } from '@components/common/ui/Button';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Area from '@components/common/Area';
import { useCart } from '@components/frontStore/cart/CartContext'; // Assuming cart context exists

const RequestQuoteForm = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [submitting, setSubmitting] = useState(false);
    const { id: cartId } = useCart() || {}; // Safe access if context is structured differently

    const onSubmit = async (data) => {
        if (!cartId) {
            toast.error(_('Your quote list is empty'));
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch('/api/graphql', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
                        mutation SubmitQuote($cartId: String!, $companyName: String, $gstNumber: String, $contactPerson: String, $deliveryLocation: String) {
                            submitQuoteRequest(
                                cartId: $cartId,
                                companyName: $companyName,
                                gstNumber: $gstNumber,
                                contactPerson: $contactPerson,
                                deliveryLocation: $deliveryLocation
                            ) {
                                quoteRequestId
                                status
                            }
                        }
                    `,
                    variables: {
                        cartId: cartId,
                        ...data
                    }
                })
            });

            const result = await response.json();

            if (result.errors) {
                throw new Error(result.errors[0].message);
            }

            toast.success(_('Quote request submitted successfully!'));
            // Redirect to success page or clear cart logic here
            window.location.href = '/quote-success';

        } catch (error) {
            toast.error(error.message || _('Failed to submit quote request'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6">{_('Request for Quotation')}</h1>
            <Form onSubmit={handleSubmit(onSubmit)}>
                <Field
                    name="companyName"
                    label={_('Company Name')}
                    type="text"
                    {...register('companyName', { required: true })}
                    error={errors.companyName && _('Company Name is required')}
                />
                <Field
                    name="gstNumber"
                    label={_('GST Number')}
                    type="text"
                    {...register('gstNumber')}
                />
                <Field
                    name="contactPerson"
                    label={_('Contact Person')}
                    type="text"
                    {...register('contactPerson', { required: true })}
                    error={errors.contactPerson && _('Contact Person is required')}
                />
                <Field
                    name="deliveryLocation"
                    label={_('Delivery Location')}
                    type="text"
                    {...register('deliveryLocation', { required: true })}
                    error={errors.deliveryLocation && _('Delivery Location is required')}
                />

                <div className="mt-6">
                    <Button type="submit" isLoading={submitting} disabled={submitting}>
                        {_('Submit Quote Request')}
                    </Button>
                </div>
            </Form>
        </div>
    );
};

export default function RequestQuotePage() {
    return (
        <div>
            <Area id="header" />
            <div className="main-content">
                <RequestQuoteForm />
            </div>
            <Area id="footer" />
        </div>
    );
}

export const layout = {
    areaId: 'content',
    sortOrder: 10
};
