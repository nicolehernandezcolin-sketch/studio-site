// Runs in Nicole's Google account (script.google.com), so the booking page can see busy times and add calls with a Meet link.
// Needs the "Google Calendar API" service. Deploy as a web app: execute as me, access anyone.
// The web app address works like a password: it goes in call_settings.calendar_url and nowhere else.
function doPost(e) {
  const ask = JSON.parse(e.postData.contents);
  let answer;
  if (ask.want === 'busy') {
    const r = Calendar.Freebusy.query({ timeMin: ask.from, timeMax: ask.to, items: [{ id: 'primary' }] });
    answer = { busy: r.calendars.primary.busy || [] };
  } else if (ask.want === 'call') {
    let event = Calendar.Events.insert({
      summary: ask.title, description: ask.about, start: { dateTime: ask.from }, end: { dateTime: ask.to },
      conferenceData: { createRequest: { requestId: ask.id, conferenceSolutionKey: { type: 'hangoutsMeet' } } }
    }, 'primary', { conferenceDataVersion: 1 });
    for (let i = 0; i < 5 && !event.hangoutLink; i++) { Utilities.sleep(700); event = Calendar.Events.get('primary', event.id); }
    answer = { link: event.hangoutLink || '' };
  } else answer = { error: 'Unknown request' };
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}
