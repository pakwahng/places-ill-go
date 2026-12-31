// Long weekends and school holidays for each state and territory. They drop off by themselves once they've passed.
//
// longWeekends  name, from and until (the whole break), states that get it, and maybe `note`
//               `bridge` marks one that needs a day of leave in the middle or at the end
//               `name` can be a list of names by state
// school        the student holidays for government schools: [name, first day, last day before students go back]
//
// Checked 31 December 2026: public holidays with the Fair Work Ombudsman, school holidays with Tourism Australia
// and the Victorian and NSW education departments. Add 2028 once the states publish it.
window.BREAKS = {
  checked: "31 December 2026",
  longWeekends: [
    { name: "Australia Day", from: "2027-01-23", until: "2027-01-26", states: ["vic", "nsw", "qld", "sa", "wa", "tas", "nt", "act"], bridge: true, note: "The holiday is on Tuesday, so take Monday 25 January off for four days." },
    { name: "Royal Hobart Regatta", from: "2027-02-06", until: "2027-02-08", states: ["tas"], note: "Southern Tasmania only." },
    { name: "Labour Day", from: "2027-02-27", until: "2027-03-01", states: ["wa"] },
    { name: { vic: "Labour Day", act: "Canberra Day", sa: "Adelaide Cup Day", tas: "Eight Hours Day" }, from: "2027-03-06", until: "2027-03-08", states: ["vic", "act", "sa", "tas"] },
    { name: "Easter", from: "2027-03-26", until: "2027-03-29", states: ["vic", "nsw", "qld", "sa", "wa", "tas", "nt", "act"] },
    { name: "Anzac Day", from: "2027-04-24", until: "2027-04-26", states: ["nsw", "qld", "wa", "nt", "act"] },
    { name: { qld: "Labour Day", nt: "May Day" }, from: "2027-05-01", until: "2027-05-03", states: ["qld", "nt"] },
    { name: "Reconciliation Day", from: "2027-05-29", until: "2027-05-31", states: ["act"] },
    { name: "Western Australia Day", from: "2027-06-05", until: "2027-06-07", states: ["wa"] },
    { name: "King's Birthday", from: "2027-06-12", until: "2027-06-14", states: ["vic", "nsw", "sa", "tas", "nt", "act"] },
    { name: "Picnic Day", from: "2027-07-31", until: "2027-08-02", states: ["nt"] },
    { name: "King's Birthday", from: "2027-09-25", until: "2027-09-27", states: ["wa"], note: "Some regional areas have a different date." },
    { name: { nsw: "Labour Day", sa: "Labour Day", act: "Labour Day", qld: "King's Birthday" }, from: "2027-10-02", until: "2027-10-04", states: ["nsw", "qld", "sa", "act"] },
    { name: "Royal Hobart Show", from: "2027-10-21", until: "2027-10-24", states: ["tas"], bridge: true, note: "Southern Tasmania only. The holiday is on Thursday, so take Friday 22 October off for four days." },
    { name: "Recreation Day", from: "2027-10-30", until: "2027-11-01", states: ["tas"], note: "Northern Tasmania only." },
    { name: "Melbourne Cup", from: "2027-10-30", until: "2027-11-02", states: ["vic"], bridge: true, note: "The holiday is on Tuesday, so take Monday 1 November off for four days. Some regional areas have a different date." },
    { name: "Christmas", from: "2027-12-25", until: "2027-12-28", states: ["vic", "nsw", "qld", "sa", "wa", "tas", "nt", "act"] },
  ],
  school: {
    vic: [["Summer", "2026-12-19", "2027-01-27"], ["Autumn", "2027-03-26", "2027-04-11"], ["Winter", "2027-06-26", "2027-07-11"], ["Spring", "2027-09-18", "2027-10-03"], ["Summer", "2027-12-18", "2028-01-27"]],
    nsw: [["Summer", "2026-12-18", "2027-02-02"], ["Autumn", "2027-04-10", "2027-04-28"], ["Winter", "2027-07-03", "2027-07-19"], ["Spring", "2027-09-25", "2027-10-10"], ["Summer", "2027-12-18", "2028-02-06"]],
    qld: [["Summer", "2026-12-12", "2027-01-26"], ["Autumn", "2027-03-26", "2027-04-11"], ["Winter", "2027-06-26", "2027-07-11"], ["Spring", "2027-09-18", "2027-10-04"], ["Summer", "2027-12-11", "2028-01-23"]],
    sa: [["Summer", "2026-12-12", "2027-01-26"], ["Autumn", "2027-04-10", "2027-04-25"], ["Winter", "2027-07-03", "2027-07-18"], ["Spring", "2027-09-25", "2027-10-10"], ["Summer", "2027-12-11", "2028-01-30"]],
    wa: [["Summer", "2026-12-18", "2027-01-31"], ["Autumn", "2027-04-10", "2027-04-26"], ["Winter", "2027-07-03", "2027-07-18"], ["Spring", "2027-09-25", "2027-10-10"], ["Summer", "2027-12-17", "2028-02-01"]],
    tas: [["Summer", "2026-12-19", "2027-02-03"], ["Autumn", "2027-04-10", "2027-04-25"], ["Winter", "2027-07-03", "2027-07-18"], ["Spring", "2027-09-25", "2027-10-10"], ["Summer", "2027-12-17", "2028-02-03"]],
    nt: [["Summer", "2026-12-12", "2027-01-26"], ["Autumn", "2027-04-03", "2027-04-12"], ["Winter", "2027-06-19", "2027-07-12"], ["Spring", "2027-09-18", "2027-10-04"], ["Summer", "2027-12-10", "2028-01-24"]],
    act: [["Summer", "2026-12-19", "2027-01-31"], ["Autumn", "2027-04-10", "2027-04-27"], ["Winter", "2027-07-03", "2027-07-19"], ["Spring", "2027-09-25", "2027-10-11"], ["Summer", "2027-12-18", "2028-02-07"]],
  },
};
