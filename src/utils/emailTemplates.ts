export interface ContactEmailData {
  nombre: string;
  email: string;
  role: string;
  dni: string | null;
  localidad: string | null;
  matricula: string | null;
  mensaje: string;
}

export const getContactEmailTemplate = (data: ContactEmailData) => {
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h2>Nuevo contacto desde la web</h2>
      <p><strong>Nombre:</strong> ${data.nombre}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Rol:</strong> ${data.role}</p>
      <p><strong>DNI:</strong> ${data.dni || 'N/A'}</p>
      <p><strong>Localidad:</strong> ${data.localidad || 'N/A'}</p>
      ${data.matricula ? `<p><strong>Matrícula:</strong> ${data.matricula}</p>` : ''}
      <hr />
      <p><strong>Mensaje:</strong></p>
      <p style="background-color: #f4f4f4; padding: 15px; border-radius: 5px;">${data.mensaje}</p>
    </div>
  `;

  const text = `Nuevo contacto:
Nombre: ${data.nombre}
Email: ${data.email}
Rol: ${data.role}
DNI: ${data.dni || 'N/A'}
Localidad: ${data.localidad || 'N/A'}
${data.matricula ? `Matrícula: ${data.matricula}\n` : ''}
Mensaje:
${data.mensaje}`;

  return { html, text };
};
