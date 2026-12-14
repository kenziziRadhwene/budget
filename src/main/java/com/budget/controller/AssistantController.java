
package com.budget.controller;

import com.budget.dto.request.AssistantRequest;
import com.budget.dto.response.AssistantResponse;
import com.budget.service.AssistantService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assistant")
public class AssistantController {

    private final AssistantService assistantService;

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    @PostMapping
    public AssistantResponse poserQuestion(
            @Valid @RequestBody AssistantRequest request,
            Authentication auth) {

        String reponse = assistantService.repondre(request.message());

        return new AssistantResponse(reponse);
    }
}
