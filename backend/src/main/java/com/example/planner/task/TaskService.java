package com.example.planner.task;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.planner.common.NotFoundException;

@Service
@Transactional(readOnly = true)
public class TaskService {

	private final TaskRepository taskRepository;

	public TaskService(TaskRepository taskRepository) {
		this.taskRepository = taskRepository;
	}

	public List<TaskResponse> findAll(TaskStatus status) {
		Sort sort = Sort.by("id");
		List<Task> tasks = status == null
				? taskRepository.findAll(sort)
				: taskRepository.findByStatus(status, sort);
		return tasks.stream().map(TaskResponse::from).toList();
	}

	public TaskResponse findById(Long id) {
		return TaskResponse.from(getTask(id));
	}

	@Transactional
	public TaskResponse create(TaskRequest request) {
		Task task = new Task(request.title(), request.subject(), request.dueDate(),
				request.status(), request.estimatedMinutes());
		return TaskResponse.from(taskRepository.save(task));
	}

	@Transactional
	public TaskResponse update(Long id, TaskRequest request) {
		Task task = getTask(id);
		task.update(request.title(), request.subject(), request.dueDate(),
				request.status(), request.estimatedMinutes());
		return TaskResponse.from(task);
	}

	@Transactional
	public TaskResponse changeStatus(Long id, StatusRequest request) {
		Task task = getTask(id);
		task.changeStatus(request.status());
		return TaskResponse.from(task);
	}

	@Transactional
	public void delete(Long id) {
		taskRepository.delete(getTask(id));
	}

	private Task getTask(Long id) {
		return taskRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("할 일을 찾을 수 없습니다. id=" + id));
	}
}
