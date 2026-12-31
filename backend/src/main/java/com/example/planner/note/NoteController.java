package com.example.planner.note;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

	private final NoteService noteService;

	public NoteController(NoteService noteService) {
		this.noteService = noteService;
	}

	@GetMapping
	public List<NoteResponse> findAll() {
		return noteService.findAll();
	}

	@GetMapping("/{id}")
	public NoteResponse findById(@PathVariable Long id) {
		return noteService.findById(id);
	}

	@PostMapping
	public ResponseEntity<NoteResponse> create(@Valid @RequestBody NoteRequest request) {
		NoteResponse response = noteService.create(request);
		return ResponseEntity.created(URI.create("/api/notes/" + response.id())).body(response);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		noteService.delete(id);
	}
}
