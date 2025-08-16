import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

let transporter = null;

try {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    console.error("Error: SMTP_HOST or SMTP_USER environment variables are not set.");
  }
} catch (err) {
  console.error("Error initializing transporter:", err);
}

const sendVerificationEmail = async (to, name, link) => {
  if (!process.env.SMTP_HOST) {
    // In development, print the link to console instead of sending
    console.log(`Verification link for ${to}: ${link}`);
    return;
  }
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: "Verify your account",
    html: `<p>Hi ${name},</p>
           <p>Click the link below to verify your email:</p>
           <a href="${link}">${link}</a>
           <p>If you didn't request this, ignore this email.</p>`
  };
  await transporter.sendMail(mailOptions);
};

export default sendVerificationEmail;
