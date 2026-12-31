package com.example.planner.task;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
public class Task {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String title;

	@Column(length = 50)
	private String subject;

	private LocalDate dueDate;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private TaskStatus status = TaskStatus.TODO;

	@Column(nullable = false)
	private int estimatedMinutes;

	@Column(nullable = false, updatable = false)
	private LocalDateTime createdAt;

	protected Task() {
	}

	public Task(String title, String subject, LocalDate dueDate, TaskStatus status, int estimatedMinutes) {
		update(title, subject, dueDate, status, estimatedMinutes);
	}

	/** status가 null이면 현재 상태를 유지한다. */
	public void update(String title, String subject, LocalDate dueDate, TaskStatus status, int estimatedMinutes) {
		this.title = title;
		this.subject = subject;
		this.dueDate = dueDate;
		if (status != null) {
			this.status = status;
		}
		this.estimatedMinutes = estimatedMinutes;
	}

	public void changeStatus(TaskStatus status) {
		this.status = status;
	}

	@PrePersist
	void onCreate() {
		createdAt = LocalDateTime.now();
	}

	public Long getId() {
		return id;
	}

	public String getTitle() {
		return title;
	}

	public String getSubject() {
		return subject;
	}

	public LocalDate getDueDate() {
		return dueDate;
	}

	public TaskStatus getStatus() {
		return status;
	}

	public int getEstimatedMinutes() {
		return estimatedMinutes;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
}
