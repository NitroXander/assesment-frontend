import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function Rooms(){
    return(
        <div className="p-5">
            <h1 className="text-2xl font-bold mb-2">Rooms</h1>
            <p className="text-slate-500">Manage your available Rooms</p>

            <div className="flex gap-2">
                <Field>
                    <FieldLabel htmlFor="roomname">Room Name</FieldLabel>
                    <Input
                        id="roomname"
                        type="text"
                        placeholder="Search Room Name.."
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor="roomname">Room Name</FieldLabel>
                    <Input
                        id="roomname"
                        type="text"
                        placeholder="Search Room Name.."
                    />
                </Field>
            </div>
        </div>
    )
}