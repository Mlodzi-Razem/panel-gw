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

export type RemainingMandates = {female:number;nonFemale:number};
export function parityLimits(full:number,seats:number,remaining?:RemainingMandates){
    if(!Number.isInteger(full)||full<1||full>1000||!Number.isInteger(seats)||seats<1||seats>full)return null;
    const organCap=Math.min(full,Math.floor(full/2)+1);
    const female=Math.min(seats,Math.max(0,organCap-(remaining?.female??0)));
    const nonFemale=Math.min(seats,Math.max(0,organCap-(remaining?.nonFemale??0)));
    return {organCap,female,nonFemale};
}
