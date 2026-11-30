package com.preverisk.ada.issue;

import com.preverisk.ada.ApiTestSupport;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class IssueSummaryControllerTest extends ApiTestSupport {

    @Test
    void resumenGeneral() throws Exception {
        mockMvc.perform(get("/api/issues/summary")
                        .header("Authorization", "Bearer " + loginToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(400))
                .andExpect(jsonPath("$.open").value(80))
                .andExpect(jsonPath("$.inProgress").value(65))
                .andExpect(jsonPath("$.closed").value(255))
                .andExpect(jsonPath("$.overdue").isNumber())
                .andExpect(jsonPath("$.critical").isNumber());
    }

    @Test
    void indicadoresCoherentes() throws Exception {
        var result = mockMvc.perform(get("/api/issues/summary")
                        .header("Authorization", "Bearer " + loginToken()))
                .andExpect(status().isOk())
                .andReturn();

        var summary = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );

        long total = summary.get("total").asLong();
        long open = summary.get("open").asLong();
        long inProgress = summary.get("inProgress").asLong();
        long closed = summary.get("closed").asLong();
        long overdue = summary.get("overdue").asLong();
        long critical = summary.get("critical").asLong();

        assertThat(total).isEqualTo(open + inProgress + closed);
        assertThat(overdue).isBetween(0L, open + inProgress);
        assertThat(critical).isBetween(0L, total);
    }

    @Test
    void resumenSinResultados() throws Exception {
        mockMvc.perform(get("/api/issues/summary")
                        .param("hotelId", "999999")
                        .header("Authorization", "Bearer " + loginToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.open").value(0))
                .andExpect(jsonPath("$.inProgress").value(0))
                .andExpect(jsonPath("$.closed").value(0))
                .andExpect(jsonPath("$.overdue").value(0))
                .andExpect(jsonPath("$.critical").value(0));
    }

    @Test
    void seccionInvalida() throws Exception {
        mockMvc.perform(get("/api/issues/summary")
                        .param("section", "INVALIDA")
                        .header("Authorization", "Bearer " + loginToken()))
                .andExpect(status().isBadRequest());
    }
}