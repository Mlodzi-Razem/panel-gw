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

import java.util.Set;

/** A notification intent emitted by the election workflow without depending on notifications. */
public record KkwNotificationRequested(Kind kind, Recipient recipient, long objectId, String key) {
    public enum Kind {
        KKW_REQUEST_SUBMITTED, KKW_REQUEST_DECIDED, KKW_LANTERN_SUBMITTED,
        KKW_LANTERN_DECIDED, KKW_ASSIGNED
    }

    public sealed interface Recipient permits OfMember, BodyMembers {}
    public record OfMember(long memberId) implements Recipient {}
    public record BodyMembers(long bodyId, Set<Long> excluded) implements Recipient {
        public BodyMembers {
            excluded = Set.copyOf(excluded);
        }
    }
}
