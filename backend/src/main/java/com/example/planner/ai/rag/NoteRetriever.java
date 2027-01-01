package com.example.planner.ai.rag;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.example.planner.note.NoteService;
import com.example.planner.note.StudyNote;

/** 질문과 관련 있는 노트를 TF-IDF 점수로 찾는다. */
@Component
public class NoteRetriever {

	public record Result(StudyNote note, double score) {
	}

	/** 노트와 그 노트에 조각별로 나온 횟수. */
	private record Document(StudyNote note, Map<String, Long> counts) {
	}

	private final NoteService noteService;

	public NoteRetriever(NoteService noteService) {
		this.noteService = noteService;
	}

	/** 점수가 높은 순서, 같으면 최신 노트(id가 큰 것) 먼저. 0점은 뺀다. */
	public List<Result> search(String question, int limit) {
		List<Document> documents = noteService.findAllEntities().stream().map(this::toDocument).toList();
		Map<String, Double> weights = Tokenizer.tokenize(question).stream()
				.distinct()
				.collect(Collectors.toMap(Function.identity(), token -> rarity(token, documents)));

		Comparator<Result> order = Comparator.comparingDouble(Result::score)
				.thenComparing(result -> result.note().getId());
		return documents.stream()
				.map(document -> new Result(document.note(), score(document, weights)))
				.filter(result -> result.score() > 0)
				.sorted(order.reversed())
				.limit(limit)
				.toList();
	}

	private Document toDocument(StudyNote note) {
		// 제목은 두 번 센다.
		String text = String.join(" ", note.getTitle(), note.getTitle(), note.getContent());
		return new Document(note, Tokenizer.tokenize(text).stream()
				.collect(Collectors.groupingBy(Function.identity(), Collectors.counting())));
	}

	/** 드문 정도 = ln((전체 노트 수 + 1) / (그 조각이 있는 노트 수 + 1)) + 1 */
	private double rarity(String token, List<Document> documents) {
		long containing = documents.stream().filter(document -> document.counts().containsKey(token)).count();
		return Math.log((documents.size() + 1.0) / (containing + 1.0)) + 1;
	}

	private double score(Document document, Map<String, Double> weights) {
		return weights.entrySet().stream()
				.mapToDouble(entry -> document.counts().getOrDefault(entry.getKey(), 0L) * entry.getValue())
				.sum();
	}
}
