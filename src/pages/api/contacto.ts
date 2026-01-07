import type { APIRoute } from 'astro';
import { db, Contactos } from 'astro:db';
import { emailService } from '../../services/EmailService';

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

  // 1. Guardar en Base de Datos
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

  // 2. Enviar correo via AWS SES (usando el servicio)
  await emailService.sendContactEmail({
    nombre,
    email,
    role,
    dni,
    localidad,
    matricula,
    mensaje
  });

  return new Response(
    JSON.stringify({
      message: '¡Mensaje enviado exitosamente!'
    }),
    { status: 200 }
  );
};
