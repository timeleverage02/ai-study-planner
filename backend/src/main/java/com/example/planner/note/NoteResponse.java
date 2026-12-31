package com.example.planner.note;

import java.time.LocalDateTime;

public record NoteResponse(
		Long id,
		String title,
		String subject,
		String content,
		LocalDateTime createdAt) {

	static NoteResponse from(StudyNote note) {
		return new NoteResponse(note.getId(), note.getTitle(), note.getSubject(), note.getContent(),
				note.getCreatedAt());
	}
}
