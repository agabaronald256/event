export const payoutConfirmationTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payout Confirmation</title>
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
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Payout Processed Successfully</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hi {{firstName}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Great news! Your payout has been processed successfully.
              </p>
              
              <!-- Payout Summary Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdf4; border-radius: 8px; margin: 20px 0; border: 1px solid #86efac;">
                <tr>
                  <td style="padding: 25px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Payout Summary</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Gross Sales:</td>
                        <td style="color: #111827; font-size: 14px; text-align: right; padding: 5px 0;">{{grossSales}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Platform Commission:</td>
                        <td style="color: #dc2626; font-size: 14px; text-align: right; padding: 5px 0;">-{{commission}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Processing Fees:</td>
                        <td style="color: #dc2626; font-size: 14px; text-align: right; padding: 5px 0;">-{{processingFees}} {{currency}}</td>
                      </tr>
                      <tr style="border-top: 2px solid #86efac;">
                        <td style="color: #111827; font-size: 16px; font-weight: bold; padding: 10px 0 5px 0;">Net Payout:</td>
                        <td style="color: #059669; font-size: 18px; font-weight: bold; text-align: right; padding: 10px 0 5px 0;">{{amount}} {{currency}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Transaction Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Transaction Details</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Reference:</td>
                        <td style="color: #111827; font-size: 14px; font-weight: bold; padding: 5px 0;">{{reference}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Payment Method:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{paymentMethod}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Info Notice -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #dbeafe; border-left: 4px solid #3b82f6; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="color: #1e40af; font-size: 14px; margin: 0; line-height: 1.5;">
                      <strong>Note:</strong> The funds should appear in your account within 1-3 business days depending on your payment provider.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{dashboardUrl}}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                      View Dashboard
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                If you have any questions about this payout, please contact our support team.
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 10px 0 0 0;">
                Thank you for using Evince Events!<br>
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
