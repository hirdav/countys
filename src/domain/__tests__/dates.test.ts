import {
  addDays,
  dayKey,
  daySpan,
  daysBetween,
  monthGrid,
  relativeDay,
  shiftMonth,
  stampDate,
  weekdayName,
} from '../dates';

describe('dates', () => {
  it('keys a moment by its local calendar day', () => {
    expect(dayKey(new Date(2027, 0, 1, 23, 59))).toBe('2027-01-01');
    expect(dayKey(new Date(2027, 11, 9, 0, 0))).toBe('2027-12-09');
  });

  it('adds days across month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('names a stretch of days as briefly as it can', () => {
    expect(daySpan('2027-03-03', '2027-03-09')).toBe('3 – 9 Mar 2027');
    expect(daySpan('2027-02-28', '2027-03-04')).toBe('28 Feb – 4 Mar 2027');
    expect(daySpan('2026-12-29', '2027-01-02')).toBe('29 Dec 2026 – 2 Jan 2027');
    expect(daySpan('2027-01-01', '2027-01-01')).toBe('1 Jan 2027');
  });

  it('counts whole days between two keys', () => {
    expect(daysBetween('2027-01-01', '2027-01-08')).toBe(7);
    expect(daysBetween('2027-01-08', '2027-01-01')).toBe(-7);
    // across a daylight-saving change in many zones
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
  });

  it('formats like a library date stamp', () => {
    expect(stampDate('2027-01-01')).toBe('01 JAN 2027');
    expect(weekdayName('2027-01-01')).toBe('Friday');
  });

  it('describes recent days relatively', () => {
    const today = '2027-01-10';
    expect(relativeDay('2027-01-10', today)).toBe('Today');
    expect(relativeDay('2027-01-09', today)).toBe('Yesterday');
    expect(relativeDay('2027-01-06', today)).toBe('Wednesday');
    expect(relativeDay('2027-01-02', today)).toBe('2 January');
    expect(relativeDay('2026-11-30', today)).toBe('30 November 2026');
  });

  it('lays a month out in Monday-first weeks of seven', () => {
    const weeks = monthGrid({ year: 2027, month: 0 }); // 1 Jan 2027 is a Friday
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });

  it('steps months across years', () => {
    expect(shiftMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
  });
});
