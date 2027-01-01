package com.example.planner.ai;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {

	private final AiService aiService;

	public AiController(AiService aiService) {
		this.aiService = aiService;
	}

	@PostMapping("/summary")
	public SummaryResponse summary(@Valid @RequestBody SummaryRequest request) {
		return new SummaryResponse(aiService.summarizeNote(request.noteId()));
	}

	@PostMapping("/ask")
	public AskResponse ask(@Valid @RequestBody AskRequest request) {
		return aiService.ask(request.question());
	}
}
