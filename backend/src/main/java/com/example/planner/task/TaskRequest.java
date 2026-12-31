package com.example.planner.task;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TaskRequest(
		@NotBlank(message = "제목을 입력하세요")
		@Size(max = 100, message = "제목은 100자 이하로 입력하세요")
		String title,

		@Size(max = 50, message = "과목은 50자 이하로 입력하세요")
		String subject,

		LocalDate dueDate,

		TaskStatus status,

		@NotNull(message = "예상 시간을 입력하세요")
		@Min(value = 0, message = "예상 시간은 0 이상이어야 합니다")
		@Max(value = 600, message = "예상 시간은 600 이하여야 합니다")
		Integer estimatedMinutes) {
}
