module.exports = {
  up: async (knex) => {
    await knex.schema.alterTable('product', (table) => {
      table.boolean('is_ibr').defaultTo(false);
      table.string('material_grade').nullable();
      table.text('industrial_specs').nullable(); // For JSON string of sizes/schedules
    });
  },
  down: async (knex) => {
    await knex.schema.alterTable('product', (table) => {
      table.dropColumn('is_ibr');
      table.dropColumn('material_grade');
      table.dropColumn('industrial_specs');
    });
  }
};
