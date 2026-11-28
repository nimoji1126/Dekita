// 「できた！」カレンダー連携用（自分のカレンダーを読むだけ）
// SHOW_DETAILS = false のときは、予定の名前・場所・メモは送らず「予定あり」と時間だけを送る（仕事用アカウント向け）
// 個人のアカウントで予定名も出したいときは true に変える
var SHOW_DETAILS = false;
var BUSY_LABEL = '予定あり';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var from = new Date(Number(p.from) || Date.now() - 7 * 864e5);
  var to = new Date(Number(p.to) || Date.now() + 40 * 864e5);
  // 自分のカレンダーだけ（同僚など、他人のカレンダーは送らない）
  var cals = CalendarApp.getAllOwnedCalendars().filter(function (c) { return !c.isHidden(); });
  var events = [], list = [];
  cals.forEach(function (cal, i) {
    var cid = 'cal' + i, name = SHOW_DETAILS ? cal.getName() : (i === 0 ? '仕事' : '仕事' + (i + 1));
    list.push({ id: cid, name: name, color: cal.getColor() });
    cal.getEvents(from, to).forEach(function (ev, n) {
      if (ev.getMyStatus() === CalendarApp.GuestStatus.NO) return; // 不参加の予定は出さない
      events.push(pack(ev, cid + '-' + n, SHOW_DETAILS ? (ev.getTitle() || '(タイトルなし)') : BUSY_LABEL, cal.getColor(), name, cid, false));
    });
  });
  // 日本の祝日（公開情報なので名前もそのまま）
  var hol = CalendarApp.getCalendarById('ja.japanese#holiday@group.v.calendar.google.com');
  if (hol) {
    list.push({ id: 'holiday', name: '日本の祝日', color: hol.getColor() });
    hol.getEvents(from, to).forEach(function (ev, n) { events.push(pack(ev, 'h-' + n, ev.getTitle(), hol.getColor(), '日本の祝日', 'holiday', true)); });
  }
  var out = { events: events, calendars: list };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function pack(ev, uid, title, color, calName, calId, holiday) {
  var allDay = ev.isAllDayEvent();
  return {
    uid: uid, title: title, allDay: allDay,
    start: allDay ? day(ev.getAllDayStartDate()) : ev.getStartTime().toISOString(),
    end: allDay ? day(ev.getAllDayEndDate()) : ev.getEndTime().toISOString(),
    color: color, calName: calName, calId: calId, holiday: holiday
  };
}
function day(d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); }
