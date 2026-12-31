package com.example.planner.task;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(
		Long id,
		String title,
		String subject,
		LocalDate dueDate,
		TaskStatus status,
		int estimatedMinutes,
		LocalDateTime createdAt) {

	static TaskResponse from(Task task) {
		return new TaskResponse(task.getId(), task.getTitle(), task.getSubject(), task.getDueDate(),
				task.getStatus(), task.getEstimatedMinutes(), task.getCreatedAt());
	}
}
