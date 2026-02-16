const { camelCase } = require('@evershop/evershop/src/lib/util/camelCase');

module.exports = {
    Product: {
        isIbr: (product) => product.isIbr || false,
        materialGrade: (product) => product.materialGrade,
        industrialSpecs: (product) => product.industrialSpecs
    }
};
