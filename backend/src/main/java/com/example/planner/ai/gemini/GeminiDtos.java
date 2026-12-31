package com.example.planner.ai.gemini;

import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;

/** generateContent 요청/응답. null인 칸은 보내지 않고, 모르는 응답 칸은 무시한다. */
public final class GeminiDtos {

	private GeminiDtos() {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	public record GenerateRequest(
			Content systemInstruction,
			List<Content> contents,
			List<Tool> tools,
			GenerationConfig generationConfig) {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	@JsonIgnoreProperties(ignoreUnknown = true)
	public record Content(String role, List<Part> parts) {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	@JsonIgnoreProperties(ignoreUnknown = true)
	public record Part(
			String text,
			Boolean thought,
			FunctionCall functionCall,
			FunctionResponse functionResponse,
			String thoughtSignature) {

		public static Part ofText(String text) {
			return new Part(text, null, null, null, null);
		}
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	@JsonIgnoreProperties(ignoreUnknown = true)
	public record FunctionCall(String id, String name, Map<String, Object> args) {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	@JsonIgnoreProperties(ignoreUnknown = true)
	public record FunctionResponse(String id, String name, Map<String, Object> response) {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	public record Tool(List<FunctionDeclaration> functionDeclarations) {
	}

	/** parameters는 JSON 스키마 모양의 Map이다. */
	@JsonInclude(JsonInclude.Include.NON_NULL)
	public record FunctionDeclaration(String name, String description, Map<String, Object> parameters) {
	}

	@JsonInclude(JsonInclude.Include.NON_NULL)
	public record GenerationConfig(String responseMimeType) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record GenerateResponse(List<Candidate> candidates, PromptFeedback promptFeedback) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record Candidate(Content content, String finishReason) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record PromptFeedback(String blockReason) {
	}
}
