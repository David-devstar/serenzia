import { Request, Response } from 'express';
import pool from '../config/database';
import nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';

// Reusable transporter (we use Ethereal for testing, but it can be replaced with real SMTP)
let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

export const requestPasswordReset = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ message: 'El correo es obligatorio' });
      return;
    }

    // Verificar si el correo existe en administrators
    const userCheck = await pool.query('SELECT * FROM administrators WHERE email = $1', [email]);
    if (userCheck.rows.length === 0) {
      // Por seguridad, devolver 200 aunque no exista para no revelar cuentas, o 404 explícito. 
      // El requerimiento pide validar el correo registrado.
      res.status(404).json({ message: 'Correo no registrado' });
      return;
    }

    const adminUser = userCheck.rows[0];

    // Generar código de 6 dígitos
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    // Eliminar códigos anteriores para este correo para mantener limpieza (opcional pero recomendado)
    await pool.query('DELETE FROM recuperarclave WHERE correo = $1', [email]);

    // Insertar el nuevo código
    await pool.query(
      'INSERT INTO recuperarclave (correo, codigo) VALUES ($1, $2)',
      [email, codigo]
    );

    // Enviar correo
    const mailer = await getTransporter();
    
    const mailOptions = {
      from: '"Serenzia Admin" <no-reply@serenzia.com>',
      to: email,
      subject: 'Código de Recuperación de Contraseña',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f4f7f6; padding: 40px 20px;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center;">
            <div style="background-color: #2563eb; width: 50px; height: 50px; border-radius: 12px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
              <span style="color: white; font-weight: bold; font-size: 24px;">S</span>
            </div>
            <h2 style="color: #1e293b; margin-bottom: 10px;">Recuperación de Contraseña</h2>
            <p style="color: #64748b; font-size: 16px; margin-bottom: 30px;">
              Hola ${adminUser.name}, has solicitado restablecer tu contraseña para acceder al panel de Serenzia.
            </p>
            <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
              <span style="display: block; color: #475569; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">Tu Código de Verificación</span>
              <span style="display: block; font-size: 32px; font-weight: bold; color: #2563eb; letter-spacing: 5px;">${codigo}</span>
            </div>
            <p style="color: #94a3b8; font-size: 14px;">
              Este código expirará en 15 minutos. Si no solicitaste este cambio, puedes ignorar este correo de forma segura.
            </p>
          </div>
          <div style="text-align: center; margin-top: 20px; color: #cbd5e1; font-size: 12px;">
            &copy; 2026 Serenzia. Todos los derechos reservados.
          </div>
        </div>
      `
    };

    const info = await mailer.sendMail(mailOptions);
    
    console.log('Mensaje de recuperación enviado: %s', info.messageId);
    console.log('URL de vista previa: %s', nodemailer.getTestMessageUrl(info));

    res.status(200).json({ 
      message: 'Código de verificación enviado al correo',
      previewUrl: nodemailer.getTestMessageUrl(info) // Solo para modo desarrollo
    });

  } catch (error) {
    console.error('Error requestPasswordReset:', error);
    res.status(500).json({ message: 'Error al procesar la solicitud' });
  }
};

export const verifyCode = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, codigo } = req.body;

    if (!email || !codigo) {
      res.status(400).json({ message: 'Correo y código son requeridos' });
      return;
    }

    // Buscar código válido (en los últimos 15 min)
    const result = await pool.query(
      `SELECT * FROM recuperarclave 
       WHERE correo = $1 AND codigo = $2 
       AND created_at >= NOW() - INTERVAL '15 minutes'`,
      [email, codigo]
    );

    if (result.rows.length === 0) {
      res.status(400).json({ message: 'El código es inválido o ha expirado' });
      return;
    }

    res.status(200).json({ message: 'Código verificado correctamente' });
  } catch (error) {
    console.error('Error verifyCode:', error);
    res.status(500).json({ message: 'Error al verificar el código' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, codigo, newPassword } = req.body;

    if (!email || !codigo || !newPassword) {
      res.status(400).json({ message: 'Faltan datos requeridos' });
      return;
    }

    // Validar el código nuevamente por seguridad
    const verifyCheck = await pool.query(
      `SELECT * FROM recuperarclave 
       WHERE correo = $1 AND codigo = $2 
       AND created_at >= NOW() - INTERVAL '15 minutes'`,
      [email, codigo]
    );

    if (verifyCheck.rows.length === 0) {
      res.status(400).json({ message: 'El código es inválido o ha expirado' });
      return;
    }

    // Encriptar nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Actualizar en la tabla principal administrators
    await pool.query('UPDATE administrators SET password = $1 WHERE email = $2', [hashedPassword, email]);
    
    // Si existe en login, intentar actualizar también de forma segura
    try {
      await pool.query('UPDATE login SET "Contraseña" = $1 WHERE "Correo" = $2', [hashedPassword, email]);
    } catch (_) {
      // Ignorar si difiere la estructura
    }

    // Eliminar el código usado
    await pool.query('DELETE FROM recuperarclave WHERE correo = $1', [email]);

    // Enviar correo de confirmación de cambio exitoso
    const adminQuery = await pool.query('SELECT name FROM administrators WHERE email = $1', [email]);
    const adminName = adminQuery.rows[0]?.name || 'Administrador(a)';

    const mailer = await getTransporter();
    const mailOptions = {
      from: '"Serenzia Admin" <no-reply@serenzia.com>',
      to: email,
      subject: 'Tu contraseña ha sido actualizada exitosamente',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f4f7f6; padding: 40px 20px;">
          <div style="background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center;">
            <div style="background-color: #10b981; width: 50px; height: 50px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
              <span style="color: white; font-weight: bold; font-size: 24px;">✓</span>
            </div>
            <h2 style="color: #1e293b; margin-bottom: 10px;">¡Contraseña Actualizada!</h2>
            <p style="color: #64748b; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
              Hola ${adminName}, te informamos que la contraseña de tu cuenta en el Panel de Serenzia ha sido actualizada exitosamente.
            </p>
            <p style="color: #64748b; font-size: 14px; background-color: #f8fafc; padding: 15px; border-left: 4px solid #f59e0b; text-align: left;">
              <strong>Nota de Seguridad:</strong> Si no realizaste este cambio, por favor contacta inmediatamente con soporte.
            </p>
          </div>
        </div>
      `
    };

    const info = await mailer.sendMail(mailOptions);
    console.log('Mensaje de confirmación enviado. URL:', nodemailer.getTestMessageUrl(info));

    res.status(200).json({ 
      message: 'Contraseña actualizada exitosamente',
      previewUrl: nodemailer.getTestMessageUrl(info) // Solo para modo desarrollo
    });

  } catch (error) {
    console.error('Error resetPassword:', error);
    res.status(500).json({ message: 'Error interno del servidor al restablecer contraseña' });
  }
};
