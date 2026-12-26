import NoteStub from "./note-stub";

/**
 * An event that can be triggered when a note is considered active
 */
export class NoteTrigger {
    /**
     * If this trigger should only be fired once for each occurrence of the note
     */
    fireOnce: boolean = true;
    /**
     * If this trigger has been fired
     */
    fired: boolean = false;
    /**
     * The day, as a total number of days, that this trigger was last fired on
     */
    firedDay: number = 0;
    /**
     * The function to call when the trigger is fired
     */
    onFire: (note: NoteStub, initialLoad: boolean) => boolean;

    /**
     * An event that can be triggered when a note is considered active
     * @param onFire The function to call when the trigger is fired
     * @param fireOnce If this trigger should only be fired once
     */
    constructor(onFire: (note: NoteStub, initialLoad: boolean) => boolean, fireOnce: boolean) {
        this.fireOnce = fireOnce;
        this.onFire = onFire;
    }

    /**
     * Fire the note trigger
     * @param note The note stub this trigger is for
     * @param initialLoad If this is the initial load of foundry or not
     * @param day The current day, as a total number of days
     * @param occurrenceDays How many days after its first day an occurrence of the note ends. A day further away than this belongs to another occurrence.
     */
    fire(note: NoteStub, initialLoad: boolean = false, day: number = 0, occurrenceDays: number = 0) {
        const alreadyFired = this.fired && Math.abs(day - this.firedDay) <= occurrenceDays;
        if (!this.fireOnce || !alreadyFired) {
            this.fired = this.onFire(note, initialLoad);
            this.firedDay = day;
        }
    }
}
