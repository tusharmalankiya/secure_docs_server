function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const {
      fullname,
      username,
      password,
      secret
    } = data;

    // Server authentication
    const serverSecret = PropertiesService
      .getScriptProperties()
      .getProperty("API_SECRET");

    if (!serverSecret || !secret || secret !== serverSecret) {
      return jsonResponse({
        success: false,
        message: "Unauthorized request"
      });
    }



    MailApp.sendEmail({
      to: "tusharmalankiya396@gmail.com",

      subject: `New User Account | SecureDocs - ${fullname}`,

      htmlBody: `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <title>New User Account</title>
  </head>

  <body style="
    margin:0;
    padding:0;
    background:#f5f7fa;
    font-family:Arial, Helvetica, sans-serif;
  ">

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:40px 20px;">

          <table 
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="
              background:#ffffff;
              border-radius:12px;
              overflow:hidden;
              box-shadow:0 4px 20px rgba(0,0,0,0.08);
            "
          >

            <!-- Header -->
            <tr>
              <td style="
                background:#0b3d91;
                padding:30px;
                color:white;
              ">

                <h1 style="
                  margin:0;
                  font-size:24px;
                ">
                  New User Account
                </h1>

                <p style="
                  margin:8px 0 0;
                  opacity:0.9;
                ">
                  SecureDocs
                </p>

              </td>
            </tr>


            <!-- Content -->
            <tr>
              <td style="padding:30px;">


                <h2 style="
                  margin-top:0;
                  color:#111827;
                  font-size:18px;
                ">
                  User Details
                </h2>


                <table width="100%" cellpadding="0" cellspacing="0">

                  <tr>
                    <td style="padding:10px 0;color:#6b7280;">
                      Name
                    </td>

                    <td style="
                      padding:10px 0;
                      color:#111827;
                      font-weight:600;
                    ">
                      ${escapeHtml(fullname)}
                    </td>
                  </tr>


                  <tr>
                    <td style="padding:10px 0;color:#6b7280;">
                      Username
                    </td>

                    <td style="padding:10px 0;">
                      ${escapeHtml(username)}
                    </td>
                  </tr>


                  <tr>
                    <td style="padding:10px 0;color:#6b7280;">
                      Password
                    </td>

                    <td style="padding:10px 0;">
                      ${escapeHtml(password)}
                    </td>
                  </tr>

                </table>


                <hr style="
                  border:none;
                  border-top:1px solid #e5e7eb;
                  margin:25px 0;
                ">

              </td>
            </tr>


            <!-- Footer -->
            <tr>
              <td style="
                padding:20px 30px;
                background:#f9fafb;
                color:#6b7280;
                font-size:13px;
              ">

                This is an automated notification from SecureDocs. Please do not reply to this email.

              </td>
            </tr>


          </table>

        </td>
      </tr>
    </table>


  </body>
  </html>
  `
    });


    return jsonResponse({
      success: true
    });


  } catch (error) {

    return jsonResponse({
      success: false,
      message: error.message
    });

  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

