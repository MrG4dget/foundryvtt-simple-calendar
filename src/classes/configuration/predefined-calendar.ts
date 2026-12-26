import { ModuleName, PredefinedCalendars } from "../../constants";
import Calendar from "../calendar";
import { NManager } from "../index";
import { foundryGetRoute } from "../foundry-interfacing/utilities";

export default class PredefinedCalendar {
    public static async setToPredefined(calendar: Calendar, calendarType: PredefinedCalendars, addNotes: boolean = true) {
        let updated = false;
        //Attempt to load the predefined calendar settings from the server
        const res = await fetch(foundryGetRoute(`modules/${ModuleName}/predefined-calendars/${calendarType}.json`));
        const data = await res.json();
        if (data && data.calendar) {
            const calendarId = calendar.id.replace("_temp", "");
            //Remove the name if present
            delete data.calendar["name"];

            if (calendarType === PredefinedCalendars.Gregorian) {
                const d = new Date();
                data.calendar.currentDate.year = d.getFullYear();
                data.calendar.currentDate.month = d.getMonth();
                data.calendar.currentDate.day = d.getDate() - 1;
                data.calendar.year.numericRepresentation = d.getFullYear();
            }

            //Load the calendar with the settings
            calendar.loadFromSettings(data.calendar);

            //Remove all existing system notes for the calendar
            const existingNotes = NManager.getNotes(calendarId);
            for (let i = 0; i < existingNotes.length; i++) {
                if (existingNotes[i].fromPredefined) {
                    const je = (<Game>game).journal?.get(existingNotes[i].entryId);
                    if (je) {
                        NManager.removeNoteStub(je);
                        await je.delete();
                    }
                }
            }

            if (addNotes && data.notes) {
                const ownership: Record<string, CONST.DOCUMENT_OWNERSHIP_LEVELS> = { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER };
                (<Game>game).users?.forEach((u) => {
                    ownership[u.id] =
                        (<Game>game).user?.id === u.id ? CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER : CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER;
                });

                for (let i = 0; i < data.notes.length; i++) {
                    const note = data.notes[i];
                    note.flags[ModuleName].noteData.calendarId = calendarId;
                    note.flags[ModuleName].noteData.fromPredefined = true;
                    // The predefined notes store their text and permissions in the format used before Foundry 10, Foundry ignores those fields
                    await JournalEntry.create(
                        {
                            name: note.name,
                            sort: note.sort,
                            flags: note.flags,
                            folder: NManager.noteDirectory?.id,
                            ownership: ownership,
                            pages: [{ name: "Details", type: "text", text: { content: note.content || "" } }]
                        },
                        { keepId: false }
                    );
                }
            }
            updated = true;
        }
        return updated;
    }
}
