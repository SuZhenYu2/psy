package com.psycheai.commonservice.dto;

import lombok.Data;

@Data
public class LoginResponse {

    private String token;
    private String tokenType = "Bearer";
    private UserInfo user;

    public LoginResponse(String token, UserInfo user) {
        this.token = token;
        this.user = user;
    }

    @Data
    public static class UserInfo {
        private Long id;
        private String username;
        private String email;
    }
}