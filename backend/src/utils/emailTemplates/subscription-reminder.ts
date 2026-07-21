export const subscriptionReminderTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Subscription Payment Reminder</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Evince Events</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Subscription Payment Reminder</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hi {{firstName}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                This is a friendly reminder that your <strong>{{planName}}</strong> subscription will renew in <strong>{{daysUntilExpiry}} days</strong>.
              </p>
              
              <!-- Subscription Details Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 25px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Subscription Details</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Current Plan:</td>
                        <td style="color: #111827; font-size: 14px; font-weight: bold; padding: 5px 0;">{{planName}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Renewal Date:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{renewalDate}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Amount:</td>
                        <td style="color: #111827; font-size: 16px; font-weight: bold; padding: 5px 0;">{{amount}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Payment Method:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{paymentMethod}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Plan Features -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Your Plan Includes:</h3>
                    <ul style="color: #4b5563; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                      <li>{{feature1}}</li>
                      <li>{{feature2}}</li>
                      <li>{{feature3}}</li>
                      <li>{{feature4}}</li>
                    </ul>
                  </td>
                </tr>
              </table>
              
              <!-- Info Notice -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #dbeafe; border-left: 4px solid #3b82f6; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="color: #1e40af; font-size: 14px; margin: 0; line-height: 1.5;">
                      <strong>Note:</strong> Your subscription will automatically renew on {{renewalDate}}. If you wish to make changes to your subscription or update your payment method, please visit your account settings.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Buttons -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 0 10px;">
                          <a href="{{manageSubscriptionUrl}}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); color: #ffffff; text-decoration: none; padding: 14px 25px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                            Manage Subscription
                          </a>
                        </td>
                        <td style="padding: 0 10px;">
                          <a href="{{updatePaymentUrl}}" style="display: inline-block; background-color: #ffffff; color: #ea580c; text-decoration: none; padding: 14px 25px; border-radius: 6px; font-size: 16px; font-weight: bold; border: 2px solid #ea580c;">
                            Update Payment
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                If you have any questions about your subscription, please don't hesitate to contact us.
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 10px 0 0 0;">
                Thank you for being a valued member!<br>
                <strong>The Evince Events Team</strong>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0 0 5px 0;">
                © 2024 Evince Events. Made with ♥ in Uganda for the world.
              </p>
              <p style="color: #9ca3af; font-size: 11px; margin: 0;">
                Starting in Uganda • Expanding Globally
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
};
