package com.example.planner.task;

import jakarta.validation.constraints.NotNull;

public record StatusRequest(
		@NotNull(message = "상태를 입력하세요")
		TaskStatus status) {
}
