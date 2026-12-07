const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendEmail } = require('../config/mailer');

const createNotification = async ({
  userId,
  type = 'system',
  title,
  message,
  link = '',
  metadata = {},
  sendEmailAlert = false,
}) => {
  const notification = await Notification.create({
    user: userId,
    type,
    title,
    message,
    link,
    metadata,
  });

  if (sendEmailAlert) {
    const user = await User.findById(userId).select('email name notificationPreferences');
    if (user && user.notificationPreferences?.emailAlerts !== false) {
      await sendEmail({
        to: user.email,
        subject: `CareerAI: ${title}`,
        text: `Hi ${user.name},\n\n${message}\n\nVisit CareerAI to view details.`,
        html: `<div style="font-family:Inter,Arial,sans-serif;padding:20px;color:#101828;">
          <h2 style="color:#635BFF;margin-bottom:8px;">${title}</h2>
          <p style="font-size:15px;line-height:1.6;">Hi ${user.name},</p>
          <p style="font-size:15px;line-height:1.6;">${message}</p>
          <p style="margin-top:20px;font-size:12px;color:#64748B;">CareerAI Platform Notification</p>
        </div>`,
      });
    }
  }

  return notification;
};

module.exports = { createNotification };
