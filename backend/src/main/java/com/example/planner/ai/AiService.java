package com.example.planner.ai;

import org.springframework.stereotype.Service;

import com.example.planner.note.NoteService;
import com.example.planner.note.StudyNote;

@Service
public class AiService {

	private final NoteService noteService;
	private final LlmClient llmClient;

	public AiService(NoteService noteService, LlmClient llmClient) {
		this.noteService = noteService;
		this.llmClient = llmClient;
	}

	// LLM 응답을 기다리는 동안 DB 연결을 잡지 않도록 @Transactional을 붙이지 않는다.
	public String summarizeNote(Long noteId) {
		StudyNote note = noteService.getEntity(noteId);
		return llmClient.generate(PromptTemplates.SUMMARY_SYSTEM,
				PromptTemplates.summaryUser(note.getTitle(), note.getContent()));
	}
}
