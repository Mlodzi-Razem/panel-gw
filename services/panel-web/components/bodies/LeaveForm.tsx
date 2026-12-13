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

'use client';
import ActionForm from '@/components/form/ActionForm';
import {TextField} from '@/components/form/Fields';
import {leaveAction} from '@/app/actions/leave';
export function LeaveForm({id}:{id:number}){return <ActionForm action={fd=>leaveAction(id,'add',fd)} submitLabel="Zapisz urlop" resetOnSuccess successMessage="Zapisano urlop."><TextField name="start" label="Od (włącznie)" type="date" required/><TextField name="end" label="Do (włącznie)" type="date" required/></ActionForm>;}
export function CancelLeave({id,period}:{id:number;period:number}){return <ActionForm action={fd=>{if(!window.confirm('Anulować ten wpis urlopowy?'))return Promise.resolve({ok:false,error:{status:400,code:'CANCELLED',message:'Anulowano'}});return leaveAction(id,'cancel',fd);}} submitLabel="Anuluj wpis"><input type="hidden" name="periodId" value={period}/></ActionForm>;}
