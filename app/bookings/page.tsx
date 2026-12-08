import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Bookings(){
    return(
        <div className="p-5">
            <h1 className="text-2xl font-bold mb-2">Bookings</h1>
            <p className="text-slate-500">Manage your available Bookings</p>
            <Dialog>
                <DialogTrigger>
                    <Button variant="outline">Create Booking</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Create Booking</DialogTitle>
                    
                    </DialogHeader>
                    <div>
                        <Field>
                            <FieldLabel htmlFor="roomname">Room Name</FieldLabel>
                            <Input
                                id="roomname"
                                type="text"
                                placeholder="Search Room Name.."
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="roomname">Date</FieldLabel>
                            <Input
                                id="roomname"
                                type="text"
                                placeholder="Search Room Name.."
                            />
                        </Field>
                        {/* <Field> */}
                            <FieldLabel htmlFor="roomname">Time slot</FieldLabel>
                            <Field>
                            {/* <Select items={items} defaultValue="banana">
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent alignItemWithTrigger={alignItemWithTrigger}>
                                    <SelectGroup>
                                    {items.map((item) => (
                                        <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                        </SelectItem>
                                    ))}
                                    </SelectGroup>
                                </SelectContent>
                                </Select>
                            </Field> */}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="roomname">Attendee count</FieldLabel>
                            <Input 
                                id="roomname"
                                type="number"
                                placeholder="Enter Attendee count"
                            />
                        </Field>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}