package com.example.planner.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AskRequest(
		@NotBlank(message = "질문을 입력하세요")
		@Size(max = 500, message = "질문은 500자 이하로 입력하세요")
		String question) {
}
