/**
 * @jest-environment jsdom
 */
import "../../../__mocks__/index";
import { jest, beforeEach, describe, expect, test } from "@jest/globals";
import { NoteTrigger } from "./note-trigger";
import type NoteStub from "./note-stub";

describe("Note Trigger Class Tests", () => {
    const onFireFunction = jest.fn(() => {
        return true;
    });
    let nt: NoteTrigger;

    beforeEach(() => {
        nt = new NoteTrigger(onFireFunction, true);
    });

    test("Fire", () => {
        onFireFunction.mockReturnValue(true);
        //@ts-ignore
        nt.fire({});
        expect(onFireFunction).toHaveBeenCalledTimes(1);

        //@ts-ignore
        nt.fire({});
        expect(onFireFunction).toHaveBeenCalledTimes(1);
    });

    test("Fires again for another occurrence of the note", () => {
        const onFire = jest.fn(() => {
            return true;
        });
        const trigger = new NoteTrigger(onFire, true);
        //@ts-ignore
        const note: NoteStub = {};

        //A note that lasts 3 days only fires once during those days
        trigger.fire(note, false, "first");
        trigger.fire(note, false, "first");
        trigger.fire(note, false, "first");
        expect(onFire).toHaveBeenCalledTimes(1);

        //The next occurrence, a year later
        trigger.fire(note, false, "second");
        trigger.fire(note, false, "second");
        expect(onFire).toHaveBeenCalledTimes(2);
    });
});
