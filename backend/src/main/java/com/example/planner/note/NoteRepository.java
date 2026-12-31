package com.example.planner.note;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteRepository extends JpaRepository<StudyNote, Long> {
}
