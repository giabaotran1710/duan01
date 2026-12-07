/* Nhạc công - chương trình biểu diễn. Toàn bộ là giai điệu đã hết bản quyền (public domain).
 * mel: "NỐT[:phách]" cách nhau bởi khoảng trắng, "|" chỉ để dễ đọc, R là lặng. Mặc định 1 phách.
 * chords: "HỢP ÂM:phách", "-" là không đệm. tr: dịch cả bài theo nửa cung khi phát.
 * style: pop (bass + hợp âm theo phách), waltz (3/4), arp (rải hợp âm, arpStep phách mỗi nốt, arpLen số nốt mỗi hợp âm).
 * perc: none | march | bells
 * Thứ tự bài = thứ tự trong menu (dễ đến khó). Các bài Mutopia lấy từ MIDI Mutopia Project (mutopiaproject.org), đổi bằng tool/nhaccong-midi2song.py. */
window.NC_SONGS = [
  {
    id: 'grace', name: 'Amazing Grace', by: 'Giai điệu dân gian', diff: 1, bpm: 78, meter: 3, tr: 12, style: 'waltz', perc: 'none',
    mel: 'R:2 G3 | C4:2 E4:.5 C4:.5 | E4:2 D4 | C4:2 A3 | G3:2 G3 | C4:2 E4:.5 C4:.5 | E4:2 D4 | G4:2 E4 | G4:2 E4:.5 C4:.5 | E4:2 D4 | C4:2 A3 | G3:2 G3 | C4:2 E4:.5 C4:.5 | E4:2 D4 | C4:3',
    chords: '-:3 | C:3 | C:3 | F:3 | C:3 | C:3 | G:3 | G:3 | C:3 | C:3 | F:3 | C:3 | C:3 | G:3 | C:3'
  },
  {
    id: 'silent', name: 'Silent Night', by: 'F. X. Gruber', diff: 1, bpm: 66, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'G4:1.5 A4:.5 G4 | E4:3 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | B4:3 | C5:2 C5 | G4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 | C5:1.5 G4:.5 E4 | G4:1.5 F4:.5 D4 | C4:3',
    chords: 'C:3 | C:3 | C:3 | C:3 | G:3 | G:3 | C:3 | C:3 | F:3 | F:3 | C:3 | C:3 | F:3 | F:3 | C:3 | C:3 | G:3 | G7:3 | C:3 | C:3 | C:3 | G:3 | C:3'
  },
  {
    id: 'canon', name: 'Canon in D', by: 'J. Pachelbel', diff: 1, bpm: 64, meter: 4, tr: 0, style: 'arp', arpStep: .5, arpLen: 4, perc: 'none',
    mel: 'F#5:2 E5:2 | D5:2 C#5:2 | B4:2 A4:2 | B4:2 C#5:2 | D5:2 C#5:2 | B4:2 A4:2 | G4:2 F#4:2 | G4:2 E4:2 | D4 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 | F#4 D4 E4 C#5 | D5 F#5 A5 A4 | B4 G4 A4 F#4 | E4:2 A4:2 | D5:4',
    chords: 'D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2 | D:4'
  },
  {
    id: 'sakura', name: 'Sakura', by: 'Dân ca Nhật Bản', diff: 1, bpm: 72, meter: 4, tr: 0, style: 'arp', arpStep: .5, arpLen: 4, perc: 'none',
    mel: 'A4 A4 B4:2 | A4 A4 B4:2 | A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | A4 B4 C5 B4 | A4 B4:.5 A4:.5 F4:2 | E4 C4 E4 F4 | E4 E4:.5 C4:.5 B3:2 | A4 A4 B4:2 | A4 A4 B4:2 | E4 F4 B4:.5 A4:.5 F4 | E4:4',
    chords: 'Am:4 | Am:4 | Am:4 | Dm:4 | Am:4 | E:4 | Am:4 | Dm:4 | Am:4 | E:4 | Am:4 | Am:4 | Dm:2 E:2 | E:4'
  },
  {
    id: 'auld', name: 'Auld Lang Syne', by: 'Dân ca Scotland', diff: 1, bpm: 80, meter: 4, tr: 0, style: 'pop', perc: 'none',
    mel: 'R:3 G3 | C4:1.5 C4:.5 C4 E4 | D4:1.5 C4:.5 D4 E4:.5 D4:.5 | C4:1.5 C4:.5 E4 G4 | A4:3 A4 | G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 E4:.5 D4:.5 | C4:1.5 A3:.5 A3 G3 | C4:3 A4 | G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 A4 | G4:1.5 E4:.5 E4 G4 | A4:3 C5 | G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 E4:.5 D4:.5 | C4:1.5 A3:.5 A3 G3 | C4:4',
    chords: '-:4 | C:4 | G:4 | C:4 | F:4 | C:4 | G:4 | F:4 | C:4 | C:4 | G:4 | C:4 | F:4 | C:4 | G:4 | F:4 | C:4'
  },
  {
    id: 'mary', name: 'Mary Had a Little Lamb', by: 'Dân ca Mỹ', diff: 1, bpm: 110, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 D4:2 | E4 G4 G4:2 | E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4',
    chords: 'C:4 | C:4 | G:4 | C:4 | C:4 | C:4 | G:4 | C:4'
  },
  {
    id: 'brahms', name: 'Brahms\' Lullaby', by: 'J. Brahms', diff: 1, bpm: 66, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'R:2 E4:.5 E4:.5 | G4:2 E4:.5 E4:.5 | G4:2 E4:.5 G4:.5 | C5 B4:1.5 A4:.5 | A4 G4 D4:.5 E4:.5 | F4 D4 D4:.5 E4:.5 | F4:2 D4:.5 F4:.5 | B4:.5 A4:.5 G4 B4 | C5:2 C4:.5 C4:.5 | C5:2 A4:.5 F4:.5 | G4:2 E4:.5 C4:.5 | F4 G4 A4 | G4:2 C4:.5 C4:.5 | C5:2 A4:.5 F4:.5 | G4:2 E4:.5 C4:.5 | F4 E4 D4 | C4:3',
    chords: '-:3 | C:3 | C:3 | C:3 | G:3 | G7:3 | G7:3 | G:3 | C:3 | F:3 | C:3 | G:3 | C:3 | F:3 | C:3 | G:3 | C:3'
  },
  {
    id: 'london', name: 'London Bridge Is Falling Down', by: 'Đồng dao Anh', diff: 1, bpm: 112, meter: 4, tr: 12, style: 'pop', perc: 'march',
    mel: 'G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4 E4 F4:2 | E4 F4 G4:2 | G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4:2 G4:2 | E4 C4:3',
    chords: 'C:4 | C:4 | G:4 | C:4 | C:4 | C:4 | G:4 | C:4'
  },
  {
    id: 'greensleeves', name: 'Greensleeves', by: 'Dân ca Anh', diff: 1, bpm: 90, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'R:2 A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:2 A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3 | A4:3',
    chords: '-:3 | Am:3 | C:3 | G:3 | Em:3 | Am:3 | E:3 | E:3 | Am:3 | Am:3 | C:3 | G:3 | Em:3 | Am:3 | E:3 | Am:3 | Am:3'
  },
  {
    id: 'gymno', name: 'Gymnopédie No. 1', by: 'E. Satie', diff: 1, bpm: 76, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'R F#4:2 | R F#4:2 | R F#4:2 | R F#4:2 | R F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4 F#4:2 | F#4 F#4:3 | F#4:3 | F#4:3 | F#4:2 | R F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4 F#4:2 | C#5 F#4:2 | F#5 F#4:2 | E4:9 | A4 B4 C5 | E5 D5 B4 | D5 C5 B4 | D5:5 | D5 | E5 F5 G5 | A5 C5 D5 | E5 D5 B4 | D5:5 | D5 | G5 G4:2 | F#5 F#4:2 | B4 A4 B4 | C#5 D5 E5 | C#5 D5 E5 | F#4 D4 G4 | C5:3 | D5:3',
    chords: 'G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | G:3 | D:3 | F#m:3 | Bm:3 | Em:6 | D:3 | A:3 | G:6 | D:12 | G:3 | D:6 | Em:3 | F#m:3 | Bm:3 | A:6 | Em:3 | C:3 | D:3'
  },
  {
    id: 'jingle', name: 'Jingle Bells', by: 'J. Pierpont', diff: 1, bpm: 104, meter: 4, tr: 12, style: 'pop', perc: 'bells',
    mel: 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 | E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4 F4 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4',
    chords: 'C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | D7:4 | G:4 | C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | G7:4 | C:4'
  },
  {
    id: 'twinkle', name: 'Twinkle, Twinkle, Little Star', by: 'Dân ca Pháp', diff: 1, bpm: 112, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2',
    chords: 'C:4 | F:2 C:2 | F:2 C:2 | G:2 C:2 | C:2 F:2 | C:2 G:2 | C:2 F:2 | C:2 G:2 | C:4 | F:2 C:2 | F:2 C:2 | G:2 C:2'
  },
  {
    id: 'susanna', name: 'Oh! Susanna', by: 'S. Foster', diff: 2, bpm: 120, meter: 4, tr: 12, style: 'pop', perc: 'march',
    mel: 'R:3 C4:.5 D4:.5 | E4 G4 G4:1.5 A4:.5 | G4 E4 C4:1.5 D4:.5 | E4 E4 D4 C4 | D4:3 C4:.5 D4:.5 | E4 G4 G4:1.5 A4:.5 | G4 E4 C4:1.5 D4:.5 | E4 E4 D4 D4 | C4:4',
    chords: '-:4 | C:4 | C:4 | C:4 | G:4 | C:4 | C:4 | G:4 | C:4'
  },
  {
    id: 'birthday', name: 'Happy Birthday to You', by: 'Mildred & Patty Hill', diff: 2, bpm: 94, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'R:2 G4:.75 G4:.25 | A4 G4 C5 | B4:2 G4:.75 G4:.25 | A4 G4 D5 | C5:2 G4:.75 G4:.25 | G5 E5 C5 | B4 A4 F5:.75 F5:.25 | E5 C5 D5 | C5:3',
    chords: '-:3 | C:3 | G:3 | G:3 | C:3 | C:3 | F:3 | C:2 G:1 | C:3'
  },
  {
    id: 'yankee', name: 'Yankee Doodle', by: 'Dân ca Mỹ', diff: 2, bpm: 120, meter: 4, tr: 12, style: 'pop', perc: 'march',
    mel: 'C4 C4 D4 E4 | C4 E4 D4 G3 | C4 C4 D4 E4 | C4:2 B3:2 | C4 C4 D4 E4 | F4 E4 D4 C4 | B3 G3 A3 B3 | C4:2 C4:2',
    chords: 'C:4 | C:2 G:2 | C:4 | C:2 G:2 | C:4 | F:2 C:2 | G:4 | C:4'
  },
  {
    id: 'odejoy', name: 'Ode to Joy', by: 'L. v. Beethoven', diff: 2, bpm: 120, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 | D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2',
    chords: 'C:4 | G:4 | C:4 | G:4 | C:4 | G:4 | C:4 | G:2 C:2 | G:2 C:2 | G:2 C:2 | G:2 C:2 | C:2 G:2 | C:4 | G:4 | C:4 | G:2 C:2'
  },
  {
    id: 'macdonald', name: 'Old MacDonald Had a Farm', by: 'Dân ca Mỹ', diff: 2, bpm: 116, meter: 4, tr: 0, style: 'pop', perc: 'march',
    mel: 'C5 C5 C5 G4 | A4 A4 G4:2 | E5 E5 D5 D5 | C5:3 G4 | C5 C5 C5 G4 | A4 A4 G4:2 | E5 E5 D5 D5 | C5:3 G4:.5 G4:.5 | C5 C5 C5 G4:.5 G4:.5 | C5 C5 C5:2 | C5:.5 C5:.5 C5 C5:.5 C5:.5 C5 | C5:.5 C5:.5 C5:.5 C5:.5 C5 C5 | C5 C5 C5 G4 | A4 A4 G4:2 | E5 E5 D5 D5 | C5:4',
    chords: 'C:4 | F:2 C:2 | C:2 G:2 | C:4 | C:4 | F:2 C:2 | C:2 G:2 | C:4 | C:4 | C:4 | C:4 | C:4 | C:4 | F:2 C:2 | C:2 G:2 | C:4'
  },
  {
    id: 'buomvang', name: 'Kìa con bướm vàng', by: 'Giai điệu dân gian Pháp', diff: 2, bpm: 104, meter: 4, tr: 12, style: 'pop', perc: 'none',
    mel: 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2',
    chords: 'C:4 | C:4 | C:4 | C:4 | C:4 | C:4 | C:1 G:1 C:2 | C:1 G:1 C:2'
  },
  {
    id: 'deck', name: 'Deck the Halls', by: 'Dân ca xứ Wales', diff: 2, bpm: 112, meter: 4, tr: 12, style: 'pop', perc: 'bells',
    mel: 'G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 | C4 B3 C4:2 | G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 | C4 B3 C4:2 | D4:1.5 E4:.5 F4 D4 | E4:1.5 F4:.5 G4 D4 | E4:.5 F4:.5 G4 A4:.5 B4:.5 C5 | B4 A4 G4:2 | G4:1.5 F4:.5 E4 D4 | C4 D4 E4 C4 | A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 | E4 D4 C4:2',
    chords: 'C:4 | C:4 | G:2 C:2 | G:2 C:2 | C:4 | C:4 | G:2 C:2 | G:2 C:2 | G:4 | C:2 G:2 | C:4 | D7:2 G:2 | C:4 | C:4 | F:2 C:2 | G:2 C:2'
  },
  {
    id: 'linhchi', name: 'March of the Wooden Soldiers', by: 'P. I. Tchaikovsky', diff: 3, bpm: 120, meter: 2, tr: 0, style: 'pop', perc: 'march',
    mel: 'D5:0.5 R:0.5 D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R E5:0.5 R:0.5 | F#5:0.5 R:0.5 F#5:0.5 R:0.5 | G5:0.75 F#5:0.25 R:0.75 D5:0.25 | R:2 | D5:0.5 R:0.5 D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R E5:0.5 R:0.5 | F#5:0.5 R:0.5 F#5:0.5 R:0.5 | E5:0.75 D5:0.25 R:0.75 B4:0.25 | R:2 | A4:0.5 R:0.5 A4:0.5 R:0.5 | A#4:0.75 A4:0.25 R:0.75 G#4:0.25 | R A4:0.5 R:0.5 | A#4:0.75 A4:0.25 R:0.75 G#4:0.25 | R B4:0.5 R:0.5 | C#5:0.5 R:0.5 C#5:0.5 R:0.5 | D5:0.75 C#5:0.25 R:0.75 A4:0.25 | R:2 | A4:0.5 R:0.5 A4:0.5 R:0.5 | A#4:0.75 A4:0.25 R:0.75 G#4:0.25 | R A4:0.5 R:0.5 | A#4:0.75 A4:0.25 R:0.75 G#4:0.25 | R B4:0.5 R:0.5 | C#5:0.5 R:0.5 C#5:0.5 R:0.5 | D5:0.75 C#5:0.25 R:0.75 C#5:0.25 | R:2 | D5:0.5 R:0.5 D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R E5:0.5 R:0.5 | F#5:0.5 R:0.5 F#5:0.5 R:0.5 | G5:0.75 F#5:0.25 R:0.75 D5:0.25 | R:2 | D5:0.5 R:0.5 D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R D5:0.5 R:0.5 | B4:0.75 A#4:0.25 R:0.75 C#5:0.25 | R E5:0.5 R:0.5 | F#5:0.5 R:0.5 F#5:0.5 R:0.5 | E5:0.75 D#5:0.25 R:0.75 F#5:0.25 | R:0.5',
    chords: 'D:2 | G:2 | D:2 | G:2 | D:6 | A:2 | D:2 | G:2 | D:2 | G:2 | D:4 | A:6 | D:2 | A:2 | D:2 | A:2 | F#m:2 | Bm:2 | E:2 | A:2 | D:2 | A:2 | D:2 | A:2 | F#m:2 | Bm:2 | A:2 | D:2 | G:2 | D:2 | G:2 | D:6 | A:2 | D:2 | G:2 | D:2 | G:2 | D:2 | Bm:2 | Em:2 | D:0.5'
  },
  {
    id: 'wewish', name: 'We Wish You a Merry Christmas', by: 'Dân ca Anh', diff: 3, bpm: 120, meter: 3, tr: 0, style: 'waltz', perc: 'bells',
    mel: 'R:2 G4 | C5 C5:.5 D5:.5 C5:.5 B4:.5 | A4 A4 A4 | D5 D5:.5 E5:.5 D5:.5 C5:.5 | B4 G4 G4 | E5 E5:.5 F5:.5 E5:.5 D5:.5 | C5 A4 G4:.5 G4:.5 | A4 D5 B4 | C5:2 G4 | C5 C5 C5 | B4:2 B4 | C5 B4 A4 | G4:2 D5 | E5 D5:.5 D5:.5 C5:.5 C5:.5 | G5 G4 G4:.5 G4:.5 | A4 D5 B4 | C5:3',
    chords: '-:3 | C:3 | F:3 | D7:3 | G:3 | C:3 | F:3 | G:3 | C:3 | C:3 | G:3 | C:3 | G:3 | C:3 | C:3 | G:3 | C:3'
  },
  {
    id: 'phapco', name: 'Old French Song', by: 'P. I. Tchaikovsky', diff: 3, bpm: 80, meter: 2, tr: 0, style: 'pop', perc: 'none',
    mel: 'D4:0.5 | G4:0.5 A4:0.5 A#4:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:0.5 D#5:0.25 D5:0.25 C5:0.5 A#4:0.5 | A4:1.75 G4:0.25 | G4:1.5 D4:0.5 | G4:0.5 A4:0.5 A#4:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:0.5 D#5:0.25 D5:0.25 C5:0.5 A#4:0.5 | A4:1.75 G4:0.25 | G4:2 | G4 G4:0.5 A4:0.5 | A#4:1.5 A#4:0.5 | C5 C5 | A4:1.5 A4:0.5 | D5:1.5 D5:0.5 | D#5:0.5 F5:0.25 D#5:0.25 D5:0.5 C5:0.5 | A#4 A4:0.5 G4:0.5 | A4:1.5 D4:0.5 | G4:0.5 A4:0.5 A#4:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:1.5 D5:0.5 | C5:0.5 D5:0.5 D#5:0.5 C5:0.5 | D5:0.5 D#5:0.25 D5:0.25 C5:0.5 A#4:0.5 | A4 D4:0.75 G4:0.25 | G4:2',
    chords: 'D:0.5 | Gm:4 | Cm:2 | Gm:2 | Cm:2 | Gm:2 | D:2 | Gm:6 | Cm:2 | Gm:2 | Cm:2 | Gm:2 | D:2 | Gm:2 | Cm:2 | D#:2 | Cm:2 | D:2 | Gm:2 | Cm:2 | Gm:2 | D:2 | Gm:4 | Cm:2 | Gm:2 | Cm:2 | Gm:2 | D:2 | Gm:2'
  },
  {
    id: 'ave', name: 'Ave Maria', by: 'F. Schubert', diff: 3, bpm: 54, meter: 4, tr: 0, style: 'arp', perc: 'none', arpStep: .5, arpLen: 8,
    mel: 'R:9 | A#4:1.5 A4:0.25 A#4:0.25 D5:1.75 | C5:0.25 A#4 R C5 | D5:0.25 A4:0.25 G4:0.25 A4:0.25 A#4 R:0.5 D5:0.5 D5:0.75 C5:0.125 A#4:0.125 | A4:0.25 G4:0.25 D5:0.25 E5:0.25 D5 C#5:0.75 A4:0.25 C5:0.75 A#4:0.25 | A4:0.125 C5:0.25 D5:0.125 D#5:0.125 C5:0.25 A4:0.125 A#4:1.5 D5:0.25 C5:0.25 C5:0.75 A4:0.25 | G4:0.125 B4:0.25 D5:0.125 F5:0.125 D5:0.25 B4:0.125 C5:1.125 G4:0.25 A4:0.125 A#4:0.125 C5:0.25 G4:0.125 F4 | R:0.5 F4:0.5 C5:0.75 C5:0.25 C5:0.375 B4:0.125 C5:0.375 D5:0.125 C5:0.375 D5:0.125 A#4:0.5 | R:0.5 A#4:0.5 C5:0.75 C5:0.25 C5:0.125 B4:0.25 C5:0.125 D#5:0.125 D5:0.25 C5:0.125 A#4 | R:0.5 A#4:0.5 C5:0.75 C5:0.25 D5:0.375 D#5:0.125 D#5:0.125 C5:0.25 D5:0.125 F5:0.5 D#5:0.5 | R:0.75 G4:0.25 D5:0.75 C5:0.25 A#4:0.125 A4:0.25 A#4:0.125 C#5:0.125 C5:0.25 A#4:0.125 C5:1.5 | R:0.5 A#4:1.5 A4:0.25 A#4:0.25 D5:1.75 | C5:0.25 A#4 R',
    chords: 'A#:12 | Gm:4 | A#:4 | D:4 | Gm:4 | F:16 | Cm:4 | A#:7'
  },
  {
    id: 'korobeiniki', name: 'Korobeiniki', by: 'Dân ca Nga', diff: 3, bpm: 132, meter: 4, tr: 0, style: 'pop', perc: 'march',
    mel: 'E5 B4:.5 C5:.5 D5 C5:.5 B4:.5 | A4 A4:.5 C5:.5 E5 D5:.5 C5:.5 | B4:1.5 C5:.5 D5 E5 | C5 A4 A4:2 | R:.5 D5 F5:.5 A5 G5:.5 F5:.5 | E5:1.5 C5:.5 E5 D5:.5 C5:.5 | B4 B4:.5 C5:.5 D5 E5 | C5 A4 A4:2 | E5 B4:.5 C5:.5 D5 C5:.5 B4:.5 | A4 A4:.5 C5:.5 E5 D5:.5 C5:.5 | B4:1.5 C5:.5 D5 E5 | C5 A4 A4:2 | R:.5 D5 F5:.5 A5 G5:.5 F5:.5 | E5:1.5 C5:.5 E5 D5:.5 C5:.5 | B4 B4:.5 C5:.5 D5 E5 | C5 A4 A4:2',
    chords: 'E:4 | Am:4 | E:4 | Am:4 | Dm:4 | C:4 | E:4 | Am:4 | E:4 | Am:4 | E:4 | Am:4 | Dm:4 | C:4 | E:4 | Am:4'
  },
  {
    id: 'minuetgm', name: 'Minuet in G minor', by: 'J. S. Bach', diff: 3, bpm: 112, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'A#5 A5 G5 | A5 D5 D5 | G5 G4:0.5 A4:0.5 A#4:0.5 C5:0.5 | D5:3 | D#5 F5:0.5 D#5:0.5 D5:0.5 C5:0.5 | D5 D#5:0.5 D5:0.5 C5:0.5 A#4:0.5 | C5 D5:0.5 C5:0.5 A#4:0.5 C5:0.5 | A4:3 | A#5 A5 G5 | A5 D5 D5 | G5 G4:0.5 A4:0.5 A#4:0.5 C5:0.5 | D5:3 | F5 G5:0.5 F5:0.5 D#5:0.5 D5:0.5 | D#5 F5:0.5 D#5:0.5 D5:0.5 C5:0.5 | D5 G5 C5 | A#4:3 | D5 A#4:0.5 C5:0.5 D5:0.5 E5:0.5 | F5 G5 A5 | A#5 G5:0.5 A5:0.5 A#5:0.5 G5:0.5 | A5 G5:0.5 A5:0.5 F5 | F4:0.5 G4:0.5 A4:0.5 A#4:0.5 C5:0.5 D5:0.5 | D#5 D5 C5 | F5 A#4 A4 | A#4:3 | G4 D5:0.5 C5:0.5 D5 | G4 D#5:0.5 D5:0.5 D#5 | G4:0.5 D5:0.5 F#4:0.5 C5:0.5 G4:0.5 A#4:0.5 | A4:2 R | D4:0.5 E4:0.5 F#4:0.5 G4:0.5 A4:0.5 A#4:0.5 | C5 A#4 A4 | A#4:0.5 C5:0.5 G4 F#4 | G4:3',
    chords: 'Gm:3 | Dm:3 | D#:3 | D:3 | D#:3 | Gm:3 | Am:3 | D:3 | Gm:3 | Dm:3 | D#:3 | D:3 | G:3 | F:6 | A#:6 | F:3 | C:3 | F:6 | Cm:3 | Dm:3 | A#:3 | G:3 | Cm:3 | Gm:3 | D:6 | Cm:3 | Gm:6'
  },
  {
    id: 'minuet', name: 'Minuet in G', by: 'C. Petzold', diff: 4, bpm: 120, meter: 3, tr: 0, style: 'waltz', perc: 'none',
    mel: 'D5 G4:.5 A4:.5 B4:.5 C5:.5 | D5 G4 G4 | E5 C5:.5 D5:.5 E5:.5 F#5:.5 | G5 G4 G4 | C5 D5:.5 C5:.5 B4:.5 A4:.5 | B4 C5:.5 B4:.5 A4:.5 G4:.5 | F#4 G4:.5 A4:.5 B4:.5 G4:.5 | A4:3 | D5 G4:.5 A4:.5 B4:.5 C5:.5 | D5 G4 G4 | E5 C5:.5 D5:.5 E5:.5 F#5:.5 | G5 G4 G4 | C5 D5:.5 C5:.5 B4:.5 A4:.5 | B4 C5:.5 B4:.5 A4:.5 G4:.5 | A4 B4:.5 A4:.5 G4:.5 F#4:.5 | G4:3',
    chords: 'G:3 | G:3 | C:3 | G:3 | C:3 | G:3 | D:3 | D:3 | G:3 | G:3 | C:3 | G:3 | C:3 | G:3 | D:3 | G:3'
  },
  {
    id: 'cancan', name: 'Can-Can', by: 'J. Offenbach', diff: 4, bpm: 120, meter: 4, tr: 12, style: 'pop', perc: 'march',
    mel: 'C4:2 D4:.5 F4:.5 E4:.5 D4:.5 | G4 G4 G4:.5 A4:.5 E4:.5 F4:.5 | D4 D4 D4:.5 F4:.5 E4:.5 D4:.5 | C4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 | C4:2 D4:.5 F4:.5 E4:.5 D4:.5 | G4 G4 G4:.5 A4:.5 E4:.5 F4:.5 | D4 D4 D4:.5 F4:.5 E4:.5 D4:.5 | C4:.5 G4:.5 D4:.5 E4:.5 C4:2',
    chords: 'C:4 | C:4 | G:4 | G:2 C:2 | C:4 | C:4 | G:4 | G:2 C:2'
  },
  {
    id: 'musette', name: 'Musette in D', by: 'J. S. Bach', diff: 4, bpm: 104, meter: 2, tr: 0, style: 'pop', perc: 'none',
    mel: 'A5 G5:0.5 E5:0.5 | A5 G5:0.5 E5:0.5 | F#4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4:0.5 A4:0.5 F#4:0.5 D4:0.5 | A5 G5:0.5 E5:0.5 | A5 G5:0.5 E5:0.5 | F#4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4:0.5 A4:0.5 D4 | C#5:0.5 E5:0.5 C#5:0.5 E5:0.5 | A5:0.5 E5:0.5 E5 | A5:0.5 E5:0.5 A5:0.5 E5:0.5 | D5:0.5 B4:0.5 B4:0.5 E4:0.5 | E5:0.5 D#5:0.5 E4:0.5 D5 | C#5:0.5 A5:0.5 G#5:0.5 | E5:0.5 D#5:0.5 E4:0.5 D5 | C#5:0.5 A5:0.5 G#5:0.5 | E5:0.5 C#5:0.5 E5:0.5 C#5:0.5 | E5:0.5 G#4:0.5 A4:0.5 D5:0.5 | C#5:0.5 E5:0.5 A4:0.5 D4:0.5 | C#4:0.5 E4:0.5 A3',
    chords: 'D:4 | F#m:2 | D:6 | F#m:2 | D:2 | A:8 | E:10 | D:2 | A:4'
  },
  {
    id: 'elise', name: 'Für Elise', by: 'L. v. Beethoven', diff: 4, bpm: 66, meter: 1.5, tr: 0, style: 'arp', arpStep: .25, arpLen: 3, perc: 'none',
    mel: 'E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 G#4:.25 B4:.25 | C5:.5 R:.25 E4:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 C5:.25 B4:.25 | A4:.5 R:.5 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 G#4:.25 B4:.25 | C5:.5 R:.25 E4:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 R:.25 C4:.25 E4:.25 A4:.25 | B4:.5 R:.25 E4:.25 C5:.25 B4:.25 | A4:1.5',
    chords: '-:.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5 | -:1.5 | Am:1.5 | E:1.5 | Am:1.5'
  },
  {
    id: 'nacht', name: 'Eine kleine Nachtmusik', by: 'W. A. Mozart', diff: 5, bpm: 132, meter: 4, tr: 0, style: 'pop', perc: 'none',
    mel: 'G5 R:0.5 D5:0.5 G5 R:0.5 D5:0.5 | G5:0.5 D5:0.5 G5:0.5 B5:0.5 D6 R | C6 R:0.5 A5:0.5 C6 R:0.5 A5:0.5 | C6:0.5 A5:0.5 F#5:0.5 A5:0.5 D5 R | G5:0.5 R:0.5 G5:1.5 B5:0.5 A5:0.5 G5:0.5 | A5:0.167 R:0.333 G5:0.5 F#5:1.5 A5:0.5 C6:0.5 F#5:0.5 | A5:0.5 G5:0.5 G5:1.5 B5:0.5 A5:0.5 G5:0.5 | A5:0.167 R:0.333 G5:0.5 F#5:1.5 A5:0.5 C6:0.5 F#5:0.5 | G5:0.5 G5:0.5 F#5:0.5 E5:0.5 G5:0.5 G5:0.5 B5:0.167 R:0.333 G5:0.5 | B5:0.5 B5:0.5 D6:0.167 R:0.333 B5:0.5 D6 R | D5:2 E5:1.75 D5:0.583 | R:0.667 C5 B4 B4 | A4 A4 G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 | G4:0.5 R:0.5 A4:0.5 R:0.5 B4:0.5 R:1.5 | D5:2 E5:2 | D5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 B4:0.5 B4:0.5 B4:0.5 | B4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 | G4:2.5 A4:0.167 R:0.333 A4:0.5 F#4:0.5 | B4:2.5 C5:0.167 R:0.333 C5:0.5 A4:0.5 | D5:0.5 D5:0.5 D5:0.5 D5:0.5 E5:0.5 E5:0.5 F#5:0.5 F#5:0.5 | G5:0.5 G5:0.5 A5:0.5 A5:0.5 B5:0.5 B5:0.5 C#6:0.5 C#6:0.5 | D6:1.5 A5:0.5 C#6:0.75 A5:0.25 R:0.75 A5:0.25 | R:1.5 A5:0.5 C#6:0.75 A5:0.25 R:0.75 A5:0.25 | R:0.5 D6 D6 D6 D6:0.5 | E5:0.5 D6 D6 D6 D6:0.5 | C#6:0.5 A5:0.5 D6:0.5 A5:0.5 C#6:0.5 A5:0.5 D6:0.5 A5:0.5 | C#6:0.5 A4:0.5 A4:0.5 A4:0.5 A4 R | A5:1.5 G5:0.167 R:0.333 D5:0.5 R:0.5 B5:0.5 R:0.5',
    chords: 'G:8 | Am:4 | D:4 | G:32 | Am:4 | G:12 | Am:4 | G:16 | D:16 | A:8 | D:4'
  },
  {
    id: 'nuivua', name: 'In the Hall of the Mountain King', by: 'E. Grieg', diff: 5, bpm: 126, meter: 4, tr: 0, style: 'pop', perc: 'none',
    mel: 'B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4 | F4:.5 C#4:.5 F4 E4:.5 C4:.5 E4 | B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5 | A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2 | F#4:.5 G#4:.5 A#4:.5 B4:.5 C#5:.5 A#4:.5 C#5 | D5:.5 A#4:.5 D5 C#5:.5 A#4:.5 C#5 | F#4:.5 G#4:.5 A#4:.5 B4:.5 C#5:.5 A#4:.5 C#5 | D5:.5 A#4:.5 D5 C#5:2',
    chords: 'Bm:4 | F#:4 | Bm:4 | Bm:4 | F#:4 | F#:4 | F#:4 | F#:4'
  },
  {
    id: 'entertainer', name: 'The Entertainer', by: 'S. Joplin', diff: 5, bpm: 76, meter: 2, tr: 0, style: 'pop', perc: 'none',
    mel: 'D6:0.25 E6:0.25 C6:0.25 A5:0.5 B5:0.25 G5:0.5 | D5:0.25 E5:0.25 C5:0.25 A4:0.5 B4:0.25 G4:0.5 | D4:0.25 E4:0.25 C4:0.25 R:2.25 | G5:0.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.5 | C6:0.25 D6:0.25 D#6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.75 | A5:0.25 G5:0.25 | F#5:0.25 A5:0.25 C6:0.25 E6:0.5 D6:0.25 C6:0.25 A5:0.25 | D6:1.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.5 | C6:0.25 D6:0.25 D#6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.5 C6:0.25 D6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 C6:0.25 D6:0.25 C6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 C6:0.25 D6:0.25 C6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.5 | C6:0.25 D6:0.25 D#6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.75 | A5:0.25 G5:0.25 | F#5:0.25 A5:0.25 C6:0.25 E6:0.5 D6:0.25 C6:0.25 A5:0.25 | D6:1.5 D4:0.25 D#4:0.25 | E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.5 | C6:0.25 D6:0.25 D#6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.5 C6:0.25 D6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 C6:0.25 D6:0.25 C6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 C6:0.25 D6:0.25 C6:0.25 | E6:0.25 C6:0.25 D6:0.25 E6:0.5 B5:0.25 D6:0.5 | C6:1.25 E5:0.25 F5:0.25 F#5:0.25 | G5:0.5 A5:0.25 G5:0.5 E5:0.25 F5:0.25 F#5:0.25 | G5:0.5 A5:0.25 G5:0.5 E5:0.25 C5:0.25 G4:0.25 | A4:0.25 B4:0.25 C5:0.25 D5:0.25 E5:0.25 D5:0.25 C5:0.25 D5:0.25 | G4:0.25 E5:0.25 F5:0.25 G5:0.25 A5:0.25 G5:0.25 E5:0.25 F5:0.25 | G5:0.5 A5:0.25 G5:0.5 E5:0.25 F5:0.25 F#5:0.25 | G5:0.5 A5:0.25 G5:0.5 G5:0.25 A5:0.25 A#5:0.25 | B5:0.25 B5:0.5 B5:0.5 A5:0.25 F#5:0.25 D5:0.25 | G5:1.25 E5:0.25 F5:0.25 F#5:0.25 | G5:0.5 A5:0.25 G5:0.5 E5:0.25 F5:0.25 F#5:0.25 | G5:0.5 A5:0.25 G5:0.5 E5:0.25 C5:0.25 G4:0.25 | A4:0.25 B4:0.25 C5:0.25 D5:0.25 E5:0.25 D5:0.25 C5:0.25 D5:0.25 | C5:1.25 G4:0.25 F#4:0.25 G4:0.25 | C5:0.5 A4:0.25 C5:0.5 A4:0.25 C5:0.25 A4:0.25 | G4:0.25 C5:0.25 E5:0.25 G5:0.5 E5:0.25 C5:0.25 G4:0.25 | A4:0.5 C5:0.5 E5:0.25 D5:0.5 C5:1.5 | E6:0.25 F6:0.25 F#6:0.25',
    chords: 'G:4 | Am:2 | G:2 | C:12 | D:2 | G:2 | C:10 | Am:2 | G:2 | C:14 | D:2 | G:2 | C:10 | Am:2 | G:2 | C:6 | F:2 | C:6 | G:4 | C:4 | F:2 | C:2 | F:2 | C:2 | D:2 | C:2'
  },
  {
    id: 'turca', name: 'Rondo alla Turca', by: 'W. A. Mozart', diff: 5, bpm: 108, meter: 2, tr: 0, style: 'pop', perc: 'march',
    mel: 'B4:0.25 A4:0.25 G#4:0.25 A4:0.25 | C5:0.5 R:0.5 D5:0.25 C5:0.25 B4:0.25 C5:0.25 | E5:0.5 R:0.5 F5:0.25 E5:0.25 D#5:0.25 E5:0.25 | B5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 A5:0.25 G#5:0.25 A5:0.25 | C6 A5:0.5 C6:0.5 | B5:0.5 A5:0.5 G5:0.5 A5:0.5 | B5:0.5 A5:0.5 G5:0.5 A5:0.5 | B5:0.5 A5:0.5 G5:0.5 F#5:0.5 | E5 E5:0.5 F5:0.5 | G5:0.5 G5:0.5 A5:0.25 G5:0.25 F5:0.25 E5:0.25 | D5:0.5 G4:0.5 E5:0.5 F5:0.5 | G5:0.5 G5:0.5 A5:0.25 G5:0.25 F5:0.25 E5:0.25 | D5 C5:0.5 D5:0.5 | E5:0.5 E5:0.5 F5:0.25 E5:0.25 D5:0.25 C5:0.25 | B4:0.5 E4:0.5 C5:0.5 D5:0.5 | E5:0.5 E5:0.5 F5:0.25 E5:0.25 D5:0.25 C5:0.25 | B4 B4:0.25 A4:0.25 G#4:0.25 A4:0.25 | C5:0.5 R:0.5 D5:0.25 C5:0.25 B4:0.25 C5:0.25 | E5:0.5 R:0.5 F5:0.25 E5:0.25 D#5:0.25 E5:0.25 | B5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 A5:0.25 G#5:0.25 A5:0.25 | C6:0.5 R:0.5 A5:0.5 B5:0.5 | C6:0.5 B5:0.5 A5:0.5 G#5:0.5 | A5:0.5 E5:0.5 F5:0.5 D5:0.5 | C5 B4:0.75 A4:0.25 | B4 A5:0.5 B5:0.5 | C#6 A5:0.5 B5:0.5 | C#6:0.5 B5:0.5 A5:0.5 G#5:0.5 | F#5:0.5 G#5:0.5 A5:0.5 B5:0.5 | G#5:0.5 E5:0.5 A5:0.5 B5:0.5 | C#6 A5:0.5 B5:0.5 | C#6:0.5 B5:0.5 A5:0.5 G#5:0.5 | F#5:0.5 B5:0.5 G#5:0.5 E5:0.5 | A5 C#6:0.25 D6:0.25 C#6:0.25 B5:0.25 | A5:0.25 B5:0.25 A5:0.25 G#5:0.25 F#5:0.25 A5:0.25 G#5:0.25 F#5:0.25 | F5:0.25 F#5:0.25 G#5:0.25 F5:0.25 C#5:0.25 D#5:0.25 F5:0.25 C#5:0.25 | F#5:0.25 F5:0.25 F#5:0.25 G#5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 | C#6:0.25 C6:0.25 C#6:0.25 C6:0.25 C#6:0.25 D6:0.25 C#6:0.25 B5:0.25 | A5:0.25 B5:0.25 A5:0.25 G#5:0.25 F#5:0.25 A5:0.25 G#5:0.25 F#5:0.25 | E5:0.25 F#5:0.25 G#5:0.25 E5:0.25 C#5:0.25 D#5:0.25 E5:0.25 C#5:0.25 | D#5:0.25 E5:0.25 F#5:0.25 D#5:0.25 C5:0.25 C#5:0.25 D#5:0.25 C5:0.25 | C#5 E5:0.25 D5:0.25 C#5:0.25 B4:0.25 | A4:0.25 B4:0.25 C#5:0.25 D5:0.25 E5:0.25 F#5:0.25 G#5:0.25 A5:0.25 | A5:0.25 G#5:0.25 F#5:0.25 E5:0.25 E5:0.25 D5:0.25 C#5:0.25 B4:0.25 | A4:0.25 B4:0.25 C#5:0.25 D5:0.25 E5:0.25 F#5:0.25 G#5:0.25 A5:0.25 | A#5:0.5 B5:0.5 E5:0.25 D5:0.25 C#5:0.25 B4:0.25 | A4:0.25 B4:0.25 C#5:0.25 D5:0.25 E5:0.25 F#5:0.25 G#5:0.25 A5:0.25 | A5:0.25 G#5:0.25 F#5:0.25 E5:0.25 E5:0.25 D5:0.25 C#5:0.25 B4:0.25 | C#5:0.25 E5:0.25 A4:0.25 C#5:0.25 B4:0.25 D5:0.25 G#4:0.25 B4:0.25 | A4 C#6:0.25 D6:0.25 C#6:0.25 B5:0.25 | A5:0.25 B5:0.25 A5:0.25 G#5:0.25 F#5:0.25 A5:0.25 G#5:0.25 F#5:0.25 | F5:0.25 F#5:0.25 G#5:0.25 F5:0.25 C#5:0.25 D#5:0.25 F5:0.25 C#5:0.25 | F#5:0.25 F5:0.25 F#5:0.25 G#5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 | C#6:0.25 C6:0.25 C#6:0.25 C6:0.25 C#6:0.25 C6:0.25 C#6:0.25 A#5:0.25 | D6:0.25 C#6:0.25 D6:0.25 C#6:0.25 D6:0.25 C#6:0.25 D6:0.25 C#6:0.25 | D6:0.25 C#6:0.25 B5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 G#5:0.25 | A5:0.25 B5:0.25 C#6:0.25 F#5:0.25 F5:0.25 F#5:0.25 G#5:0.25 F5:0.25 | F#5 A5:0.5 B5:0.5 | C#6 A5:0.5 B5:0.5 | C#6:0.5 B5:0.5 A5:0.5 G#5:0.5 | F#5:0.5 G#5:0.5 A5:0.5 B5:0.5 | G#5:0.5 E5:0.5 A5:0.5 B5:0.5 | C#6 A5:0.5 B5:0.5 | C#6:0.5 B5:0.5 A5:0.5 G#5:0.5 | F#5:0.5 B5:0.5 G#5:0.5 E5:0.5 | A5 B4:0.25 A4:0.25 G#4:0.25 A4:0.25',
    chords: 'A:1 | Am:8 | Em:8 | C:2 | G:2 | C:2 | G:2 | Am:2 | E:2 | Am:2 | E:2 | Am:10 | Dm:2 | E:2 | A:6 | D:2 | E:2 | A:4 | E:2 | A:14 | D:2 | A:4 | E:2 | A:2 | E:2 | A:2 | E:2 | D:2 | A:10 | Bm:2 | E:2 | A:2 | D:2 | A:4 | D:2 | E:2 | A:4 | E:2 | A:2'
  }
];
