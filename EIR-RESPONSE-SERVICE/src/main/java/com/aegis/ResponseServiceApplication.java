package com.aegis;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
public class ResponseServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(ResponseServiceApplication.class, args);
		System.out.println(">>> Aegis EIR-RESPONSE-SERVICE (Orchestrator) running on port 8005 <<<");
	}

}
