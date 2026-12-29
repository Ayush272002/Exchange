package com.ayushacharjya.exchange;

import java.io.IOException;
import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;

/** Keeps cookies and sends the CSRF token back, as the web app does. */
public class Browser {

    private final int port;
    private final CookieManager cookies = new CookieManager();
    private final HttpClient client = HttpClient.newBuilder().cookieHandler(cookies).build();

    public Browser(int port) {
        this.port = port;
    }

    public HttpResponse<String> register(String email, String password) throws IOException, InterruptedException {
        return post("/api/v1/auth/register", credentials(email, password), "application/json");
    }

    public HttpResponse<String> login(String email, String password) throws IOException, InterruptedException {
        var form = "email=" + encode(email) + "&password=" + encode(password);
        return post("/api/v1/auth/login", form, "application/x-www-form-urlencoded");
    }

    public HttpResponse<String> get(String path) throws IOException, InterruptedException {
        return client.send(HttpRequest.newBuilder(uri(path)).build(), BodyHandlers.ofString());
    }

    public HttpResponse<String> post(String path, String body, String type) throws IOException, InterruptedException {
        get("/api/v1/auth/me");
        var token = cookie("XSRF-TOKEN").getValue();
        return client.send(HttpRequest.newBuilder(uri(path))
                .header("Content-Type", type).header("X-XSRF-TOKEN", token)
                .POST(BodyPublishers.ofString(body)).build(), BodyHandlers.ofString());
    }

    public HttpCookie cookie(String name) {
        return cookies.getCookieStore().getCookies().stream()
                .filter(c -> c.getName().equals(name)).findFirst().orElseThrow();
    }

    public static String credentials(String email, String password) {
        return "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password);
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
