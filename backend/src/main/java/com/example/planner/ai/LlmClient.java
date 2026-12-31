package com.example.planner.ai;

public interface LlmClient {

	/** jsonOutput이 true면 모델에게 JSON 형식의 답을 요청한다. */
	String generate(String systemPrompt, String userPrompt, boolean jsonOutput);

	default String generate(String systemPrompt, String userPrompt) {
		return generate(systemPrompt, userPrompt, false);
	}
}
