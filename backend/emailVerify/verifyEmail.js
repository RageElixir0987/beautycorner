import nodemailer from 'nodemailer';
import 'dotenv/config';

export const verifyEmail = async (token, email) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    });

    const verificationUrl = `http://localhost:5173/verify/${token}`;
    const brandName = 'Beauty Corner'; // Update with your store name

    const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify your email</title>
    </head>
    <body style="margin: 0; padding: 20px; background-color: #ffffff; font-family: 'Google Sans', Roboto, Arial, sans-serif; color: #202124;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
                <td align="center">
                    <!-- Main Card Container -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 516px; border: 1px solid #dadce0; border-radius: 8px; padding: 40px 24px; text-align: center;">
                        
                        <!-- Brand / Logo Header -->
                        <tr>
                            <td style="padding-bottom: 24px;">
                                <span style="font-size: 22px; font-weight: 500; letter-spacing: -0.5px; color: #202124;">
                                    ${brandName}
                                </span>
                            </td>
                        </tr>

                        <!-- Main Heading -->
                        <tr>
                            <td style="font-size: 24px; line-height: 32px; font-weight: 400; color: #202124; padding-bottom: 12px;">
                                Verify your email address to complete registration
                            </td>
                        </tr>

                        <!-- User Email Pill / Row -->
                        <tr>
                            <td style="padding-bottom: 24px;">
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                                    <tr>
                                        <td style="vertical-align: middle; padding-right: 8px;">
                                            <div style="width: 20px; height: 20px; border-radius: 50%; background-color: #e8eaed; color: #5f6368; font-size: 11px; font-weight: bold; line-height: 20px; text-align: center;">
                                                ${email.charAt(0).toUpperCase()}
                                            </div>
                                        </td>
                                        <td style="vertical-align: middle; font-size: 14px; color: #3c4043;">
                                            ${email}
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <!-- Horizontal Divider -->
                        <tr>
                            <td style="padding-bottom: 24px;">
                                <div style="border-top: 1px solid #dadce0; width: 100%;"></div>
                            </td>
                        </tr>

                        <!-- Body Copy -->
                        <tr>
                            <td style="font-size: 14px; line-height: 20px; color: #3c4043; text-align: left; padding-bottom: 28px;">
                                You recently created an account on ${brandName} using this email address. Please verify your email to activate your account and start shopping.
                            </td>
                        </tr>

                        <!-- Pill-Shaped CTA Button -->
                        <tr>
                            <td align="center" style="padding-bottom: 28px;">
                                <a href="${verificationUrl}" target="_blank" style="display: inline-block; background-color: #0b57d0; color: #ffffff; font-size: 14px; font-weight: 500; text-decoration: none; padding: 10px 24px; border-radius: 20px;">
                                    Verify email
                                </a>
                            </td>
                        </tr>

                        <!-- Fallback Link -->
                        <tr>
                            <td style="font-size: 12px; line-height: 16px; color: #5f6368; text-align: center;">
                                If the button doesn't work, copy and paste this link into your browser:<br>
                                <a href="${verificationUrl}" target="_blank" style="color: #0b57d0; text-decoration: none; word-break: break-all;">
                                    ${verificationUrl}
                                </a>
                            </td>
                        </tr>

                    </table>

                    <!-- Subtle Footer Outside Card -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 516px; padding-top: 16px; text-align: center;">
                        <tr>
                            <td style="font-size: 11px; line-height: 16px; color: #5f6368;">
                                You received this email to let you know about important changes to your ${brandName} Account and services.
                            </td>
                        </tr>
                    </table>

                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    const mailConfigurations = {
        from: `"${brandName}" <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Verify your email address',
        // Plain-text fallback for email clients that block HTML
        text: `Verify your email address to complete registration.\n\nPlease follow the link below to verify your email:\n${verificationUrl}\n\nThanks,\n${brandName}`,
        html: htmlTemplate
    };

    try {
        const info = await transporter.sendMail(mailConfigurations);
        console.log('Email Sent Successfully:', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw error;
    }
};