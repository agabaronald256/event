export const refundConfirmationTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Refund Confirmation</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Evince Events</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Refund Processed Successfully</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hi {{firstName}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                We're writing to confirm that your refund has been processed successfully.
              </p>
              
              <!-- Refund Amount Display -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
                <tr>
                  <td align="center">
                    <div style="font-size: 36px; font-weight: bold; color: #059669; margin: 10px 0;">
                      {{refundAmount}} {{currency}}
                    </div>
                  </td>
                </tr>
              </table>
              
              <!-- Refund Details Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdf4; border-radius: 8px; margin: 20px 0; border: 1px solid #86efac;">
                <tr>
                  <td style="padding: 25px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Refund Details</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Event:</td>
                        <td style="color: #111827; font-size: 14px; font-weight: bold; padding: 5px 0;">{{eventTitle}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Order Number:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{orderNumber}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Refund Type:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{refundType}} Refund</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Original Amount:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{originalAmount}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Refund Amount:</td>
                        <td style="color: #059669; font-size: 14px; font-weight: bold; padding: 5px 0;">{{refundAmount}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Refund Date:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{refundDate}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0; vertical-align: top;">Reason:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{refundReason}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Processing Info -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #dbeafe; border-left: 4px solid #3b82f6; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="color: #1e40af; font-size: 14px; margin: 0 0 10px 0; line-height: 1.5;">
                      <strong>⏱️ Processing Time:</strong>
                    </p>
                    <p style="color: #1e40af; font-size: 14px; margin: 0 0 10px 0; line-height: 1.5;">
                      Your refund has been initiated and should appear in your account within 5-10 business days, depending on your payment method and financial institution.
                    </p>
                    <p style="color: #1e40af; font-size: 14px; margin: 10px 0 0 0; line-height: 1.5;">
                      <strong>💳 Refund Method:</strong> The refund will be credited to the original payment method used for this purchase.
                    </p>
                  </td>
                </tr>
              </table>
              
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                If you have any questions about this refund or need further assistance, please don't hesitate to contact our support team.
              </p>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{supportUrl}}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                      Contact Support
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; margin: 10px 0 0 0;">
                Thank you for using Evince Events. We hope to serve you again in the future!<br>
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
