/* Nhạc công - chương trình biểu diễn. Toàn bộ là giai điệu đã hết bản quyền (public domain).
 * mel: "NỐT[:phách]" cách nhau bởi khoảng trắng, "|" chỉ để dễ đọc, R là lặng. Mặc định 1 phách.
 * chords: "HỢP ÂM:phách", "-" là không đệm. tr: dịch cả bài theo nửa cung khi phát.
 * style: pop (bass + hợp âm theo phách), waltz (3/4), arp (rải hợp âm, arpStep phách mỗi nốt, arpLen số nốt mỗi hợp âm).
 * perc: none | march | bells */
window.NC_SONGS = [
  {
    id: 'twinkle', name: 'Ngôi sao lấp lánh', by: 'Dân ca Pháp', diff: 1, bpm: 96, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2',
    chords: 'C:4 | F:2 C:2 | F:2 C:2 | G:2 C:2 | C:2 F:2 | C:2 G:2 | C:2 F:2 | C:2 G:2 | C:4 | F:2 C:2 | F:2 C:2 | G:2 C:2'
  },
  {
    id: 'birthday', name: 'Chúc mừng sinh nhật', by: 'Mildred & Patty Hill', diff: 1, bpm: 100, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'R:2 G4:.75 G4:.25 | A4 G4 C5 | B4:2 G4:.75 G4:.25 | A4 G4 D5 | C5:2 G4:.75 G4:.25 | G5 E5 C5 | B4 A4 F5:.75 F5:.25 | E5 C5 D5 | C5:3',
    chords: '-:3 | C:3 | G:3 | G:3 | C:3 | C:3 | F:3 | C:2 G:1 | C:3'
  },
  {
    id: 'odejoy', name: 'Khúc hoan ca', by: 'L. v. Beethoven', diff: 2, bpm: 108, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 | D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2',
    chords: 'C:4 | G:4 | C:4 | G:4 | C:4 | G:4 | C:4 | G:2 C:2 | G:2 C:2 | G:2 C:2 | G:2 C:2 | C:2 G:2 | C:4 | G:4 | C:4 | G:2 C:2'
  },
  {
    id: 'jingle', name: 'Tiếng chuông ngân', by: 'J. Pierpont', diff: 2, bpm: 116, meter: 4, tr: 12, style: 'pop', perc: 'bells',
    mel: 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 | E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4 F4 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4',
    chords: 'C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | D7:4 | G:4 | C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | G7:4 | C:4'
  },
  {
    id: 'silent', name: 'Đêm thánh vô cùng', by: 'F. X. Gruber', diff: 2, bpm: 84, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'G4:1.5 A4:.5 G4 | E4:3 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | B4:3 | C5:2 C5 | G4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 | C5:1.5 G4:.5 E4 | G4:1.5 F4:.5 D4 | C4:3',
    chords: 'C:3 | C:3 | C:3 | C:3 | G:3 | G:3 | C:3 | C:3 | F:3 | F:3 | C:3 | C:3 | F:3 | F:3 | C:3 | C:3 | G:3 | G7:3 | C:3 | C:3 | C:3 | G:3 | C:3'
  },
  {
    id: 'canon', name: 'Canon cung Rê', by: 'J. Pachelbel', diff: 3, bpm: 76, meter: 4, tr: 0, style: 'arp', arpStep: .5, arpLen: 4, perc: 'none',
    mel: 'F#5:2 E5:2 | D5:2 C#5:2 | B4:2 A4:2 | B4:2 C#5:2 | D5:2 C#5:2 | B4:2 A4:2 | G4:2 F#4:2 | G4:2 E4:2 | D4 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 | F#4 D4 E4 C#5 | D5 F#5 A5 A4 | B4 G4 A4 F#4 | E4:2 A4:2 | D5:4',
    chords: 'D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:4'
  },
  {
    id: 'elise', name: 'Gửi Elise', by: 'L. v. Beethoven', diff: 4, bpm: 66, meter: 1.5, tr: 0, style: 'arp', arpStep: .25, arpLen: 3, perc: 'none',
    mel: 'E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 G#4:.25 B4:.25 | C5:.5 R:.25 E4:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 C5:.25 B4:.25 | A4:.5 R:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 G#4:.25 B4:.25 | C5:.5 R:.25 E4:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 C5:.25 B4:.25 | A4:1.5',
    chords: '-:.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5'
  }
];
