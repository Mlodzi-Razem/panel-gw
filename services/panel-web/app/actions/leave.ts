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

'use server';
import * as z from 'zod';
import {revalidatePath} from 'next/cache';
import {apiCall} from '@/panel-api/members/client';
import {denyUnlessSignedIn,fail,invalid,text} from './common';
import type {ActionResult} from '@/panel-api/members/types';
export async function leaveAction(id:number,operation:'add'|'cancel',fd:FormData):Promise<ActionResult>{
    const denied=await denyUnlessSignedIn();if(denied)return denied;
    if(!Number.isSafeInteger(id)||id<1||!['add','cancel'].includes(operation))return invalid('id');
    const period=Number(text(fd,'periodId'));
    const start=text(fd,'start'),end=text(fd,'end');
    if(operation==='add'&&(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<start))return invalid('start','end');
    if(operation==='cancel'&&(!Number.isSafeInteger(period)||period<1))return invalid('periodId');
    const res=await apiCall(operation==='add'?{method:'POST',path:`/bodies/${id}/leave`,body:{start,end}}:{method:'DELETE',path:`/bodies/${id}/leave/${period}`},z.unknown());
    if(!res.ok)return fail(res.error);revalidatePath(`/bodies/${id}/urlopy`);return {ok:true};
}
