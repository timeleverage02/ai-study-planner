package com.example.planner.ai;

import java.util.List;
import java.util.Set;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.planner.ai.rag.NoteExcerpt;
import com.example.planner.ai.rag.NoteRetriever;
import com.example.planner.note.NoteService;
import com.example.planner.note.StudyNote;

@Service
public class AiService {

	static final String NO_NOTES = "관련된 노트를 찾지 못했습니다. 먼저 노트를 작성해 보세요.";
	private static final int SOURCE_LIMIT = 3;
	private static final int EXCERPT_LENGTH = 1500;
	/** [노트#1] 또는 [노트#1, 노트#2] */
	private static final Pattern CITATION = Pattern.compile("\\[\\s*노트\\s*#[^\\[\\]]*]");
	private static final Pattern NUMBER = Pattern.compile("\\d+");

	private final NoteService noteService;
	private final NoteRetriever noteRetriever;
	private final LlmClient llmClient;

	public AiService(NoteService noteService, NoteRetriever noteRetriever, LlmClient llmClient) {
		this.noteService = noteService;
		this.noteRetriever = noteRetriever;
		this.llmClient = llmClient;
	}

	// LLM 응답을 기다리는 동안 DB 연결을 잡지 않도록 @Transactional을 붙이지 않는다.
	public String summarizeNote(Long noteId) {
		StudyNote note = noteService.getEntity(noteId);
		return llmClient.generate(PromptTemplates.SUMMARY_SYSTEM,
				PromptTemplates.summaryUser(note.getTitle(), note.getContent()));
	}

	public AskResponse ask(String question) {
		List<NoteRetriever.Result> found = noteRetriever.search(question, SOURCE_LIMIT);
		if (found.isEmpty()) {
			return new AskResponse(NO_NOTES, List.of());
		}
		List<String> notes = found.stream()
				.map(NoteRetriever.Result::note)
				.map(note -> PromptTemplates.askNote(note.getId(), note.getTitle(),
						NoteExcerpt.cut(note.getContent(), question, EXCERPT_LENGTH)))
				.toList();
		String answer = llmClient.generate(PromptTemplates.ASK_SYSTEM, PromptTemplates.askUser(question, notes))
				.strip();
		if (isNoAnswer(answer)) {
			return new AskResponse(PromptTemplates.NO_ANSWER, List.of());
		}
		return new AskResponse(answer, citedSources(answer, found));
	}

	/** 인용 표시, 따옴표, 마침표, 공백을 빼고 "찾을 수 없습니다" 문장만 남는지 본다. */
	private boolean isNoAnswer(String answer) {
		String ignored = "[\\s\"'“”‘’.]";
		return CITATION.matcher(answer).replaceAll("").replaceAll(ignored, "")
				.equals(PromptTemplates.NO_ANSWER.replaceAll(ignored, ""));
	}

	/** 검색 점수 순서를 지키며, 답변에 인용된 노트만 담는다. */
	private List<AskResponse.Source> citedSources(String answer, List<NoteRetriever.Result> found) {
		Set<String> cited = CITATION.matcher(answer).results()
				.flatMap(citation -> NUMBER.matcher(citation.group()).results())
				.map(MatchResult::group)
				.collect(Collectors.toSet());
		return found.stream()
				.filter(result -> cited.contains(String.valueOf(result.note().getId())))
				.map(result -> new AskResponse.Source(result.note().getId(), result.note().getTitle(), result.score()))
				.toList();
	}
}
