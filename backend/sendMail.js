// sendMail.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_HOST,
  port: process.env.BREVO_PORT,
  auth: {
    user: process.env.BREVO_USER,
    pass: process.env.BREVO_PASS,
  },
});

/**
 * Send a styled registration success email
 */
export const sendWelcomeEmail = async (userEmail, userName) => {
  const htmlTemplate = `
  <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8f9fa; border-radius: 10px;">
    <h2 style="color: #0066cc;">Welcome to TalentHive, ${userName}! 🎉</h2>
    <p style="font-size: 16px; color: #333;">
      We’re thrilled to have you onboard. Your registration has been <strong>successfully completed</strong>.
    </p>
    <p style="font-size: 16px; color: #333;">
      You can now explore exciting opportunities, showcase your skills, and connect with top talent across industries.
    </p>
    <br>
    <p style="font-size: 14px; color: #555;">Best Regards,</p>
    <p style="font-size: 16px; font-weight: bold; color: #000;">TalentHive Team 🐝</p>
    <hr style="margin-top: 20px;">
    <p style="font-size: 12px; color: #777;">© ${new Date().getFullYear()} TalentHive. All rights reserved.</p>
  </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL, // Example: '"TalentHive" <yourname@gmail.com>'
      to: userEmail,
      subject: "🎉 Welcome to TalentHive — Registration Successful!",
      html: htmlTemplate,
    });

    console.log(`✅ Welcome email sent to ${userEmail}: ${info.messageId}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${userEmail}:`, error);
  }
};

