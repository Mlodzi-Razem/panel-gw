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

"use client";
import ActionButton from '@/components/form/ActionButton';
import {confirmTrusteeKeyAction} from '@/app/actions/elections';
import {useRouter} from 'next/navigation';
export default function TrusteeKeyForm({id}:{id:number}){
    const router=useRouter();
    return <ActionButton label="Potwierdzam posiadanie klucza powierniczego" confirmMessage="Czy ukończyłeś konfigurację w Beleniosie i zachowałeś własny klucz prywatny w bezpiecznym miejscu? Nie przesyłaj klucza do MR Panelu." action={()=>confirmTrusteeKeyAction(id)} onSuccess={()=>router.refresh()}/>;
}
