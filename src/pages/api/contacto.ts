import type { APIRoute } from 'astro';
import { db, Contactos } from 'astro:db';

export const POST: APIRoute = async ({ request }) => {
  const data = await request.formData();
  
  const nombre = data.get('nombre') as string;
  const email = data.get('email') as string;
  const role = data.get('role') as string;
  const dni = data.get('dni') as string | null;
  const localidad = data.get('localidad') as string | null;
  const matricula = data.get('matricula') as string | null;
  const mensaje = data.get('mensaje') as string;

  if (!nombre || !email || !mensaje || !role) {
    return new Response(
      JSON.stringify({
        message: 'Faltan campos requeridos: nombre, email, mensaje y rol son obligatorios.'
      }),
      { status: 400 }
    );
  }

  try {
    await db.insert(Contactos).values({
      nombre,
      email,
      rol: role,
      dni,
      localidad,
      matricula: role === 'profesional' ? matricula : null,
      mensaje,
      fecha: new Date(),
    });

    return new Response(
      JSON.stringify({
        message: '¡Mensaje enviado exitosamente!'
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al guardar contacto:', error);
    return new Response(
      JSON.stringify({
        message: 'Hubo un error al procesar tu solicitud. Por favor intenta nuevamente.'
      }),
      { status: 500 }
    );
  }
};
