package com.destimatch.auth.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class PasswordResetEmailTemplateTest {

    @Test
    void htmlEmailIncludesBrandedResetActionAndExpiry() {
        String html = PasswordResetEmailTemplate.renderHtml("https://capenvia.example/reset?token=abc");

        assertTrue(html.contains("CapEnvia"));
        assertTrue(html.contains("src=\"https://capenvia.example/brand/eclaireur.svg\""));
        assertTrue(html.contains("Choisir un nouveau mot de passe"));
        assertTrue(html.contains("valable 30 minutes"));
        assertTrue(html.contains("href=\"https://capenvia.example/reset?token=abc\""));
    }

    @Test
    void htmlEmailEscapesResetUrl() {
        String html = PasswordResetEmailTemplate.renderHtml("https://example.test/?a=1&b=\"x\"");

        assertTrue(html.contains("https://example.test/?a=1&amp;b=&quot;x&quot;"));
    }
}
