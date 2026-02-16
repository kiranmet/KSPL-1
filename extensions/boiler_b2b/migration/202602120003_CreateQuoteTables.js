module.exports = {
    up: async (knex) => {
        await knex.schema.createTable('quote_request', (table) => {
            table.increments('id').primary();
            table.integer('customer_id').unsigned().nullable(); // Nullable for guest requests
            table.string('status').defaultTo('new'); // new, quoted, closed
            table.text('notes').nullable();
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(knex.fn.now());
        });

        await knex.schema.createTable('quote_item', (table) => {
            table.increments('id').primary();
            table.integer('quote_request_id').unsigned().notNullable();
            table.foreign('quote_request_id').references('id').inTable('quote_request').onDelete('CASCADE');
            table.integer('product_id').unsigned().notNullable();
            table.integer('qty').unsigned().defaultTo(1);
            table.decimal('admin_price', 12, 4).nullable(); // Price set by admin
        });
    },
    down: async (knex) => {
        await knex.schema.dropTableIfExists('quote_item');
        await knex.schema.dropTableIfExists('quote_request');
    }
};
