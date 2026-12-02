package com.yash.Pin2AI.config;

import com.yash.Pin2AI.controller.Pin2AIController;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final Pin2AIController pin2AIController;

    public WebSocketConfig(Pin2AIController pin2AIController) {
        this.pin2AIController = pin2AIController;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry){
            registry.addHandler(pin2AIController,"/chat").setAllowedOrigins("*");
    }
}

