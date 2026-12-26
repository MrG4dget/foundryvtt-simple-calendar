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
        trigger.fire(note, false, 100, 2);
        trigger.fire(note, false, 101, 2);
        trigger.fire(note, false, 102, 2);
        expect(onFire).toHaveBeenCalledTimes(1);

        //The next occurrence, a year later
        trigger.fire(note, false, 465, 2);
        trigger.fire(note, false, 466, 2);
        expect(onFire).toHaveBeenCalledTimes(2);
    });
});
