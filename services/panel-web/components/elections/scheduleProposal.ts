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

import {localInput,warsawInstant} from './format';
import {isScheduleTime} from './scheduleTimes';
const hour=3600000;
function calendarDay(day:string,offset:number):string {
    return new Date(Date.parse(`${day}T12:00:00Z`)+offset*24*hour).toISOString().slice(0,10);
}
function validQuarterAtOrAfter(timestamp:number):string|null{
    for(let i=0;i<16;i++){
        const candidate=new Date(timestamp+i*15*60000).toISOString();
        const local=localInput(candidate);
        if(warsawInstant(local)===candidate)return local;
    }
    return null;
}
export function proposeSchedule(nominationsClose:string){
    const close=warsawInstant(nominationsClose);
    if(!close||!isScheduleTime(nominationsClose.split('T')[1]??''))return null;
    const campaignDay=calendarDay(nominationsClose.slice(0,10),3);
    const campaignEndAt=`${campaignDay}T23:59`;
    const campaign=warsawInstant(campaignEndAt);
    if(!campaign)return null;
    let votingOpenAt:string|null=null;
    let open:string|null=null;
    for(let offset=1;offset<=4;offset++){
        const morning=`${calendarDay(campaignDay,offset)}T08:00`;
        const instant=warsawInstant(morning);
        if(instant&&Date.parse(instant)-Date.parse(campaign)>=24*hour){votingOpenAt=morning;open=instant;break;}
    }
    if(!open||!votingOpenAt)return null;
    const votingCloseAt=validQuarterAtOrAfter(Date.parse(open)+24*hour);
    if(!votingCloseAt)return null;
    return {campaignEndAt,votingOpenAt,votingCloseAt};
}
