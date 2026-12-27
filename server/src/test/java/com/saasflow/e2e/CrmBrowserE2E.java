package com.saasflow.e2e;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.*;
import org.openqa.selenium.support.ui.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;

import java.nio.file.*;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;
import static org.openqa.selenium.support.ui.ExpectedConditions.*;

@ActiveProfiles("test")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "saasflow.cors-origins=http://127.0.0.1:${e2e.webPort:4175}", "server.address=127.0.0.1", "spring.datasource.url=jdbc:h2:mem:e2e_${random.uuid};MODE=PostgreSQL",
        "spring.datasource.driver-class-name=org.h2.Driver", "spring.flyway.enabled=false",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@Sql(scripts="/db/migration/V2__catalog_and_plans.sql", executionPhase=Sql.ExecutionPhase.BEFORE_TEST_CLASS)
class CrmBrowserE2E {
    private static final String PASSWORD = "synthetic-password";
    @LocalServerPort int port;
    @Autowired TestRestTemplate http;
    private Process preview;
    private String origin;
    private WebDriver driver;
    private WebDriverWait wait;
    private String ownerEmail;
    private String ownerToken;

    @BeforeAll
    void buildAndServeVue(@TempDir Path temporary) throws Exception {
        Path ready = temporary.resolve("port");
        Path log = Path.of("target/e2e-preview.log").toAbsolutePath();
        preview = new ProcessBuilder("node", "e2e-preview.mjs", "http://127.0.0.1:" + port, ready.toString(),
                System.getProperty("e2e.webPort", "4175"))
                .directory(Path.of("../client").toFile()).redirectErrorStream(true)
                .redirectOutput(log.toFile()).start();
        new FluentWait<>(preview).withTimeout(Duration.ofSeconds(90)).until(process -> {
            if (!process.isAlive()) throw new IllegalStateException("Vite exited with " + process.exitValue() + ". See " + log);
            return Files.exists(ready);
        });
        origin = "http://127.0.0.1:" + Files.readString(ready).trim();
    }
    @AfterAll
    void stopPreview() throws Exception {
        if (preview != null) {
            preview.destroy();
            if (!preview.waitFor(5, TimeUnit.SECONDS)) preview.destroyForcibly().waitFor();
        }
    }

    @BeforeEach
    void openIndependentTenantAndBrowser() {
        ownerEmail = UUID.randomUUID() + "@example.test";
        ownerToken = post("/auth/register", null, Map.of("fullName", "Browser Owner",
                "companyName", "Browser Company", "email", ownerEmail, "password", PASSWORD), 201)
                .path("accessToken").asText();
        ChromeOptions options = new ChromeOptions();
        if (Boolean.parseBoolean(System.getProperty("e2e.headless", "true"))) options.addArguments("--headless=new");
        options.addArguments("--window-size=1280,900", "--disable-dev-shm-usage");
        driver = new ChromeDriver(options);
        wait = new WebDriverWait(driver, Duration.ofSeconds(15));
        driver.get(origin + "/login");
    }

    @AfterEach
    void closeBrowser() {
        if (driver != null) driver.quit();
        driver = null;
    }

    private JsonNode post(String path, String token, Map<String,String> body, int expected) {
        HttpHeaders headers = new HttpHeaders();
        if (token != null) headers.setBearerAuth(token);
        var response = http.postForEntity("/api/v1" + path, new HttpEntity<>(body, headers), JsonNode.class);
        assertEquals(expected, response.getStatusCode().value(), path);
        return response.getBody();
    }

    private By id(String testId) {
        return By.cssSelector("[data-testid='" + testId + "']");
    }

    private WebElement control(String testId) {
        return wait.until(elementToBeClickable(id(testId)));
    }

    private void login(String email, String password) {
        control("login-email").sendKeys(email);
        control("login-password").sendKeys(password);
        control("login-submit").click();
    }

    private void navigate(String screen) {
        control("nav-" + screen).click();
        assertTrue(wait.until(urlToBe(origin + "/" + screen)));
    }

    private WebElement row(String screen, String expectedText) {
        By rows = By.cssSelector("[data-testid^='" + screen + "-row-']");
        return wait.until(refreshed(d -> d.findElements(rows).stream()
                .filter(element -> element.getText().contains(expectedText)).findFirst().orElse(null)));
    }

    private void fillRegistration(String email, String password, String confirmation) {
        control("create-account").click();
        control("register-company").sendKeys("Registered Company");
        control("register-name").sendKeys("Registered Owner");
        control("register-email").sendKeys(email);
        control("register-password").sendKeys(password);
        control("register-confirm").sendKeys(confirmation);
    }

    @Test
    void registeredOwnerCanSignInToNewCompany() {
        String email = UUID.randomUUID() + "@example.test";
        fillRegistration(email, PASSWORD, PASSWORD);
        control("register-submit").click();

        assertTrue(wait.until(textToBe(id("register-success"), "Account created. Sign in to your workspace.")));
        login(email, PASSWORD);
        navigate("profile");
        assertTrue(wait.until(textToBePresentInElementLocated(By.cssSelector(".identity-card"), email)));
        assertTrue(wait.until(textToBePresentInElementLocated(By.cssSelector(".identity-card .badge"), "OWNER")));
    }

