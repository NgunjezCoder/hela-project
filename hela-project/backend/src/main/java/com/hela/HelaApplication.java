package com.hela;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class HelaApplication {
    public static void main(String[] args) {
        SpringApplication.run(HelaApplication.class, args);
    }
}
