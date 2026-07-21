export const ticketConfirmationTemplate = {
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ticket Confirmation</title>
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
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">Your Tickets Are Ready!</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hi {{firstName}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Thank you for your purchase! Your tickets for <strong>{{eventTitle}}</strong> are confirmed.
              </p>
              
              <!-- Event Details Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Event Details</h3>
                    <table width="100%" cellpadding="5" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Event:</td>
                        <td style="color: #111827; font-size: 14px; font-weight: bold; padding: 5px 0;">{{eventTitle}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Date:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{eventDate}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Time:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{eventTime}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Venue:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{venueName}}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; padding: 5px 0;">Address:</td>
                        <td style="color: #111827; font-size: 14px; padding: 5px 0;">{{venueAddress}}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Ticket Details -->
              <h3 style="color: #111827; margin: 20px 0 15px 0; font-size: 18px;">Your Tickets</h3>
              <p style="color: #4b5563; font-size: 14px; margin: 0 0 10px 0;">
                Number of tickets: <strong>{{ticketCount}}</strong>
              </p>
              <p style="color: #4b5563; font-size: 14px; margin: 0 0 10px 0;">
                Order number: <strong>{{orderNumber}}</strong>
              </p>
              <p style="color: #4b5563; font-size: 14px; margin: 0 0 20px 0;">
                Total amount: <strong>{{totalAmount}} {{currency}}</strong>
              </p>
              
              <!-- QR Code Display Section -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border: 2px solid #ea580c; border-radius: 8px; margin: 20px 0;">
                <tr>
                  <td style="padding: 25px; text-align: center;">
                    <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 18px;">Your QR Code</h3>
                    <p style="color: #6b7280; font-size: 14px; margin: 0 0 15px 0;">
                      Present this QR code at the venue entrance
                    </p>
                    <div style="background-color: #ffffff; padding: 15px; display: inline-block; border-radius: 8px;">
                      <img src="{{qrCodeUrl}}" alt="Ticket QR Code" style="width: 200px; height: 200px; display: block;" />
                    </div>
                    <p style="color: #6b7280; font-size: 12px; margin: 15px 0 0 0; font-style: italic;">
                      Ticket ID: {{ticketId}}
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- Important Notice -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; margin: 20px 0;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.5;">
                      <strong>Important:</strong> Please present your QR code at the venue entrance. You can access your tickets anytime from your dashboard.
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{dashboardUrl}}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-size: 16px; font-weight: bold;">
                      View My Tickets
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                If you have any questions, please don't hesitate to contact us.
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 10px 0 0 0;">
                See you at the event!<br>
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
