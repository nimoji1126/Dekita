// 「できた！」カレンダー連携用（自分のカレンダーを読むだけ）
function doGet(e) {
  var p = (e && e.parameter) || {};
  var from = new Date(Number(p.from) || Date.now() - 7 * 864e5);
  var to = new Date(Number(p.to) || Date.now() + 40 * 864e5);
  var cals = CalendarApp.getAllCalendars().filter(function (c) { return !c.isHidden(); });
  var events = [];
  cals.forEach(function (cal) {
    var id = cal.getId();
    cal.getEvents(from, to).forEach(function (ev) {
      if (ev.getMyStatus() === CalendarApp.GuestStatus.NO) return; // 不参加の予定は出さない
      var allDay = ev.isAllDayEvent();
      events.push({
        uid: ev.getId(), title: ev.getTitle() || '(タイトルなし)', allDay: allDay,
        start: allDay ? day(ev.getAllDayStartDate()) : ev.getStartTime().toISOString(),
        end: allDay ? day(ev.getAllDayEndDate()) : ev.getEndTime().toISOString(),
        color: cal.getColor(), calName: cal.getName(), calId: id, holiday: id.indexOf('#holiday@') >= 0
      });
    });
  });
  var out = { events: events, calendars: cals.map(function (c) { return { id: c.getId(), name: c.getName(), color: c.getColor() }; }) };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function day(d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); }
