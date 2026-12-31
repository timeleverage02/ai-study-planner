package com.example.planner.ai.gemini;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.example.planner.ai.LlmClient;
import com.example.planner.ai.gemini.GeminiDtos.Candidate;
import com.example.planner.ai.gemini.GeminiDtos.Content;
import com.example.planner.ai.gemini.GeminiDtos.GenerateRequest;
import com.example.planner.ai.gemini.GeminiDtos.GenerateResponse;
import com.example.planner.ai.gemini.GeminiDtos.GenerationConfig;
import com.example.planner.ai.gemini.GeminiDtos.Part;

@Component
public class GeminiClient implements LlmClient {

	private static final String BASE_URL = "https://generativelanguage.googleapis.com";
	private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(5);
	private static final Duration READ_TIMEOUT = Duration.ofSeconds(60);

	private final RestClient restClient;
	private final String apiKey;
	private final String model;

	public GeminiClient(@Value("${gemini.api-key}") String apiKey, @Value("${gemini.model}") String model) {
		JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
				HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
		requestFactory.setReadTimeout(READ_TIMEOUT);
		this.restClient = RestClient.builder()
				.baseUrl(BASE_URL)
				.requestFactory(requestFactory)
				.build();
		this.apiKey = apiKey;
		this.model = model;
	}

	@Override
	public String generate(String systemPrompt, String userPrompt, boolean jsonOutput) {
		Content system = systemPrompt == null || systemPrompt.isBlank()
				? null
				: new Content(null, List.of(Part.ofText(systemPrompt)));
		GenerateRequest request = new GenerateRequest(
				system,
				List.of(new Content("user", List.of(Part.ofText(userPrompt)))),
				null,
				jsonOutput ? new GenerationConfig("application/json") : null);
		return extractText(call(request));
	}

	private GenerateResponse call(GenerateRequest request) {
		// 키가 없어도 서버는 뜨고, AI 기능을 부를 때만 실패한다.
		if (apiKey.isBlank()) {
			throw new IllegalStateException("Gemini API 키가 없습니다. GEMINI_API_KEY를 설정하세요.");
		}
		return restClient.post()
				.uri("/v1beta/models/{model}:generateContent", model)
				.header("x-goog-api-key", apiKey)
				.contentType(MediaType.APPLICATION_JSON)
				.body(request)
				.retrieve()
				.body(GenerateResponse.class);
	}

	/** 생각(thought) 부분을 뺀 답변 글자만 이어 붙인다. */
	private String extractText(GenerateResponse response) {
		if (response == null || response.candidates() == null || response.candidates().isEmpty()) {
			String reason = response == null || response.promptFeedback() == null
					? null
					: response.promptFeedback().blockReason();
			throw new IllegalStateException("Gemini 응답에 답변이 없습니다. blockReason=" + reason);
		}
		Candidate candidate = response.candidates().get(0);
		String finishReason = candidate.finishReason();
		// 중간에 잘린 답(MAX_TOKENS 등)은 성공으로 넘기지 않는다.
		if (finishReason != null && !finishReason.equals("STOP")) {
			throw new IllegalStateException("Gemini가 답변을 끝내지 못했습니다. finishReason=" + finishReason);
		}
		String text = candidate.content() == null || candidate.content().parts() == null
				? ""
				: candidate.content().parts().stream()
						.filter(part -> !Boolean.TRUE.equals(part.thought()))
						.map(Part::text)
						.filter(Objects::nonNull)
						.collect(Collectors.joining());
		if (text.isEmpty()) {
			throw new IllegalStateException("Gemini 응답에 글자가 없습니다. finishReason=" + finishReason);
		}
		return text;
	}
}