    @Test
    void invalidRegistrationRequiresFieldsValidEmailAndByteLimitedPassword() {
        control("create-account").click();
        control("register-submit").click();
        assertTrue(control("register-company").getDomProperty("validationMessage").length() > 0);

        control("register-company").sendKeys("Company Example");
        control("register-name").sendKeys("Member Example");
        WebElement email = control("register-email");
        email.sendKeys("invalid");
        control("register-submit").click();
        assertFalse(email.getDomProperty("validationMessage").isEmpty());

        email.clear();
        email.sendKeys(UUID.randomUUID() + "@example.test");
        String overLimit = "\u00e9".repeat(37);
        control("register-password").sendKeys(overLimit);
        control("register-confirm").sendKeys(overLimit);
        control("register-submit").click();
        assertTrue(wait.until(textToBe(id("register-error"), "Use a password of 8 to 72 UTF-8 bytes.")));
        assertEquals(origin + "/register", driver.getCurrentUrl());
    }

    @Test
    void differentConfirmationPreventsRegistration() {
        fillRegistration(UUID.randomUUID() + "@example.test", PASSWORD, "other-password");
        control("register-submit").click();
        assertTrue(wait.until(textToBe(id("register-error"), "Passwords do not match.")));
        assertEquals(origin + "/register", driver.getCurrentUrl());
    }

    @Test
    void duplicateRegistrationShowsEmailConflict() {
        fillRegistration(ownerEmail, PASSWORD, PASSWORD);
        control("register-submit").click();
        assertTrue(wait.until(textToBe(id("register-error"), "This email is already registered.")));
        assertEquals(origin + "/register", driver.getCurrentUrl());
    }

    @Test
    void validCredentialsOpenDashboard() {
        login(ownerEmail, PASSWORD);
        assertTrue(wait.until(urlToBe(origin + "/dashboard")));
        assertTrue(control("nav-profile").isDisplayed());
    }

    @Test
    void wrongPasswordShowsCredentialError() {
        login(ownerEmail, "incorrect-password");
        assertTrue(wait.until(textToBe(id("account-message"), "Invalid credentials or session")));
        assertEquals(origin + "/login", driver.getCurrentUrl());
    }

    @Test
    void ownerCreatesReadsEditsAndDeletesCustomer() {
        login(ownerEmail, PASSWORD);
        navigate("customers");
        control("customers-create").click();
        control("field-name").sendKeys("Original Customer");
        control("record-submit").click();
        String rowId = row("customers", "Original Customer").getDomAttribute("data-testid");
        String customerId = rowId.substring("customers-row-".length());

        control("customers-edit-" + customerId).click();
        WebElement name = control("field-name");
        name.clear();
        name.sendKeys("Updated Customer");
        control("record-submit").click();
        assertTrue(wait.until(textToBePresentInElementLocated(id(rowId), "Updated Customer")));

        control("customers-delete-" + customerId).click();
        control("record-submit").click();
        assertTrue(wait.until(visibilityOfElementLocated(id("customers-empty"))).isDisplayed());
        assertTrue(driver.findElements(id(rowId)).isEmpty());
    }

    @Test
    void ownerCreatesLeadAndChangesItsStatus() {
        String customerId = post("/customers", ownerToken, Map.of("fullName", "Lead Customer"), 201).path("id").asText();
        login(ownerEmail, PASSWORD);
        navigate("leads");
        control("leads-create").click();
        control("field-title").sendKeys("Spring Project");
        control("record-submit"); // Enabled once customer options have loaded.
        new Select(control("field-customer")).selectByValue(customerId);
        control("record-submit").click();
        WebElement lead = row("leads", "Spring Project");
        assertTrue(lead.getText().contains("NEW"));
        assertTrue(lead.getText().contains("Lead Customer"));
        String rowId = lead.getDomAttribute("data-testid");
        control("leads-status-" + rowId.substring("leads-row-".length())).click();
        new Select(control("field-status")).selectByVisibleText("QUALIFIED");
        control("record-submit").click();
        assertTrue(wait.until(textToBePresentInElementLocated(id(rowId), "QUALIFIED")));
    }

    @Test
    void viewerReadsCustomerWithoutWriteControlsAndApiRejectsCreation() {
        String email = UUID.randomUUID() + "@example.test";
        post("/users", ownerToken, Map.of("fullName", "Browser Viewer", "roleCode", "VIEWER",
                "email", email, "password", PASSWORD), 201);
        String customer = post("/customers", ownerToken, Map.of("fullName", "Visible Customer"), 201).path("id").asText();
        login(email, PASSWORD);
        navigate("customers");
        assertTrue(row("customers", "Visible Customer").isDisplayed());
        for (String testId : new String[]{"customers-create", "customers-edit-" + customer,
                "customers-delete-" + customer, "nav-users"}) {
            assertTrue(driver.findElements(id(testId)).isEmpty(), testId);
        }
        String token = post("/auth/login", null, Map.of("email", email, "password", PASSWORD), 200)
                .path("accessToken").asText();
        assertEquals("FORBIDDEN", post("/customers", token, Map.of("fullName", "Denied Customer"), 403)
                .path("code").asText());
    }

    @Test
    void logoutReturnsToLoginAndRevokesOwnerSessions() {
        login(ownerEmail, PASSWORD);
        navigate("profile");
        control("logout").click();
        assertTrue(wait.until(urlToBe(origin + "/login")));
        assertTrue(control("login-submit").isDisplayed());
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(ownerToken);
        assertEquals(401, http.exchange("/api/v1/auth/me", HttpMethod.GET,
                new HttpEntity<>(headers), String.class).getStatusCode().value());
    }
}
