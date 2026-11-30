import { expect, test } from "@playwright/test";
import { formatDate, formatTime, minutes, normalize, upcoming } from "../src/scripts/schedule";

/** The Schedule's feed logic (#9, ADR 8), run in Node. */
const raw = (name: string, startsAt: string, endsAt?: string, bookingUrl = `https://junocal.com/cosmos/classes/${startsAt}`) => ({
	name,
	startsAt,
	endsAt,
	bookingUrl,
});

test.describe("normalize", () => {
	test("maps a feed item to a session", () => {
		const s = normalize(raw("Rest Session", "2027-01-26T19:00:00.000Z", "2027-01-26T20:15:00.000Z"));
		expect(s?.name).toBe("Rest Session");
		expect(s?.start.toISOString()).toBe("2027-01-26T19:00:00.000Z");
		expect(s?.end?.toISOString()).toBe("2027-01-26T20:15:00.000Z");
	});

	test("drops items without a name, a valid start or an https booking link", () => {
		expect(normalize(raw("", "2027-01-26T19:00:00.000Z"))).toBeNull();
		expect(normalize(raw("Rest Session", "not a date"))).toBeNull();
		expect(normalize(raw("Rest Session", "2027-01-26T19:00:00.000Z", undefined, "javascript:alert(1)"))).toBeNull();
		expect(normalize(raw("Rest Session", "2027-01-26T19:00:00.000Z", undefined, "http://junocal.com/x"))).toBeNull();
		expect(normalize(null)).toBeNull();
	});

	test("keeps a session with no end, without a duration", () => {
		const s = normalize(raw("Rest Session", "2027-01-26T19:00:00.000Z"));
		expect(s?.end).toBeNull();
		expect(s && minutes(s)).toBeNull();
	});
});

test.describe("upcoming", () => {
	const now = new Date("2027-01-12T19:30:00.000Z");
	const sessions = [
		"2027-02-23T19:00:00.000Z",
		"2027-01-05T19:00:00.000Z",
		"2027-01-12T19:00:00.000Z", // started half an hour ago
		"2027-01-19T19:00:00.000Z",
		"2027-01-26T19:00:00.000Z",
		"2027-02-02T19:00:00.000Z",
		"2027-02-09T19:00:00.000Z",
		"2027-02-16T19:00:00.000Z",
		"2027-03-02T19:00:00.000Z",
		"2027-03-09T19:00:00.000Z",
		"2027-03-16T19:00:00.000Z",
	].map((t) => normalize(raw("Shake the Dust®", t)));

	test("keeps at most eight, in date order, none already started", () => {
		const list = upcoming(sessions, now);
		expect(list).toHaveLength(8);
		expect(list.map((s) => s.start.toISOString().slice(0, 10))).toEqual([
			"2027-01-19",
			"2027-01-26",
			"2027-02-02",
			"2027-02-09",
			"2027-02-16",
			"2027-02-23",
			"2027-03-02",
			"2027-03-09",
		]);
	});
});

test.describe("times in Europe/London", () => {
	const tz = "Europe/London";

	test("7pm either side of the March clock change (28 March 2027)", () => {
		expect(formatTime(new Date("2027-03-23T19:00:00.000Z"), tz)).toBe("7pm");
		expect(formatTime(new Date("2027-03-30T18:00:00.000Z"), tz)).toBe("7pm");
	});

	test("7pm either side of the October clock change (31 October 2027)", () => {
		expect(formatTime(new Date("2027-10-26T18:00:00.000Z"), tz)).toBe("7pm");
		expect(formatTime(new Date("2027-11-02T19:00:00.000Z"), tz)).toBe("7pm");
	});

	test("minutes past the hour use a full stop, as in the rest of the copy", () => {
		expect(formatTime(new Date("2027-01-05T20:15:00.000Z"), tz)).toBe("8.15pm");
		expect(formatTime(new Date("2027-06-01T09:30:00.000Z"), tz)).toBe("10.30am");
	});

	test("the date is the local day, short weekday and full month", () => {
		expect(formatDate(new Date("2027-01-05T19:00:00.000Z"), tz)).toBe("Tue 5 January");
		// 23:30 UTC on 31 May is already 1 June in London.
		expect(formatDate(new Date("2027-05-31T23:30:00.000Z"), tz)).toBe("Tue 1 June");
	});

	test("duration in minutes", () => {
		const s = normalize(raw("Shake the Dust®", "2027-01-05T19:00:00.000Z", "2027-01-05T20:15:00.000Z"));
		expect(s && minutes(s)).toBe(75);
	});
});
