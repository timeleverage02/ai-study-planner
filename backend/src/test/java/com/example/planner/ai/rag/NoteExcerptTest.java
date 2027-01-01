package com.example.planner.ai.rag;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class NoteExcerptTest {

	private static final String FILLER = "가나 ".repeat(1000);

	@Test
	void 가장_많이_모인_곳을_가운데_둔다() {
		String content = "격리 " + FILLER + "기본 격리 수준 정답 " + FILLER;

		String excerpt = NoteExcerpt.cut(content, "기본 격리 수준", 1500);

		assertThat(excerpt).hasSize(1500);
		assertThat(excerpt.indexOf("정답")).isBetween(600, 900);
	}

	@Test
	void 같은_수면_앞쪽을_고른다() {
		String content = FILLER + "격리 첫째 " + FILLER + "격리 둘째 " + FILLER;

		assertThat(NoteExcerpt.cut(content, "격리", 1500)).contains("첫째").doesNotContain("둘째");
	}

	@Test
	void 일치가_없으면_앞에서_자른다() {
		assertThat(NoteExcerpt.cut(FILLER, "파드", 1500)).isEqualTo(FILLER.substring(0, 1500));
	}

	@Test
	void 한글과_영어의_경계에서_나눈다() {
		assertThat(Tokenizer.tokenize("MariaDB의 SQL문 B+트리")).containsExactly("mariadb", "sql", "트리");
	}
}
