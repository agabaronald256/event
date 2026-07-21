export const subscriptionExpiredTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Subscription Expired</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Evince Events</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Subscription Status Update</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hi {{firstName}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Your <strong>{{planName}}</strong> subscription has expired. Your account has been downgraded to the <strong>Starter</strong> plan.
              </p>
              
              <!-- Status Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.5; font-weight: bold;">
                      ⚠️ Your premium features are no longer available. Renew your subscription to restore full access.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- What Changed -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 25px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">What's Changed</h3>
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 8px 0;">Previous Plan:</td>
                        <td style="color: #dc2626; font-size: 14px; font-weight: bold; padding: 8px 0; text-decoration: line-through;">{{planName}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 8px 0;">Current Plan:</td>
                        <td style="color: #059669; font-size: 14px; font-weight: bold; padding: 8px 0;">Starter (Free)</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 8px 0;">Expired On:</td>
                        <td style="color: #111827; font-size: 14px; padding: 8px 0;">{{expiryDate}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Features Comparison -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
                <tr>
                  <td>
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Starter Plan Limitations</h3>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef2f2; border-radius: 8px;">
                      <tr>
                        <td style="padding: 20px;">
                          <ul style="color: #991b1b; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                            <li>Limited to 100 tickets per event</li>
                            <li>Basic event page templates only</li>
                            <li>No advanced analytics</li>
                            <li>No custom branding</li>
                            <li>No email marketing tools</li>
                            <li>No API access</li>
                          </ul>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Restore Access -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Restore Your Premium Features</h3>
                    <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 15px 0;">
                      Renew your subscription to regain access to:
                    </p>
                    <ul style="color: #059669; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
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
                      <strong>Good News:</strong> All your event data has been preserved. When you renew, everything will be exactly as you left it!
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{renewSubscriptionUrl}}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                      Renew Subscription
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                If you have any questions or need assistance, please contact our support team.
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 10px 0 0 0;">
                We hope to see you back soon!<br>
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
