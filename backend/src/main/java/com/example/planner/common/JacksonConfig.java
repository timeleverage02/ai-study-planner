package com.example.planner.common;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.cfg.EnumFeature;

/** 잘못된 값을 알아서 바꿔 받지 않고 400 오류로 처리한다. */
@Configuration
public class JacksonConfig {

	@Bean
	JsonMapperBuilderCustomizer strictInput() {
		return builder -> builder
				// 정수 자리에 온 소수(600.9)를 버림 처리하지 않는다.
				.disable(DeserializationFeature.ACCEPT_FLOAT_AS_INT)
				// enum 자리에 온 숫자(2)를 순번으로 해석하지 않는다.
				.enable(EnumFeature.FAIL_ON_NUMBERS_FOR_ENUMS);
	}
}
