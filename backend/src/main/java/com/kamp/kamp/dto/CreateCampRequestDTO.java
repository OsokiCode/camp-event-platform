package com.kamp.kamp.dto;

import lombok.Data;

@Data
public class CreateCampRequestDTO {
    private String title;
    private String description;
    private String location;
    private String startDate;
    private String endDate;
}
