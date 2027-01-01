package com.example.planner.ai.rag;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** 긴 본문에서 서로 다른 질문 조각이 가장 많이 모인 구간을 잘라낸다. */
public final class NoteExcerpt {

	private NoteExcerpt() {
	}

	public static String cut(String content, String question, int length) {
		if (content.length() <= length) {
			return content;
		}
		Set<String> wanted = new HashSet<>(Tokenizer.tokenize(question));
		List<Tokenizer.Token> matches = Tokenizer.tokens(content).stream()
				.filter(token -> wanted.contains(token.text()))
				.toList();

		int most = 0;
		int spanStart = 0;
		int spanEnd = 0;
		for (int i = 0; i < matches.size(); i++) {
			Set<String> seen = new HashSet<>();
			int from = matches.get(i).position();
			for (int j = i; j < matches.size() && matches.get(j).end() - from <= length; j++) {
				// 종류가 늘 때만 갱신하므로, 같은 수면 앞쪽의 가장 좁은 범위가 남는다.
				if (seen.add(matches.get(j).text()) && (seen.size() > most
						|| seen.size() == most && from <= spanEnd && matches.get(j).end() - from < spanEnd - spanStart)) {
					most = seen.size();
					spanStart = from;
					spanEnd = matches.get(j).end();
				}
			}
		}

		// 모인 조각들이 가운데 오게 한다. 일치가 없으면 앞에서 자른다.
		int start = most == 0 ? 0 : spanStart - (length - (spanEnd - spanStart)) / 2;
		start = Math.max(0, Math.min(start, content.length() - length));
		int end = start + length;
		// 이모지처럼 두 칸인 글자는 중간에서 자르지 않는다.
		if (Character.isLowSurrogate(content.charAt(start))) {
			start++;
		}
		if (Character.isHighSurrogate(content.charAt(end - 1))) {
			end--;
		}
		return content.substring(start, end);
	}
}
