package com.eduerp.modules.billing.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.eduerp.modules.access.AccessConstants;
import com.eduerp.modules.access.AccessManagement;
import com.eduerp.modules.billing.dto.CreateLoyaltyDiscountTierRequest;
import com.eduerp.modules.billing.dto.UpdateLoyaltyDiscountTierRequest;
import com.eduerp.modules.identity.IdentityConstants;
import com.eduerp.modules.identity.dto.LoginRequest;
import com.eduerp.modules.identity.internal.model.Account;
import com.eduerp.modules.identity.internal.repository.AccountRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.redis.testcontainers.RedisContainer;
import jakarta.servlet.http.Cookie;
import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

/** Mirror {@code ComboDiscountTierAdminControllerIT}. */
@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc
class LoyaltyDiscountTierAdminControllerIT {

    private static final String PASSWORD = "Password123!";
    private static final String TIERS = "/api/billing/loyalty-discount-tiers";
    private static final String SPENDING = TIERS + "/student-spending";

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @Container
    @ServiceConnection
    static RedisContainer redis = new RedisContainer(DockerImageName.parse("redis:7"));

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Autowired
    AccountRepository accounts;

    @Autowired
    AccessManagement access;

    @Autowired
    PasswordEncoder passwordEncoder;

    private Cookie signIn(String email, String roleCode) throws Exception {
        var account = new Account(email, passwordEncoder.encode(PASSWORD), email, null);
        account.recordFirstLogin();
        accounts.save(account);
        access.assignRole(account.getId(), roleCode);
        var result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, PASSWORD))))
                .andReturn();
        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        return result.getResponse().getCookie(IdentityConstants.Cookies.ACCESS_TOKEN);
    }

    private int postTier(Cookie who, String minSpent, String percent) throws Exception {
        return mockMvc.perform(post(TIERS).cookie(who).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateLoyaltyDiscountTierRequest(
                                new BigDecimal(minSpent), new BigDecimal(percent)))))
                .andReturn().getResponse().getStatus();
    }

    private String createTier(Cookie admin, String minSpent, String percent) throws Exception {
        var result = mockMvc.perform(post(TIERS).cookie(admin).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateLoyaltyDiscountTierRequest(
                                new BigDecimal(minSpent), new BigDecimal(percent)))))
                .andReturn();
        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    @Test
    void createsATierThenListsIt() throws Exception {
        var admin = signIn("loyalty-admin-1@eduerp.local", AccessConstants.RoleCodes.ADMIN);

        createTier(admin, "15000000", "5");

        var list = mockMvc.perform(get(TIERS).cookie(admin)).andReturn();
        assertThat(list.getResponse().getStatus()).isEqualTo(200);
        assertThat(objectMapper.readTree(list.getResponse().getContentAsString())).anySatisfy(tier -> {
            assertThat(tier.get("minSpentAmount").asLong()).isEqualTo(15_000_000L);
            assertThat(tier.get("discountPercent").asDouble()).isEqualTo(5.0);
            assertThat(tier.get("active").asBoolean()).isTrue();
        });
    }

    @Test
    void turnsATierOffInsteadOfDeletingIt() throws Exception {
        var admin = signIn("loyalty-admin-2@eduerp.local", AccessConstants.RoleCodes.ADMIN);
        var tierId = createTier(admin, "30000000", "10");

        var patched = mockMvc.perform(patch(TIERS + "/" + tierId).cookie(admin).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateLoyaltyDiscountTierRequest(
                                new BigDecimal("12.5"), false))))
                .andReturn();

        assertThat(patched.getResponse().getStatus()).isEqualTo(200);
        var body = objectMapper.readTree(patched.getResponse().getContentAsString());
        assertThat(body.get("active").asBoolean()).isFalse();
        assertThat(body.get("discountPercent").asDouble()).isEqualTo(12.5);
    }

    @Test
    void refusesASecondTierForTheSameThreshold() throws Exception {
        var admin = signIn("loyalty-admin-3@eduerp.local", AccessConstants.RoleCodes.ADMIN);
        createTier(admin, "50000000", "15");

        var duplicate = mockMvc.perform(post(TIERS).cookie(admin).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateLoyaltyDiscountTierRequest(
                                new BigDecimal("50000000"), new BigDecimal("20")))))
                .andReturn();

        assertThat(duplicate.getResponse().getStatus()).isEqualTo(409);
        assertThat(duplicate.getResponse().getContentAsString())
                .contains("BILLING_LOYALTY_DISCOUNT_TIER_ALREADY_EXISTS");
    }

    @Test
    void refusesAnUnknownTierOnUpdate() throws Exception {
        var admin = signIn("loyalty-admin-4@eduerp.local", AccessConstants.RoleCodes.ADMIN);

        var result = mockMvc.perform(patch(TIERS + "/" + UUID.randomUUID()).cookie(admin).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateLoyaltyDiscountTierRequest(
                                new BigDecimal("10"), true))))
                .andReturn();

        assertThat(result.getResponse().getStatus()).isEqualTo(404);
        assertThat(result.getResponse().getContentAsString()).contains("BILLING_LOYALTY_DISCOUNT_TIER_NOT_FOUND");
    }

    @Test
    void refusesAZeroThresholdAndAPercentAboveOneHundred() throws Exception {
        var admin = signIn("loyalty-admin-5@eduerp.local", AccessConstants.RoleCodes.ADMIN);

        assertThat(postTier(admin, "0", "5")).isEqualTo(400);
        assertThat(postTier(admin, "1000000", "100.01")).isEqualTo(400);
    }

    /** Cấu hình marketing toàn hệ thống: admin chi nhánh xem được nhưng không thêm được. */
    @Test
    void onlyTheRootAdminCanAddATier() throws Exception {
        var branchAdmin = signIn("loyalty-branch-admin@eduerp.local", AccessConstants.RoleCodes.BRANCH_ADMIN);
        var teacher = signIn("loyalty-teacher@eduerp.local", AccessConstants.RoleCodes.TEACHER);

        assertThat(postTier(branchAdmin, "15000000", "5")).isEqualTo(403);
        assertThat(postTier(teacher, "15000000", "5")).isEqualTo(403);
        assertThat(mockMvc.perform(get(TIERS).cookie(teacher)).andReturn().getResponse().getStatus())
                .isEqualTo(403);
    }

    @Test
    void requiresAuthentication() throws Exception {
        assertThat(mockMvc.perform(get(TIERS)).andReturn().getResponse().getStatus()).isEqualTo(401);
        assertThat(mockMvc.perform(get(SPENDING)).andReturn().getResponse().getStatus()).isEqualTo(401);
    }

    /** Bảng chi tiêu trả một trang (kể cả khi chưa ai đóng tiền), và giáo viên không xem được. */
    @Test
    void listsStudentSpendingAsAPageForAdminsOnly() throws Exception {
        var admin = signIn("loyalty-spending-admin@eduerp.local", AccessConstants.RoleCodes.ADMIN);
        var teacher = signIn("loyalty-spending-teacher@eduerp.local", AccessConstants.RoleCodes.TEACHER);

        var result = mockMvc.perform(get(SPENDING).cookie(admin).param("sort", "spentAmount,asc")).andReturn();

        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        var body = objectMapper.readTree(result.getResponse().getContentAsString());
        assertThat(body.get("items").isArray()).isTrue();
        assertThat(body.get("page").asInt()).isZero();
        assertThat(mockMvc.perform(get(SPENDING).cookie(teacher)).andReturn().getResponse().getStatus())
                .isEqualTo(403);
    }
}
