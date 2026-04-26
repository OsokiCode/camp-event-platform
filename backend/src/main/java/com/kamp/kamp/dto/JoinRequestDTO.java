package com.kamp.kamp.dto;

import lombok.Data;

import java.util.List;

@Data
public class JoinRequestDTO {
    private Long campId;
    private String message;
    private List<String> itemsProvided;
    private String joinStartDate;
    private String joinEndDate;
}