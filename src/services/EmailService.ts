import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { getContactEmailTemplate, type ContactEmailData } from "../utils/emailTemplates";

export class EmailService {
  private client: SESClient;
  private fromAddress: string;
  private toAddress: string;

  constructor() {
    this.client = new SESClient({
      region: import.meta.env.AWS_REGION,
      credentials: {
        accessKeyId: import.meta.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: import.meta.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    this.fromAddress = import.meta.env.MAIL_FROM_ADDRESS;
    this.toAddress = import.meta.env.MAIL_TO_ADDRESS;
  }

  async sendContactEmail(data: ContactEmailData) {
    const { html, text } = getContactEmailTemplate(data);

    const command = new SendEmailCommand({
      Source: `Dr. Call Web <${this.fromAddress}>`,
      Destination: {
        ToAddresses: [this.toAddress],
      },
      ReplyToAddresses: [data.email],
      Message: {
        Subject: {
          Data: `Nuevo Mensaje de Soporte: ${data.nombre} (${data.role})`,
          Charset: "UTF-8",
        },
        Body: {
          Html: {
            Data: html,
            Charset: "UTF-8",
          },
          Text: {
            Data: text,
            Charset: "UTF-8",
          },
        },
      },
    });

    return this.client.send(command);
  }
}

export const emailService = new EmailService();
