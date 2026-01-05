import { defineDb, defineTable, column } from 'astro:db';

const Contactos = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    nombre: column.text(),
    email: column.text(),
    rol: column.text(), // 'profesional' | 'paciente'
    dni: column.text({ optional: true }),
    localidad: column.text({ optional: true }),
    matricula: column.text({ optional: true }),
    mensaje: column.text(),
    fecha: column.date({ default: new Date() }),
  }
});

// https://astro.build/db/config
export default defineDb({
  tables: { Contactos }
});
