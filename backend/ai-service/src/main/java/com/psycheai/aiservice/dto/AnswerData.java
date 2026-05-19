
package com.psycheai.aiservice.dto;

import lombok.Data;

@Data
public class AnswerData {
    private Integer questionNo;
    private String stem;
    private String optionValue;
    private String textAnswer;
    private Double rawScore;
    private Double responseTime;
    private Boolean isChanged;
}
