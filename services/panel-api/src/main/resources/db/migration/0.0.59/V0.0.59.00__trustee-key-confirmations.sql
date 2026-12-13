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

-- An authenticated trustee attests to retaining the private key. No key material is stored.
CREATE TABLE election_trustee_key_confirmations (
    election_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    role TEXT NOT NULL DEFAULT 'TRUSTEE' CHECK (role = 'TRUSTEE'),
    confirmed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (election_id, member_id),
    FOREIGN KEY (election_id, member_id, role) REFERENCES election_trustees(election_id, member_id, role)
);
