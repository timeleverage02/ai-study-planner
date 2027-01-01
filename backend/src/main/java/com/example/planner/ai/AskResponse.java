package com.example.planner.ai;

import java.util.List;

public record AskResponse(String answer, List<Source> sources) {

	public record Source(Long id, String title, double score) {
	}
}
