package com.example.planner.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import com.example.planner.ai.rag.NoteRetriever;
import com.example.planner.note.NoteService;
import com.example.planner.note.StudyNote;

class AiServiceAskTest {

	private final NoteService noteService = mock(NoteService.class);
	private final LlmClient llmClient = mock(LlmClient.class);
	private final AiService aiService = new AiService(noteService, new NoteRetriever(noteService), llmClient);

	private void notes(long... ids) {
		List<StudyNote> notes = java.util.Arrays.stream(ids).mapToObj(id -> {
			StudyNote note = new StudyNote("격리", null, "고립성");
			ReflectionTestUtils.setField(note, "id", id);
			return note;
		}).toList();
		when(noteService.findAllEntities()).thenReturn(notes);
	}

	@Test
	void 관련_노트가_없으면_AI를_부르지_않는다() {
		notes(1);

		assertThat(aiService.ask("파드").answer()).isEqualTo(AiService.NO_NOTES);
		verifyNoInteractions(llmClient);
	}

	@Test
	void 동점이면_최신_노트_셋_중_인용한_것만_담는다() {
		notes(1, 2, 3, 4);
		when(llmClient.generate(anyString(), anyString())).thenReturn("답 [노트#1, 노트#2, 노트#4, 노트#99]");

		assertThat(aiService.ask("격리").sources()).extracting(AskResponse.Source::id).containsExactly(4L, 2L);
	}

	@Test
	void 찾을_수_없다는_답은_정해진_문장만_남긴다() {
		notes(1);
		when(llmClient.generate(anyString(), anyString())).thenReturn("\"노트에서 찾을 수 없습니다.\" [노트#1]");

		AskResponse response = aiService.ask("격리");

		assertThat(response.answer()).isEqualTo(PromptTemplates.NO_ANSWER);
		assertThat(response.sources()).isEmpty();
	}
}
