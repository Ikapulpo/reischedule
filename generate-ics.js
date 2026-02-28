const fs = require('fs');
const path = require('path');

const SCHEDULES_DIR = path.join(__dirname, 'schedules');
const OUTPUT_FILE = path.join(__dirname, 'docs', 'calendar.ics');

// Asia/Tokyo VTIMEZONE (JST = UTC+9, no DST)
const VTIMEZONE = `BEGIN:VTIMEZONE
TZID:Asia/Tokyo
BEGIN:STANDARD
DTSTART:19700101T000000
TZOFFSETFROM:+0900
TZOFFSETTO:+0900
TZNAME:JST
END:STANDARD
END:VTIMEZONE`;

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatDate(year, month, day) {
  return `${year}${pad(month)}${pad(day)}`;
}

function formatDateTime(year, month, day, timeStr) {
  const [h, m] = timeStr.split(':');
  return `${formatDate(year, month, day)}T${pad(h)}${pad(m)}00`;
}

function generateUID(year, month, day) {
  return `${year}${pad(month)}${pad(day)}@reischedule.ikapulpo.github.io`;
}

function generateEvents(schedule) {
  const events = [];
  const { year, month, childName, days } = schedule;

  for (const entry of days) {
    if (entry.closed) continue;

    const startH = parseInt(entry.start.split(':')[0], 10);
    const endH = parseInt(entry.end.split(':')[0], 10);
    const summary = `${startH}-${endH}保育`;
    const uid = generateUID(year, month, entry.day);
    const dtstart = formatDateTime(year, month, entry.day, entry.start);
    const dtend = formatDateTime(year, month, entry.day, entry.end);
    const dtstamp = formatDate(year, month, entry.day) + 'T000000';

    let vevent = `BEGIN:VEVENT
UID:${uid}
DTSTAMP:${dtstamp}
DTSTART;TZID=Asia/Tokyo:${dtstart}
DTEND;TZID=Asia/Tokyo:${dtend}
SUMMARY:${summary}`;

    if (entry.note) {
      vevent += `\nDESCRIPTION:${entry.note}`;
    }

    vevent += '\nEND:VEVENT';
    events.push(vevent);
  }

  return events;
}

function main() {
  const files = fs.readdirSync(SCHEDULES_DIR)
    .filter(f => f.endsWith('.json'))
    .sort();

  if (files.length === 0) {
    console.error('No schedule files found in', SCHEDULES_DIR);
    process.exit(1);
  }

  let allEvents = [];

  for (const file of files) {
    const filePath = path.join(SCHEDULES_DIR, file);
    const schedule = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const events = generateEvents(schedule);
    allEvents = allEvents.concat(events);
    console.log(`Processed ${file}: ${events.length} events`);
  }

  const calendar = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//reischedule//ikapulpo//JP
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:保育園スケジュール（怜）
X-WR-TIMEZONE:Asia/Tokyo
${VTIMEZONE}
${allEvents.join('\n')}
END:VCALENDAR`;

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, calendar, 'utf-8');
  console.log(`Generated ${OUTPUT_FILE} with ${allEvents.length} events`);
}

main();
