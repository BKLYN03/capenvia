package com.destimatch.auth.service;

public final class PasswordResetEmailTemplate {

    private PasswordResetEmailTemplate() {
    }

    public static String renderHtml(String resetUrl) {
        String safeUrl = escapeHtml(resetUrl);
        String safeLogoUrl = escapeHtml(getOrigin(resetUrl) + "/brand/eclaireur.svg");
        return """
                <!doctype html>
                <html lang="fr">
                  <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <meta name="color-scheme" content="light">
                    <title>Réinitialiser votre mot de passe CapEnvia</title>
                  </head>
                  <body style="margin:0;padding:0;background-color:#fff8f2;font-family:Arial,Helvetica,sans-serif;color:#371847">
                    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="width:100%%;background-color:#fff8f2">
                      <tr><td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="width:100%%;max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #eee4f2;border-radius:20px">
                          <tr><td align="center" style="padding:30px 24px 24px;text-align:center;background-color:#f3eafd;border-radius:20px 20px 0 0">
                            <img src="%s" width="56" height="56" alt="" style="display:block;width:56px;height:56px;margin:0 auto 10px;border:0">
                            <div style="font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.2;font-weight:bold;letter-spacing:-.5px;color:#371847">CapEnvia</div>
                            <div style="margin-top:5px;font-size:13px;line-height:1.5;color:#68576f">Vos envies donnent le cap.</div>
                          </td></tr>
                          <tr><td align="center" style="padding:28px 28px 0;text-align:center">
                            <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto">
                              <tr>
                                <td align="center" valign="middle"><span style="display:block;width:10px;height:10px;border-radius:50%%;background-color:#f06e69;font-size:0;line-height:0">&nbsp;</span></td>
                                <td width="38" style="width:38px;border-top:2px dotted #d8cadf;font-size:0;line-height:0">&nbsp;</td>
                                <td align="center" valign="middle" style="font-size:20px;line-height:24px;color:#7843cf">&#9992;</td>
                                <td width="38" style="width:38px;border-top:2px dotted #d8cadf;font-size:0;line-height:0">&nbsp;</td>
                                <td align="center" valign="middle"><span style="display:block;width:10px;height:10px;border-radius:50%%;background-color:#ffb76b;font-size:0;line-height:0">&nbsp;</span></td>
                              </tr>
                            </table>
                          </td></tr>
                          <tr><td align="center" style="padding:22px 28px 0;text-align:center">
                            <div style="display:inline-block;padding:6px 11px;border-radius:99px;background-color:#f3eafd;color:#7843cf;font-size:11px;line-height:1.4;font-weight:bold;letter-spacing:.08em">SÉCURITÉ DU COMPTE</div>
                            <h1 style="margin:15px 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;font-weight:600;color:#371847">Un nouveau départ, en toute sérénité.</h1>
                            <p style="margin:0;font-size:15px;line-height:1.7;color:#68576f">Nous avons reçu une demande de réinitialisation du mot de passe de votre compte CapEnvia. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.</p>
                          </td></tr>
                          <tr><td align="center" style="padding:22px 24px 0;text-align:center">
                            <a href="%s" style="display:inline-block;padding:14px 25px;border:1px solid #371847;border-radius:999px;background-color:#371847;color:#ffffff;text-decoration:none;font-size:15px;line-height:1.4;font-weight:bold">Choisir un nouveau mot de passe</a>
                          </td></tr>
                          <tr><td align="center" style="padding:20px 28px 0;text-align:center">
                            <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" border="0" style="width:100%%;background-color:#fff8f2;border:1px solid #f3eafd;border-radius:12px">
                              <tr><td align="center" style="padding:14px 16px;text-align:center;font-size:13px;line-height:1.6;color:#68576f"><strong style="color:#371847">Ce lien est valable 30 minutes</strong><br>et ne peut être utilisé qu’une seule fois.</td></tr>
                            </table>
                          </td></tr>
                          <tr><td align="center" style="padding:20px 28px 0;text-align:center">
                            <p style="margin:0;font-size:13px;line-height:1.65;color:#68576f">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
                            <p style="margin:8px 0 0;word-break:break-all;font-size:12px;line-height:1.6;color:#7843cf"><a href="%s" style="color:#7843cf;text-decoration:underline">%s</a></p>
                          </td></tr>
                          <tr><td align="center" style="padding:18px 28px 28px;text-align:center">
                            <p style="margin:0;font-size:13px;line-height:1.65;color:#68576f">Vous n’êtes pas à l’origine de cette demande ? Vous pouvez ignorer cet e-mail ; votre mot de passe restera inchangé.</p>
                          </td></tr>
                          <tr><td align="center" style="padding:17px 24px;border-top:1px solid #eee4f2;text-align:center;font-size:12px;line-height:1.6;color:#887b8d">CapEnvia · Le bon voyage commence par le bon cap.</td></tr>
                        </table>
                      </td></tr>
                    </table>
                  </body>
                </html>
                """.formatted(safeLogoUrl, safeUrl, safeUrl, safeUrl);
    }

    public static String renderText(String resetUrl) {
        return """
                Réinitialisation de votre mot de passe CapEnvia

                Nous avons reçu une demande de réinitialisation du mot de passe de votre compte.
                Utilisez le lien suivant dans les 30 minutes :
                %s

                Ce lien ne peut être utilisé qu'une seule fois. Si vous n'êtes pas à l'origine de cette demande,
                ignorez cet e-mail ; votre mot de passe restera inchangé.
                """.formatted(resetUrl);
    }

    private static String escapeHtml(String value) {
        return value.replace("&", "&amp;")
                .replace("\"", "&quot;")
                .replace("<", "&lt;")
                .replace(">", "&gt;");
    }

    private static String getOrigin(String url) {
        int schemeSeparator = url.indexOf("://");
        if (schemeSeparator < 1) {
            throw new IllegalArgumentException("Reset URL must be absolute.");
        }

        int authorityStart = schemeSeparator + 3;
        int originEnd = url.length();
        for (char delimiter : new char[]{'/', '?', '#'}) {
            int delimiterIndex = url.indexOf(delimiter, authorityStart);
            if (delimiterIndex >= 0 && delimiterIndex < originEnd) {
                originEnd = delimiterIndex;
            }
        }

        return url.substring(0, originEnd);
    }
}
