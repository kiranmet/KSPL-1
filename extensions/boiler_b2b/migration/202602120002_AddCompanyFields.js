module.exports = {
    up: async (knex) => {
        await knex.schema.alterTable('customer', (table) => {
            table.string('company_name').nullable();
            table.string('gst_number').nullable();
        });
    },
    down: async (knex) => {
        await knex.schema.alterTable('customer', (table) => {
            table.dropColumn('company_name');
            table.dropColumn('gst_number');
        });
    }
};
