package com.example.planner.ai.rag;

import java.util.List;
import java.util.Locale;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/** 검색에 쓸 조각을 만든다. */
public final class Tokenizer {

	/** 한글 묶음, 또는 한글이 아닌 문자·숫자 묶음. 둘의 경계에서도 나뉜다. */
	private static final Pattern WORD = Pattern.compile("(\\p{IsHangul}+)|[[\\p{L}\\p{N}]&&[^\\p{IsHangul}]]+");

	/** position은 원문에서 조각이 시작하는 위치다. */
	record Token(String text, int position) {

		int end() {
			return position + text.length();
		}
	}

	private Tokenizer() {
	}

	public static List<String> tokenize(String text) {
		return tokens(text).stream().map(Token::text).toList();
	}

	static List<Token> tokens(String text) {
		return WORD.matcher(text).results().flatMap(Tokenizer::split).toList();
	}

	private static Stream<Token> split(MatchResult word) {
		String value = word.group();
		// 한 글자는 버린다.
		if (value.codePointCount(0, value.length()) < 2) {
			return Stream.empty();
		}
		// 영어·숫자는 단어 그대로, 한글은 두 글자씩 겹치게 자른다.
		if (word.group(1) == null) {
			return Stream.of(new Token(value.toLowerCase(Locale.ROOT), word.start()));
		}
		return IntStream.range(0, value.length() - 1)
				.mapToObj(i -> new Token(value.substring(i, i + 2), word.start() + i));
	}
}
