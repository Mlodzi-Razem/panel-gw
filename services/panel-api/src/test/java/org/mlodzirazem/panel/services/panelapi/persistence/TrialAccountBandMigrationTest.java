/*
 * Copyright (C) 2026 Stowarzyszenie Młodzi Razem
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

package org.mlodzirazem.panel.services.panelapi.persistence;

import org.junit.jupiter.api.Test;
import org.mlodzirazem.panel.services.panelapi.test.DomainTestSupport;
import org.mlodzirazem.panel.services.panelapi.test.db.PostgresTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;

import java.sql.SQLException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@PostgresTest
class TrialAccountBandMigrationTest extends DomainTestSupport {
    private static final String CHECK_VIOLATION = "23514";

    @Test
    void trialAccountNumberInTheTrialBandIsAccepted() {
        insertCase(990001);

        assertThat(jdbc.queryForObject(
            "SELECT trial_account_number FROM recruitment_cases WHERE candidate_email = 'trial-band@example.org'",
            Long.class)).isEqualTo(990001);
    }

    @Test
    void trialAccountNumberInTheUnallocatedBandIsRejected() {
        assertSqlState(CHECK_VIOLATION, () -> insertCase(970001));
    }

    private void insertCase(long trialAccountNumber) {
        jdbc.update("INSERT INTO recruitment_cases (district_body_id, candidate_first_name, candidate_last_name, "
                + "candidate_email, trial_account_number) VALUES (?, 'Kolendra', 'Kowalska', 'trial-band@example.org', ?)",
            district("mazowieckie").getId(), trialAccountNumber);
    }

    private static void assertSqlState(String expected, Runnable action) {
        assertThatThrownBy(action::run)
            .isInstanceOf(DataAccessException.class)
            .satisfies(e -> {
                Throwable cause = ((DataAccessException) e).getMostSpecificCause();
                assertThat(cause).isInstanceOf(SQLException.class);
                assertThat(((SQLException) cause).getSQLState()).isEqualTo(expected);
            });
    }
}
