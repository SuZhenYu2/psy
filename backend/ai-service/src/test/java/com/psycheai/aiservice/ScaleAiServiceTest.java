
package com.psycheai.aiservice;

import com.psycheai.aiservice.dto.ScaleGenerationRequest;
import com.psycheai.aiservice.dto.ScaleGenerationResponse;
import com.psycheai.aiservice.service.ScaleAiServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScaleAiServiceTest {

    @Mock
    private ChatClient.Builder chatClientBuilder;

    @Mock
    private ChatClient chatClient;

    @Mock
    private ChatClient.ChatClientRequestSpec requestSpec;

    @Mock
    private ChatClient.CallResponseSpec callResponseSpec;

    private ObjectMapper objectMapper;
    private ScaleAiServiceImpl scaleAiService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        
        // Setup mock chain
        when(chatClientBuilder.build()).thenReturn(chatClient);
        
        scaleAiService = new ScaleAiServiceImpl(chatClientBuilder, objectMapper);
    }

    @Test
    void testGenerateScale_Success() {
        // Given
        ScaleGenerationRequest request = new ScaleGenerationRequest();
        request.setConstructName("抑郁倾向");
        request.setDescription("评估中学生抑郁倾向");
        request.setScaleType("mental_health");
        request.setItemCount(10);
        request.setReversedItemPercentage(20);
        request.setStyle("professional");
        request.setDifficulty("medium");
        request.setDimensions(Arrays.asList("情绪低落", "兴趣减退"));

        // When
        ScaleGenerationResponse response = scaleAiService.generateScale(request);

        // Then
        assertNotNull(response);
        assertNotNull(response.getScaleName());
        assertNotNull(response.getItems());
    }

    @Test
    void testGenerateScale_WithFallback_WhenAiFails() {
        // Given
        ScaleGenerationRequest request = new ScaleGenerationRequest();
        request.setConstructName("测试量表");
        request.setDescription("测试描述");
        request.setScaleType("mental_health");
        request.setItemCount(10);

        // When
        ScaleGenerationResponse response = scaleAiService.generateScale(request);

        // Then
        assertNotNull(response);
        assertEquals("测试量表量表", response.getScaleName());
        assertFalse(response.getItems().isEmpty());
    }

    @Test
    void testPreviewScale_Success() {
        // Given
        ScaleGenerationRequest request = new ScaleGenerationRequest();
        request.setConstructName("焦虑水平");
        request.setDescription("测试焦虑水平");
        request.setScaleType("mental_health");
        request.setItemCount(5);

        // When
        ScaleGenerationResponse response = scaleAiService.previewScale(request);

        // Then
        assertNotNull(response);
        assertNotNull(response.getItems());
        assertEquals(10, response.getItems().size());
    }

    @Test
    void testGenerateScale_WithEmptyDescription() {
        // Given
        ScaleGenerationRequest request = new ScaleGenerationRequest();
        request.setConstructName("测试");
        request.setDescription("");
        request.setScaleType("mental_health");
        request.setItemCount(10);

        // When
        ScaleGenerationResponse response = scaleAiService.generateScale(request);

        // Then
        assertNotNull(response);
        assertNotNull(response.getItems());
    }
}
