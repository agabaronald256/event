export const adminPayoutFailedTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payout Failed - Admin Alert</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px;">⚠️ Payout Failed</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Admin Alert - Immediate Action Required</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Payout Processing Failed</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                A payout has failed after {{attempts}} attempts and requires manual intervention.
              </p>
              
              <!-- Alert Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef2f2; border-left: 4px solid #dc2626; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="color: #991b1b; font-size: 14px; margin: 0; line-height: 1.5; font-weight: bold;">
                      ⚠️ URGENT: This payout requires immediate attention to ensure organizer receives their funds.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- Payout Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 25px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Payout Details</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Payout ID:</td>
                        <td style="color: #111827; font-size: 14px; font-weight: bold; padding: 5px 0;">{{payoutId}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Organizer ID:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{organizerId}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Amount:</td>
                        <td style="color: #dc2626; font-size: 16px; font-weight: bold; padding: 5px 0;">{{amount}} {{currency}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Attempts:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{attempts}}/3</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0; vertical-align: top;">Error:</td>
                        <td style="color: #dc2626; font-size: 14px; padding: 5px 0;">{{error}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Action Items -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Recommended Actions</h3>
                    <ol style="color: #4b5563; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                      <li>Review the error message and payout details</li>
                      <li>Verify organizer's payment information is correct</li>
                      <li>Check Flutterwave dashboard for additional error details</li>
                      <li>Contact organizer to verify payment details if needed</li>
                      <li>Process payout manually through Flutterwave dashboard</li>
                      <li>Update payout status in the system once resolved</li>
                    </ol>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{adminDashboardUrl}}" style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                      View Admin Dashboard
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                This is an automated alert from the Evince Events payment system.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0 0 5px 0;">
                © 2024 Evince Events - Admin System Alert
              </p>
              <p style="color: #9ca3af; font-size: 11px; margin: 0;">
                This email was sent to platform administrators only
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
