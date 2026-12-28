// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["adelaide", "adelaide-hills", "barossa", "mclaren-vale", "victor-harbor", "kangaroo-island", "flinders-ranges", "mount-gambier", "port-lincoln", "morialta", "port-adelaide", "deep-creek", "clare-valley", "mannum", "yorke-peninsula", "coober-pedy", "remarkable", "renmark", "naracoorte", "robe", "streaky-bay"],
  minutes: [
    [],
    [20],
    [60,70],
    [35,45,85],
    [70,75,115,40],
    [220,230,270,200,180],
    [315,330,295,340,370,525],
    [300,285,330,315,320,495,610],
    [430,445,435,455,485,640,350,720],
    [20,30,65,55,85,240,325,305,440],
    [20,35,50,50,80,235,310,315,425,35],
    [85,95,130,60,40,160,390,355,505,100,95],
    [105,115,80,130,160,315,225,395,370,110,95,175],
    [75,65,70,95,100,275,345,280,485,80,90,135,135],
    [225,240,235,250,280,435,400,515,510,235,220,300,215,280],
    [545,555,550,570,600,755,460,835,560,555,535,615,480,595,625],
    [220,235,215,245,275,430,135,515,275,230,215,295,140,265,300,390],
    [175,190,135,200,230,385,335,340,500,180,170,250,170,150,350,610,260],
    [235,225,270,255,260,435,545,75,660,245,250,295,335,220,455,775,450,280],
    [235,220,270,255,260,435,545,100,660,245,250,290,335,215,455,775,450,310,100],
    [465,475,470,490,520,675,380,755,205,475,455,535,405,520,545,595,310,530,695,695],
  ],
  byFerry: [],
};
