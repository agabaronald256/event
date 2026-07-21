/**
 * System Alert Email Template
 * Used for notifying administrators about critical system issues
 */

export const systemAlertTemplate = {
  subject: (data: any) => `[${data.severity.toUpperCase()}] ${data.title}`,
  html: (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .severity-badge {
      display: inline-block;
      padding: 5px 15px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .severity-critical {
      background-color: #dc2626;
      color: white;
    }
    .severity-high {
      background-color: #ea580c;
      color: white;
    }
    .severity-medium {
      background-color: #f59e0b;
      color: white;
    }
    .severity-low {
      background-color: #3b82f6;
      color: white;
    }
    .content {
      background: white;
      padding: 30px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .alert-type {
      background-color: #f3f4f6;
      padding: 10px 15px;
      border-radius: 5px;
      margin: 20px 0;
      font-family: monospace;
      font-size: 14px;
    }
    .message-box {
      background-color: #fef2f2;
      border-left: 4px solid #dc2626;
      padding: 15px;
      margin: 20px 0;
    }
    .metadata {
      background-color: #f9fafb;
      padding: 15px;
      border-radius: 5px;
      margin: 20px 0;
      font-family: monospace;
      font-size: 12px;
      overflow-x: auto;
    }
    .timestamp {
      color: #6b7280;
      font-size: 14px;
      margin-top: 20px;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      text-align: center;
      border-radius: 0 0 10px 10px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      border-radius: 5px;
      margin: 20px 0;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="severity-badge severity-${data.severity}">
      ${data.severity} SEVERITY
    </div>
    <h1 style="margin: 10px 0;">${data.title}</h1>
  </div>
  
  <div class="content">
    <div class="alert-type">
      <strong>Alert Type:</strong> ${data.type.replace(/_/g, ' ').toUpperCase()}
    </div>
    
    <div class="message-box">
      <strong>Message:</strong><br>
      ${data.message}
    </div>
    
    ${data.metadata ? `
    <div>
      <strong>Additional Details:</strong>
      <div class="metadata">
        <pre>${data.metadata}</pre>
      </div>
    </div>
    ` : ''}
    
    <div class="timestamp">
      <strong>Timestamp:</strong> ${new Date(data.timestamp).toLocaleString()}
    </div>
    
    <div style="text-align: center;">
      <a href="${process.env.FRONTEND_URL || 'https://evinceevents.com'}/admin/monitoring" class="button">
        View Monitoring Dashboard
      </a>
    </div>
  </div>
  
  <div class="footer">
    <p style="margin: 0; color: #6b7280; font-size: 14px;">
      This is an automated alert from Evince Events Monitoring System
    </p>
    <p style="margin: 10px 0 0 0; color: #9ca3af; font-size: 12px;">
      © ${new Date().getFullYear()} Evince Events. All rights reserved.
    </p>
  </div>
</body>
</html>
  `
};

export default systemAlertTemplate;
