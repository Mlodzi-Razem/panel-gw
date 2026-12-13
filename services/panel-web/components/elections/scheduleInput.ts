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

import {scheduleFields,type ElectionSchedule} from '@/panel-api/elections/types';
import {warsawInstant} from './format';
type Field = typeof scheduleFields[number];
import {isScheduleTime} from './scheduleTimes';
export function readSimpleSchedule(fd:FormData):ElectionSchedule|null {
    const announced=fd.get('nominationsMode')==='announcement';
    const values:Partial<Record<Field,string|null>>={};
    for(const field of scheduleFields){
        if(field==='nominationsOpenAt'&&announced){values[field]=null;continue;}
        const day=String(fd.get(`${field}Date`)??'');const time=String(fd.get(`${field}Time`)??'');
        if(!isScheduleTime(time))return null;
        const value=warsawInstant(`${day}T${time}`);if(!value)return null;values[field]=value;
    }
    const {nominationsOpenAt,nominationsCloseAt,campaignEndAt,votingOpenAt,votingCloseAt}=values;
    if(!nominationsCloseAt||!campaignEndAt||!votingOpenAt||!votingCloseAt)return null;
    if((nominationsOpenAt&&Date.parse(nominationsOpenAt)>=Date.parse(nominationsCloseAt))||Date.parse(nominationsCloseAt)>Date.parse(campaignEndAt)||Date.parse(votingOpenAt)-Date.parse(campaignEndAt)<86400000||Date.parse(votingCloseAt)<=Date.parse(votingOpenAt))return null;
    return {nominationsOpenAt,nominationsCloseAt,campaignEndAt,votingOpenAt,votingCloseAt,verificationDeadlineAt:campaignEndAt,resultsAnnouncementAt:new Date(Date.parse(votingCloseAt)+86400000).toISOString(),nominationsOnAnnouncement:announced};
}
