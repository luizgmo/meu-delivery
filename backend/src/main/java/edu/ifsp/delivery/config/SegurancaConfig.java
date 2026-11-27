package edu.ifsp.delivery.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

import jakarta.servlet.DispatcherType;

@Configuration
public class SegurancaConfig {
	@Bean
	UserDetailsService usuarios(@Value("${DELIVERY_ADMIN_USER:}") String usuario,
			@Value("${DELIVERY_ADMIN_PASSWORD:}") String senha) {
		if (usuario.isBlank() || senha.isBlank()) {
			return new InMemoryUserDetailsManager();
		}
		String codificada = PasswordEncoderFactories.createDelegatingPasswordEncoder().encode(senha);
		return new InMemoryUserDetailsManager(User.withUsername(usuario).password(codificada)
				.roles("COZINHA").build());
	}

	@Bean
	SecurityFilterChain seguranca(HttpSecurity http) throws Exception {
		var api = PathPatternRequestMatcher.withDefaults().matcher("/api/**");
		http.authorizeHttpRequests(auth -> auth
				.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
				.requestMatchers(HttpMethod.GET, "/", "/cliente.css", "/favicon.ico", "/js/**",
						"/api/sessao", "/api/prato/cardapio", "/api/pedido/acompanhar/*").permitAll()
				.requestMatchers(HttpMethod.POST, "/api/pedido/visitante").permitAll()
				.anyRequest().hasRole("COZINHA"))
			.csrf(csrf -> csrf.spa().ignoringRequestMatchers("/api/pedido/visitante"))
			.exceptionHandling(ex -> ex
					.defaultAuthenticationEntryPointFor(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED), api)
					.accessDeniedHandler((request, response, exDenied) -> {
						var autenticacao = SecurityContextHolder.getContext().getAuthentication();
						boolean anonimo = autenticacao == null || autenticacao instanceof AnonymousAuthenticationToken;
						int status = api.matches(request) && anonimo ? 401 : 403;
						response.setStatus(status);
					}))
			.formLogin(form -> form
					.successHandler((request, response, auth) -> {
						if ("application/json".equals(request.getHeader("Accept"))) {
							response.setStatus(204);
						} else {
							response.sendRedirect(request.getContextPath() + "/pedido/listar");
						}
					})
					.failureHandler((request, response, exception) -> {
						if ("application/json".equals(request.getHeader("Accept"))) {
							response.setStatus(401);
						} else {
							response.sendRedirect(request.getContextPath() + "/login?error");
						}
					})
					.permitAll())
			.logout(logout -> logout
					.logoutSuccessHandler((request, response, auth) -> {
						if ("application/json".equals(request.getHeader("Accept"))) {
							response.setStatus(204);
						} else {
							response.sendRedirect(request.getContextPath() + "/");
						}
					})
					.permitAll());
		return http.build();
	}
}
