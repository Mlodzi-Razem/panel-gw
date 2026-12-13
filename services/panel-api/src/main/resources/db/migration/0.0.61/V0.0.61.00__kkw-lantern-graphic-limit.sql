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

-- 10 MB raw bytes: 4 * ceil(10000000 / 3) + 23 characters for the JPEG data URL prefix.
ALTER TABLE kkw_lantern_versions DROP CONSTRAINT kkw_lantern_versions_graphic_check;
ALTER TABLE kkw_lantern_versions ADD CONSTRAINT kkw_lantern_graphic_size_chk
    CHECK (char_length(graphic) <= 13333359);
