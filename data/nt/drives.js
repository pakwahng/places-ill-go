// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["darwin", "litchfield", "kakadu", "nitmiluk", "alice-springs", "west-macdonnell", "uluru", "kings-canyon"],
  minutes: [
    [],
    [110],
    [195,245],
    [225,215,270],
    [860,850,905,695],
    [950,935,995,785,95],
    [1190,1175,1235,1025,335,415],
    [1110,1100,1160,950,260,220,245],
  ],
  byFerry: [],
};
