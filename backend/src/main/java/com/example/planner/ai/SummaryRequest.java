package com.example.planner.ai;

import jakarta.validation.constraints.NotNull;

public record SummaryRequest(
		@NotNull(message = "노트를 선택하세요")
		Long noteId) {
}
