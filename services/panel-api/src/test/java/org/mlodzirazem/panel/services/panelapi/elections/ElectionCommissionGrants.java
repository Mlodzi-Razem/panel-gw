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

package org.mlodzirazem.panel.services.panelapi.elections;

import org.springframework.jdbc.core.JdbcTemplate;

final class ElectionCommissionGrants {
    private ElectionCommissionGrants() {
    }

    static void clear(JdbcTemplate jdbc) {
        jdbc.execute("DELETE FROM body_function_grants WHERE permission_type::text LIKE 'ELECTIONS%'");
    }

    static void restore(JdbcTemplate jdbc) {
        clear(jdbc);
        jdbc.execute("""
            INSERT INTO body_function_grants (member_type_id, permission_type, scope)
            SELECT mt.id, p.permission_type, 'BODY'::permission_scope
            FROM body_template_member_types mt
                     JOIN body_templates t ON t.id = mt.body_template_id
                     CROSS JOIN (VALUES ('ELECTIONS_READ'::permission_type),
                                        ('ELECTIONS_MANAGE'::permission_type),
                                        ('ELECTIONS_TRUSTEE'::permission_type)) AS p (permission_type)
            WHERE t.kind = 'ELECTORAL_COMMISSION'
            ON CONFLICT (member_type_id, permission_type) DO NOTHING""");
    }
}
