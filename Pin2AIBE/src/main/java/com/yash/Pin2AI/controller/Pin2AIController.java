package com.yash.Pin2AI.controller;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class Pin2AIController extends TextWebSocketHandler {

    @Value("${ollama.url:http://127.0.0.1:11434/api/generate}")
    private String ollamaUrl;

    @Value("${ollama.model:llama3.2:3b}")
    private String ollamaModel;

    @Value("${gemini.api.key:}")
    private String apiKey;

    // Configured RestTemplate with snappy connect timeout for localhost
    private final RestTemplate restTemplate;

    public Pin2AIController() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2500); // 2.5s connect timeout to fail-fast if Ollama is down
        factory.setReadTimeout(120000);  // 120s read timeout for long generations
        this.restTemplate = new RestTemplate(factory);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String userInput = message.getPayload().trim();
        System.out.println("[Pin2AI WS] Received user prompt: " + userInput);

        // Instant ping response
        if (userInput.equalsIgnoreCase("ping")) {
            session.sendMessage(new TextMessage("pong"));
            return;
        }

        String response = callAiForAnswer(userInput);
        System.out.println("[Pin2AI WS] Sending response to client (" + response.length() + " chars)");
        session.sendMessage(new TextMessage(response));
    }

    private String callAiForAnswer(String userInput) {
        if (userInput == null || userInput.isBlank()) {
            return new JSONObject().put("error", "Empty prompt received.").toString();
        }

        // ====================================================================
        // 1. Primary: Local Ollama (Fast, Private, Offline, Zero API quota)
        // ====================================================================
        try {
            JSONObject ollamaPayload = new JSONObject();
            ollamaPayload.put("model", ollamaModel);
            ollamaPayload.put("prompt", userInput);
            ollamaPayload.put("stream", false);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> entity = new HttpEntity<>(ollamaPayload.toString(), headers);

            System.out.println("[Pin2AI] Calling Local Ollama [" + ollamaModel + "] at " + ollamaUrl + "...");
            ResponseEntity<String> response = restTemplate.exchange(ollamaUrl, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                System.out.println("[Pin2AI] Local Ollama replied successfully!");
                return response.getBody();
            }
        } catch (Exception ollamaEx) {
            System.err.println("[Pin2AI] Local Ollama unavailable (" + ollamaEx.getMessage() + "), trying fallback...");
        }

        // ====================================================================
        // 2. Fallback: Google Gemini API (if Ollama is stopped)
        // ====================================================================
        if (apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("AQ.")) {
            try {
                String geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey;
                JSONObject textPart = new JSONObject().put("text", userInput);
                JSONArray parts = new JSONArray().put(textPart);
                JSONObject content = new JSONObject().put("parts", parts);
                JSONArray contents = new JSONArray().put(content);
                JSONObject root = new JSONObject().put("contents", contents);

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                HttpEntity<String> entity = new HttpEntity<>(root.toString(), headers);

                System.out.println("[Pin2AI] Calling Google Gemini API fallback...");
                ResponseEntity<String> response = restTemplate.exchange(geminiUrl, HttpMethod.POST, entity, String.class);
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    System.out.println("[Pin2AI] Gemini replied successfully!");
                    return response.getBody();
                }
            } catch (Exception geminiEx) {
                System.err.println("[Pin2AI] Gemini fallback failed: " + geminiEx.getMessage());
            }
        }

        // ====================================================================
        // 3. Clear, Actionable Error Message for User
        // ====================================================================
        String errorNotice = "Local Ollama engine is not running.\n\n"
                + "Please start Ollama on your machine:\n"
                + "1. Open a new terminal and run:\n"
                + "   ```bash\n"
                + "   ollama serve\n"
                + "   ```\n"
                + "2. Or launch **Ollama** from your Windows Start Menu / System Tray.\n\n"
                + "Once Ollama is running, send your message again!";

        return new JSONObject()
                .put("error", errorNotice)
                .toString();
    }
}
