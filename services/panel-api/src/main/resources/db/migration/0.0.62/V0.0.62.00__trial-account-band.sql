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

-- Trial-period candidate ids live in 990000-999999 (owner decision D4, G1 audit item 14,
-- docs/notes/zgodnosc-statut-2026.md). The band 970000-989999 below them is unallocated:
-- reserved, never assigned to anyone, and excluded from identity linking
-- (DefaultCurrentMemberResolver.linkableMemberNumber). The application guard already enforces the
-- trial band (ManagedAccountGuard.inBand: TRIAL in [990000, 999999]); this tightens
-- the schema CHECK added by V0.0.7.00, which still allowed the whole 970000-999999 range, so the
-- schema cannot accept ids the guard would refuse.

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM recruitment_cases
               WHERE trial_account_number IS NOT NULL AND trial_account_number NOT BETWEEN 990000 AND 999999) THEN
        RAISE EXCEPTION 'recruitment_cases.trial_account_number outside the trial band 990000-999999: '
            '970000-989999 is the unallocated band and trial ids live in 990000-999999 (decision D4); '
            'clear or reassign the offending rows before tightening recruitment_cases_trial_account_band_ck';
    END IF;
END
$$;

ALTER TABLE recruitment_cases DROP CONSTRAINT recruitment_cases_trial_account_band_ck;
ALTER TABLE recruitment_cases ADD CONSTRAINT recruitment_cases_trial_account_band_ck
    CHECK (trial_account_number IS NULL OR (trial_account_number BETWEEN 990000 AND 999999));
