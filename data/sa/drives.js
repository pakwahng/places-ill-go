// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["adelaide", "adelaide-hills", "barossa", "mclaren-vale", "victor-harbor", "kangaroo-island", "flinders-ranges", "mount-gambier", "port-lincoln"],
  minutes: [
    [],
    [20],
    [60,70],
    [35,45,85],
    [70,75,115,40],
    [220,230,265,195,180],
    [315,325,295,340,370,525],
    [300,285,330,320,320,495,605],
    [425,440,435,450,485,635,345,720],
  ],
  byFerry: [],
};
