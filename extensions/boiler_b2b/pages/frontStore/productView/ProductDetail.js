import React, { useState } from 'react';
import Area from '@components/common/Area';
import { Media } from '@components/frontStore/catalog/Media';
import { ProductProvider, useProduct } from '@components/frontStore/catalog/ProductContext';
import { ProductSingleAttributes } from '@components/frontStore/catalog/ProductSingleAttributes';
import { ProductSingleDescription } from '@components/frontStore/catalog/ProductSingleDescription';
import { ProductSingleName } from '@components/frontStore/catalog/ProductSingleName';
import { Button } from '@components/common/ui/Button';
import { _ } from '@evershop/evershop/lib/locale/translate/_';

// Tech Specs Component
const TechSpecs = () => {
    const product = useProduct();
    if (!product.materialGrade && !product.isIbr && !product.industrialSpecs) return null;

    return (
        <div className="mt-8 border-t pt-4">
            <h3 className="text-lg font-bold mb-4">Technical Specifications</h3>
            <table className="w-full text-left border-collapse">
                <tbody>
                    {product.materialGrade && (
                        <tr className="border-b">
                            <th className="py-2 font-medium text-gray-700">Material Grade</th>
                            <td className="py-2 text-gray-600">{product.materialGrade}</td>
                        </tr>
                    )}
                    {product.isIbr !== undefined && (
                        <tr className="border-b">
                            <th className="py-2 font-medium text-gray-700">IBR Certified</th>
                            <td className="py-2 text-gray-600">
                                {product.isIbr ? (
                                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">IBR</span>
                                ) : (
                                    <span className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">Non-IBR</span>
                                )}
                            </td>
                        </tr>
                    )}
                    {product.industrialSpecs && (
                        <tr className="border-b">
                            <th className="py-2 font-medium text-gray-700">Industrial Specs</th>
                            <td className="py-2 text-gray-600">{product.industrialSpecs}</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

// Custom Add to Quote Request Button (Initial Placeholder)
const AddToQuoteRequest = () => {
    const product = useProduct();
    const handleQuoteRequest = () => {
        // Phase 3 will implement the actual logic
        window.location.href = \`/request-quote?product_id=\${product.productId}\`; 
    };

    return (
        <div className="mt-6">
            <Button variant="primary" onClick={handleQuoteRequest}>
                {_('Add to Quote Request')}
            </Button>
            <p className="text-sm text-gray-500 mt-2">
                {_('Add this item to your quote list.')}
            </p>
        </div>
    );
};

export default function ProductDetailB2B({ product }) {
  return (
    <ProductProvider product={product}>
      <div className="product__detail">
        <Area id="productPageTop" className="product__page__top" />
        <div className="product__page__middle page-width">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            <Area
              id="productPageMiddleLeft"
              className="product__detail__left"
              coreComponents={[
                {
                  component: { default: <Media /> },
                  sortOrder: 0,
                  id: 'media'
                }
              ]}
            />
            <Area
              id="productPageMiddleRight"
              className="product__detail__right"
              coreComponents={[
                {
                  component: { default: <ProductSingleName /> },
                  sortOrder: 10,
                  id: 'name'
                },
                {
                    component: { default: <TechSpecs /> },
                    sortOrder: 15, // Insert after name
                    id: 'techSpecs'
                },
                {
                  component: { default: <ProductSingleAttributes /> },
                  sortOrder: 20,
                  id: 'attributes'
                },
                {
                  component: { default: <AddToQuoteRequest /> }, // Replaces ProductSingleForm
                  sortOrder: 30,
                  id: 'quoteRequest'
                }
              ]}
            />
          </div>
          <ProductSingleDescription />
        </div>
        <Area id="productPageBottom" className="product__page__bottom" />
      </div>
    </ProductProvider>
  );
}

export const layout = {
  areaId: 'content',
  sortOrder: 10
};

export const query = `
query Query {
            product: currentProduct {
                productId
                name
                description
                sku
                isIbr
                materialGrade
                industrialSpecs
      price {
        regular {
                        value
                        text
                    }
        special {
                        value
                        text
                    }
                }
      inventory {
                    isInStock
                }
                attributes: attributeIndex {
                    attributeName
                    attributeCode
                    optionText
                }
      image {
                    alt
                    url
                }
      gallery {
                    alt
                    url
                }
      variantGroup {
        variantAttributes {
                        attributeId
                        attributeCode
                        attributeName
          options {
                            optionId
                            optionText
                            productId
                        }
                    }
        items {
          attributes {
                            attributeCode
                            optionId
                        }
                    }
                }
            }
        } `;
