package com.example.planner.note;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.planner.common.NotFoundException;

@Service
@Transactional(readOnly = true)
public class NoteService {

	private final NoteRepository noteRepository;

	public NoteService(NoteRepository noteRepository) {
		this.noteRepository = noteRepository;
	}

	/** 최신순. 생성 시각이 같으면 id가 큰 것을 먼저 둔다. */
	public List<NoteResponse> findAll() {
		Sort sort = Sort.by(Sort.Direction.DESC, "createdAt", "id");
		return noteRepository.findAll(sort).stream().map(NoteResponse::from).toList();
	}

	/** AI 질문의 노트 검색에서 사용한다. */
	public List<StudyNote> findAllEntities() {
		return noteRepository.findAll();
	}

	public NoteResponse findById(Long id) {
		return NoteResponse.from(getEntity(id));
	}

	@Transactional
	public NoteResponse create(NoteRequest request) {
		StudyNote note = new StudyNote(request.title(), request.subject(), request.content());
		return NoteResponse.from(noteRepository.save(note));
	}

	@Transactional
	public void delete(Long id) {
		noteRepository.delete(getEntity(id));
	}

	/** AI 요약 기능에서도 사용한다. */
	public StudyNote getEntity(Long id) {
		return noteRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("공부 노트를 찾을 수 없습니다. id=" + id));
	}
}
