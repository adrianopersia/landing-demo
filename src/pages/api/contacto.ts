import type { APIRoute } from 'astro';
import { db, Contactos } from 'astro:db';
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const client = new SESClient({
  region: import.meta.env.AWS_REGION,
  credentials: {
    accessKeyId: import.meta.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.AWS_SECRET_ACCESS_KEY,
  },
});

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

    // 2. Enviar correo via AWS SES
    const command = new SendEmailCommand({
      Source: `Dr. Call Web <${import.meta.env.MAIL_FROM_ADDRESS}>`,
      Destination: {
        ToAddresses: [import.meta.env.MAIL_TO_ADDRESS],
      },
      ReplyToAddresses: [email],
      Message: {
        Subject: {
          Data: `Nuevo Mensaje de Soporte: ${nombre} (${role})`,
          Charset: "UTF-8",
        },
        Body: {
          Html: {
            Data: `
              <div style="font-family: sans-serif; padding: 20px;">
                <h2>Nuevo contacto desde la web</h2>
                <p><strong>Nombre:</strong> ${nombre}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Rol:</strong> ${role}</p>
                <p><strong>DNI:</strong> ${dni || 'N/A'}</p>
                <p><strong>Localidad:</strong> ${localidad || 'N/A'}</p>
                ${matricula ? `<p><strong>Matrícula:</strong> ${matricula}</p>` : ''}
                <hr />
                <p><strong>Mensaje:</strong></p>
                <p style="background-color: #f4f4f4; padding: 15px; border-radius: 5px;">${mensaje}</p>
              </div>
            `,
            Charset: "UTF-8",
          },
          Text: {
            Data: `Nuevo contacto:\nNombre: ${nombre}\nEmail: ${email}\nRol: ${role}\nDNI: ${dni || 'N/A'}\nLocalidad: ${localidad || 'N/A'}\n${matricula ? `Matrícula: ${matricula}\n` : ''}\nMensaje:\n${mensaje}`,
            Charset: "UTF-8",
          },
        },
      },
    });

    await client.send(command);

    return new Response(
      JSON.stringify({
        message: '¡Mensaje enviado exitosamente!'
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al procesar contacto:', error);
    return new Response(
      JSON.stringify({
        message: 'Hubo un error al procesar tu solicitud. Por favor intenta nuevamente.'
      }),
      { status: 500 }
    );
  }
};
