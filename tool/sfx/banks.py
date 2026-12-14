# Bảng chọn tiếng riêng cho từng game. Mỗi game một tệp audio/sfx/<game>.mp3 + <game>.json.
# Đường dẫn tương đối với thư mục chứa các bộ âm đã giải nén (xem NGUON.txt để biết nơi tải).
# Mỗi mục: 'đường/dẫn' hoặc ('đường/dẫn', {'off': giây bắt đầu, 'len': độ dài tối đa, 'db': chỉnh to nhỏ}).
UI   = 'x/kenney_interfaceSounds/Audio/'
CAS  = 'x/kenney_casino-audio/Audio/'
RPG  = 'x/RPGsounds_Kenney/OGG/'
J    = 'x/jingleSounds_Kenney/OGG/'
WM   = 'x/100-CC0-wood-metal-SFX/'
S1   = 'x/100-CC0-SFX_0/'
S2   = 'x2/sfx_100_v2/sfx100v2_'
R80  = 'x2/80-CC0-RPG-SFX_0/'
BFH  = 'x/sfx_breaking_and_falling/bfh1_'
WAT  = 'x/water-splash-slime-sfx/'
SCI  = 'x/sci-fi_sounds/Audio/'
DIG  = 'x/Digital_SFX_Set/'
RS   = 'x/50-CC0-retro-synth-SFX/'
BANG = 'x/25-CC0-bang-sfx/'
SW   = 'x/swishes/swishes/swish-'
MS   = 'x/MoreSounds/'
AV   = 'x2/25_sounds_from_avalanche_minigame/'
WOB  = 'x2/boardgame_piece_wobbles/boardgame piece wobbles/wobble0'
BR   = 'x2/bricks_3/bricks/Brick '
CARD = 'x2/Cardsounds/cockatrice/'
PEN  = 'x/pencil/ogg/'
BOOK = 'x/book_flips_-_starninjas/book_flip.'
LOOSE= 'x2/loose/'
FSH  = 'x/fisheefects/'
R5   = 'x/512/The Essential Retro Video Game Sound Effects Collection [512 sounds] By Juhani Junkala/'
G5   = R5 + 'General Sounds/'

TDC  = 'td/cauca/'    # tiếng tải từ tiengdong.com cho Câu cá (tên tệp gốc ở NGUON.txt)
TDB  = 'td/bachdang/'   # tiếng tải từ tiengdong.com cho Trận cọc Bạch Đằng (tên tệp gốc ở NGUON.txt)

def jw(s): return J + 'jingles_' + s.rstrip('0123456789') + '/jingles_' + s + '.ogg'

BANKS = {
  # Cờ Caro: vẽ X/O bằng bút chì lên giấy
  'caro': {
    'place': [(PEN+'pencil_write.ogg', {'off': .02, 'len': .26}), (PEN+'pencil_write.ogg', {'off': .55, 'len': .24}), (PEN+'pencil_write.ogg', {'off': 1.0, 'len': .26})],
    'undo':  [(PEN+'pencil_erase.ogg', {'off': .55, 'len': .32})],
    'win':   [jw('HIT11')], 'lose': [jw('HIT09')], 'level': [jw('HIT02')],
  },
  # Cờ đam: quân gỗ trượt trên bàn, ăn quân thì gõ đôi, phong vua
  'codam': {
    'select':  [WM+'wood_hit_06.ogg', WM+'wood_hit_09.ogg'],
    'move':    [WM+'wood_hit_01.ogg', WM+'wood_hit_04.ogg', WM+'wood_hit_07.ogg'],
    'capture': [WM+'wood_slam_01.ogg', WM+'wood_slam_04.ogg', BFH+'wood_hit_02.ogg'],
    'level':   [S1+'bell_02.ogg'],
    'win':     [jw('HIT15')], 'lose': [jw('HIT05')],
  },
  # Cờ gánh: quân đá cuội trên bàn gỗ, gánh/vây lật quân, thắng có tiếng cồng
  'conganh': {
    'select': [R80+'item_stone_02.ogg', R80+'item_stone_04.ogg'],
    'move':   [R80+'stones_04.ogg', (R80+'stones_01.ogg', {'len': .35}), R80+'item_stone_03.ogg'],
    'flip':   [(R80+'stones_02.ogg', {'len': .5}), (R80+'stones_03.ogg', {'len': .55})],
    'undo':   [WM+'wood_misc_08.ogg'],
    'win':    [(S1+'gong_01.ogg', {'len': 1.4})], 'lose': [jw('PIZZA14')], 'level': [jw('PIZZA03')],
  },
  # Cờ thú: quân thú nhảy, ăn quân có tiếng con thú
  'cothu': {
    'select':  [(WOB+'4.ogg', {'off': .12, 'len': .2})],
    'move':    [WM+'wood_hit_02.ogg', WM+'wood_hit_08.ogg', WM+'wood_hit_03.ogg'],
    'capture': [R80+'creature_misc_01.ogg', R80+'creature_misc_07.ogg', R80+'creature_misc_08.ogg'],
    'whoosh':  [SW+'3.wav', SW+'7.wav'],
    'bump':    [UI+'error_006.ogg'],
    'win':     [jw('HIT04')], 'lose': [jw('PIZZA01')],
    # tiếng kêu từng con thú khi chạm vào quân, tải từ tiengdong.com vào <thư mục bộ âm>/td/<loài>.mp3 (xem NGUON.txt)
    'thu_rat': [('td/rat.mp3', {'off': 101.62, 'len': 1.0})],
    'thu_cat': [('td/cat.mp3', {'off': 174.17, 'len': 1.1})],
    'thu_dog': [('td/dog.mp3', {'off': 0, 'len': 0.75})],
    'thu_wolf': [('td/wolf.mp3', {'off': 23.01, 'len': 1.6})],
    'thu_leopard': [('td/leopard.mp3', {'off': 101.37, 'len': 1.2})],
    'thu_tiger': [('td/tiger.mp3', {'off': 14.42, 'len': 1.2})],
    'thu_lion': [('td/lion.mp3', {'off': 22.87, 'len': 1.5})],
    'thu_elephant': [('td/elephant.mp3', {'off': 5.16, 'len': 1.5})],
    'thu_bear': [('td/bear.mp3', {'off': 11.79, 'len': 1.2})],
    'thu_eagle': [('td/eagle.mp3', {'off': 17.21, 'len': 1.1})],
    'thu_crocodile': [('td/crocodile.mp3', {'off': 49.92, 'len': 1.2})],
    'thu_owl': [('td/owl.mp3', {'off': 46.2, 'len': 1.2})],
    'thu_snake': [('td/snake.mp3', {'off': 2.76, 'len': 1.2})],
  },
  # Ngăn cản đến đích: quân gỗ đi, đặt thanh chắn gỗ
  'barricade': {
    'place': [WM+'wood_close_01.ogg', WM+'wood_close_02.ogg'],
    'move':  [WM+'wood_misc_05.ogg', WM+'wood_misc_02.ogg', WM+'wood_misc_08.ogg'],
    'bump':  [UI+'error_002.ogg'],
    'win':   [(LOOSE+'fanfare_3.ogg', {'len': 1.6})], 'lose': [LOOSE+'losetrumpet.ogg'],
  },
  # Chặn cua: thả đá xuống bãi cát, cua bò lạch cạch, nhạc trống thép bãi biển
  'chancua': {
    'place': [R80+'item_stone_02.ogg', R80+'item_stone_04.ogg', R80+'stones_04.ogg'],
    'tick':  ['x/UI_SFX_Set/click1.wav', 'x/UI_SFX_Set/click3.wav'],
    'win':   [jw('STEEL02')], 'lose': [jw('STEEL01')],
  },
  # Đua xúc xắc bãi biển: xúc xắc gỗ, quân nhảy, sóng vỗ, trống thép
  'duaxucxac': {
    'dice':   [CAS+'dice-shake-1.ogg', CAS+'dice-throw-2.ogg'],
    'place':  [LOOSE+'Holzw%C3%BCrfel_auf_Holztisch_2.flac'],
    'tap':    [(WOB+'4.ogg', {'off': .12, 'len': .2}), (WOB+'5.ogg', {'off': .0, 'len': .2})],
    'whoosh': [(WAT+'splash_02.ogg', {'len': .6})],
    'bad':    [UI+'error_004.ogg'],
    'win':    [jw('STEEL10')], 'lose': [jw('STEEL06')],
  },
  # Bida: bi va bi, băng đệm, bi rơi lỗ; nhạc sax kiểu quán bida
  'bida': {
    'clack': [S1+'hit_01.ogg', S1+'hit_02.ogg', BR+'07.wav'],
    'bump':  [BFH+'hit_02.ogg', BFH+'hit_07.ogg'],
    'place': [R80+'item_stone_04.ogg'],
    'win':   [jw('SAX02')], 'lose': [jw('SAX01')], 'level': [jw('SAX13')],
  },
  # Nhảy! Nhảy và nhảy!: tiếng nhảy 8-bit, đáp xuống, đồng xu khi nhảy chuẩn
  'blockjump': {
    'jump':  [R5+'Movement/Jumping and Landing/sfx_movement_jump13.wav', R5+'Movement/Jumping and Landing/sfx_movement_jump15.wav'],
    'place': [R5+'Movement/Jumping and Landing/sfx_movement_jump13_landing.wav', R5+'Movement/Jumping and Landing/sfx_movement_jump15_landing.wav'],
    'coin':  [G5+'Coins/sfx_coin_single1.wav'],
    'bump':  [G5+'Impacts/sfx_sounds_impact3.wav'],
    'lose':  [(R5+'Movement/Falling Sounds/sfx_sounds_falling3.wav', {'len': .9})],
  },
  # Điều khiển giao lộ: xe đâm, còi CSGT khi lên mức, phanh gấp, cảnh báo
  'dieukhiengiaolo': {
    'boom':   [(BFH+'metal_falling_02.ogg', {'len': 1.0}), (BFH+'glass_breaking_02.ogg', {'len': 1.0})],
    'level':  [G5+'Weird Sounds/sfx_sound_refereewhistle.wav'],
    'bump':   [UI+'error_007.ogg'],
    'whoosh': [(SW+'10.wav', {'db': -2}), SW+'12.wav'],
    'warn':   [R5+'Movement/Vehicles/sfx_vehicle_breaks.wav'],
    'lose':   [(G5+'Negative Sounds/sfx_sounds_negative1.wav', {'len': 1.3})],
  },
  # Bắn phá virus: virus vỡ nhầy, trúng đạn, nổ, tăng sức mạnh (8-bit)
  'dungsidietvirus': {
    'pop':   [WAT+'slime_01.ogg', WAT+'slime_02.ogg', WAT+'slime_04.ogg'],
    'pick':  [RS+'power_up_04.ogg'],
    'hit':   [G5+'Simple Damage Sounds/sfx_damage_hit2.wav'],
    'coin':  [G5+'Coins/sfx_coin_double1.wav'],
    'boom':  [(R5+'Explosions/Medium Length/sfx_exp_medium4.wav', {'len': 1.0})],
    'level': [G5+'Fanfares/sfx_sounds_fanfare1.wav'],
    'lose':  [DIG+'zapThreeToneDown.mp3'],
  },
  # Ghép tranh: mảnh tranh gỗ trượt, mảnh vào đúng chỗ kêu trong, xong tranh
  'gheptranh': {
    'move': [WM+'wood_misc_02.ogg', WM+'wood_misc_05.ogg'],
    'pick': [R80+'item_gem_01.ogg', R80+'item_gem_03.ogg'],
    'win':  [jw('PIZZA02')],
  },
  # Ghi nhớ Emoji: lật thẻ, đồng hồ, đúng/sai nhẹ
  'ghinho': {
    'whoosh': [CAS+'card-fan-1.ogg', CAS+'card-slide-5.ogg'],
    'tick':   [UI+'tick_002.ogg'],
    'ok':     [UI+'pluck_001.ogg', UI+'pluck_002.ogg'],
    'bad':    [UI+'error_005.ogg'],
    'win':    [jw('PIZZA16')],
  },
  # Hứng bi: bi thủy tinh lách cách, rơi vỡ
  'hungbi': {
    'whoosh': [(R5+'Movement/Falling Sounds/sfx_sounds_falling1.wav', {'len': .5, 'db': -4})],
    'pick':   [UI+'glass_002.ogg', UI+'glass_003.ogg', UI+'glass_006.ogg'],
    'level':  [UI+'glass_004.ogg'],
    'bad':    [(BFH+'glass_breaking_01.ogg', {'len': .6})],
    'win':    [jw('PIZZA10')], 'lose': [jw('PIZZA11')],
  },
  # Khinh khí cầu: va chạm là bóng nổ rồi rơi, cột mốc độ cao là tiếng chuông
  'khinhkhicau': {
    'hit':    ['x/misc/balloon_pop.ogg'],
    'whoosh': [(R5+'Movement/Falling Sounds/sfx_sounds_falling3.wav', {'len': .8, 'db': -3})],
    'coin':   [S1+'bell_02.ogg'],
    'lose':   [jw('NES07')],
  },
  # Neon Reflex: tiếng điện tử neon, thua là tắt nguồn
  'neon-reflex': {
    'ok':   [G5+'Simple Bleeps/sfx_sounds_Blip7.wav', G5+'Simple Bleeps/sfx_sounds_Blip9.wav'],
    'bad':  [G5+'Negative Sounds/sfx_sounds_error10.wav'],
    'lose': [(G5+'Weird Sounds/sfx_sound_shutdown1.wav', {'len': 1.4})],
  },
  # Nhớ đồ vật: kéo rèm/che, đúng/sai, qua vòng
  'nhodovat': {
    'whoosh': [(RPG+'cloth3.ogg'), (RPG+'cloth4.ogg')],
    'ok':     [UI+'confirmation_002.ogg'],
    'bad':    [UI+'error_003.ogg'],
    'level':  [jw('PIZZA04')], 'lose': [jw('PIZZA05')],
  },
  # Phá gạch: bóng chạm ván, gạch nứt, gạch vỡ, đồng xu (8-bit)
  'phagach': {
    'bump':  [G5+'Impacts/sfx_sounds_impact1.wav'],
    'tap':   [G5+'Simple Bleeps/sfx_sounds_Blip2.wav'],
    'pop':   [R5+'Explosions/Shortest/sfx_exp_shortest_soft1.wav', R5+'Explosions/Shortest/sfx_exp_shortest_soft3.wav', R5+'Explosions/Shortest/sfx_exp_shortest_soft5.wav'],
    'coin':  [G5+'Coins/sfx_coin_single3.wav'],
    'level': [G5+'Fanfares/sfx_sounds_fanfare2.wav'],
    'lose':  [jw('NES11')],
  },
  # Siêu đuổi bắt: nổ, bị bắt, thua (8-bit)
  'sieuduoibat': {
    'boom': [(R5+'Explosions/Short/sfx_exp_short_hard2.wav', {'len': .9})],
    'hit':  [G5+'Simple Damage Sounds/sfx_damage_hit5.wav'],
    'lose': [jw('NES04')],
  },
  # Sudoku: lật trang, viết số bằng bút chì, tẩy, xong bảng
  'sudoku': {
    'whoosh': [(BOOK+'4.ogg', {'off': .1, 'len': .5})],
    'place':  [(PEN+'pencil_write.ogg', {'off': .25, 'len': .16}), (PEN+'pencil_write.ogg', {'off': .75, 'len': .16})],
    'undo':   [(PEN+'pencil_erase.ogg', {'off': .55, 'len': .25})],
    'ok':     [UI+'confirmation_004.ogg'],
    'bad':    [UI+'error_001.ogg'],
    'win':    [(LOOSE+'win-176035.mp3', {'len': 1.4})],
  },
  # Tìm ô chữ: chọn ô chữ, tìm đúng từ, gợi ý
  'timochu': {
    'tap':  ['x/UI_SFX_Set/switch3.wav'],
    'ok':   [UI+'maximize_006.ogg'],
    'bad':  [UI+'error_008.ogg'],
    'pop':  [S1+'bell_02.ogg'],
    'win':  [jw('PIZZA12')], 'lose': [jw('PIZZA09')],
  },
  # Trốn khỏi thiên thạch: không gian, thiên thạch va, nổ lớn, phụt động cơ
  'tronkhoithienthach': {
    'boom': [(SCI+'explosionCrunch_000.ogg', {'len': 1.0}), (SCI+'explosionCrunch_002.ogg', {'len': 1.0})],
    'hit':  [SCI+'impactMetal_000.ogg', SCI+'impactMetal_002.ogg'],
    'coin': [DIG+'powerUp2.mp3', DIG+'powerUp7.mp3'],
    'jump': [(SCI+'thrusterFire_000.ogg', {'len': .4})],
    'lose': [(DIG+'lowDown.mp3')],
  },
  # Trượt băng: trượt trên băng, va tảng băng, nhạc chuông xe tuần lộc
  'truotbang': {
    'bump':   [AV+'Character/hit0.ogg', AV+'Character/step_solid.ogg'],
    'whoosh': [AV+'Character/woosh0.ogg', AV+'Character/woosh1.ogg', AV+'Character/woosh2.ogg'],
    'undo':   [UI+'back_003.ogg'],
    'win':    [AV+'Misc/jingle.ogg'],
  },
  # Truy tìm số: chạm đúng số, sai số
  'truytimso': {
    'pop':  [UI+'drop_001.ogg', UI+'drop_004.ogg'],
    'bump': [UI+'error_006.ogg'],
    'win':  [jw('HIT10')], 'lose': [G5+'Negative Sounds/sfx_sounds_negative2.wav'],
  },
  # UNO!: bài thật - đặt bài, rút bài, xáo bài, đóng dấu UNO
  'uno': {
    'flip':   [CAS+'card-place-1.ogg', CAS+'card-place-3.ogg'],
    'deal':   [CAS+'card-slide-1.ogg', CAS+'card-slide-3.ogg', CAS+'card-slide-7.ogg'],
    'whoosh': [(CAS+'card-shuffle.ogg', {'off': .1, 'len': .9})],
    'pop':    [CAS+'chips-stack-2.ogg'],
    'level':  [S1+'slam_02.ogg'],
    'win':    [jw('HIT15')], 'lose': [jw('HIT03')],
  },
  # Võ đài thẻ: thẻ bài, binh lính, gươm, tên bay, đại bác, cổng sắt, trống kèn
  'vodaithe': {
    'select': [CAS+'card-slide-2.ogg'],
    'place':  [RPG+'dropLeather.ogg', R80+'item_wood_02.ogg'],
    'deal':   [CAS+'card-place-2.ogg', CAS+'card-place-4.ogg'],
    'bump':   [UI+'error_002.ogg'],
    'level':  [(S1+'gong_02.ogg', {'len': 1.0})],
    'hit':    [R80+'blade_01.ogg', R80+'blade_02.ogg', G5+'../Weapons/Melee/sfx_wpn_punch2.wav'],
    'splash': [WAT+'splash_03.ogg'],
    'whoosh': [SW+'1.wav'],
    'flip':   [CAS+'card-fan-2.ogg'],
    'shoot':  [SW+'5.wav', SW+'8.wav'],
    'boom':   [(BANG+'cannon_01.ogg', {'len': 1.0})],
    'gate':   [(WM+'metal_close_01.ogg', {'len': .7})],
    'pop':    [RPG+'metalClick.ogg'],
    'win':    [(LOOSE+'fanfare_4.ogg', {'len': 1.6})], 'lose': [LOOSE+'losetrumpet.ogg'],
  },
  # Ghép từ: chữ cái gỗ kiểu Scrabble
  'wordgame': {
    'place': [R80+'item_wood_02.ogg', R80+'item_wood_03.ogg', WM+'wood_hit_05.ogg'],
    'pop':   [UI+'maximize_003.ogg'],
    'undo':  [WM+'wood_misc_08.ogg'],
    'ok':    [UI+'confirmation_001.ogg'],
    'bad':   [UI+'error_005.ogg'],
  },
  # Câu cá: vung cần, mồi rơi tõm xuống nước, phao bị kéo, cá quẫy lên khỏi mặt nước, nhạc steel drum
  'cauca': {
    # Câu cá (02/12): tiếng thật từ tiengdong.com (td/cauca/, link ở NGUON.txt); select/tick/bad/pick giữ từ bản cũ (old/cauca.mp3)
    'cast':    [(TDC+'vut.mp3', {'off': .26, 'len': .4, 'db': -3, 'mix': [(TDC+'cuon_day.mp3', {'at': .05, 'off': 1.2, 'len': .35, 'db': -10})]})],
    'plop':    [(TDC+'roi_nuoc.mp3', {'len': .3}), (TDC+'giot.mp3', {'len': .14, 'af': 'asetrate=13000,aresample=16000'})],
    'reel':    [(TDC+'cuon_day.mp3', {'off': 1.2, 'len': .45, 'db': -4}), (TDC+'cuon_day.mp3', {'off': 9.54, 'len': .45, 'db': -4})],
    'struggle':[(TDC+'ca_vung_vay.mp3', {'off': .42, 'len': .5})],
    'escape':  [(TDC+'ca_boi.mp3', {'off': .06, 'len': .65, 'db': -2})],
    'land':    [(TDC+'cuon_day.mp3', {'off': 11.72, 'pre': .55, 'len': 1.05, 'db': -4, 'mix': [(TDC+'ca_vung_vay.mp3', {'at': .35, 'off': .5, 'len': .7})]})],
    'newfish': [(TDC+'tang_diem.mp3', {'off': .26, 'len': .5})],
    'record':  [(TDC+'nang_cap.mp3', {'len': 1.2})],
    'rare':    [(TDC+'kim_cuong.mp3', {'off': .22, 'len': 1.4, 'db': -2})],
    'win':     [(TDC+'chuc_mung.mp3', {'len': 2.2})],
    'sell':    [(TDC+'xu_bat_su.mp3', {'off': .5, 'len': .75, 'db': -3})],
    'buy':     [(TDC+'thu_ngan.mp3', {'len': .6})],
    'gift':    [(TDC+'an_xu.mp3', {'off': .1, 'len': .9, 'db': -3})],
    'drink':   [(TDC+'nap_lon.mp3', {'pre': .14, 'len': .5, 'mix': [(TDC+'uong_nuoc.mp3', {'at': .2, 'off': .5, 'len': .3})]})],
    'release': [(TDC+'nhay_nuoc.mp3', {'off': 5.2, 'len': .45, 'db': -3})],
    'bubble':  [(TDC+'bong_bong.mp3', {'off': .3, 'len': .7, 'db': -2})],
    'creak':   [(TDC+'ngan_keo.mp3', {'off': .14, 'len': .55, 'db': -3})],
    'chest':   [(TDC+'hop_than_ki.mp3', {'off': .14, 'len': 1.0})],
    'flip':    [(TDC+'chuyen_trang.mp3', {'off': .46, 'len': .45}), (TDC+'lat_sach.mp3', {'off': 8.76, 'len': .55, 'db': -2})],
    'move':    [(TDC+'cheo_thuyen.mp3', {'off': .98, 'len': .7, 'db': -4})],
    'select':  [('old/cauca.mp3', {'off': 6.64, 'len': .06})],
    'tick':    [('old/cauca.mp3', {'off': 2.33, 'len': .45})],
    'bad':     [('old/cauca.mp3', {'off': 3.87, 'len': 1.0})],
    'pick':    [('old/cauca.mp3', {'off': 4.99, 'len': .19}), ('old/cauca.mp3', {'off': 5.29, 'len': .3})],
  },
  # Bowling: bóng lăn ù trên ván gỗ, ki gỗ va lách cách, đổ ầm khi Strike, nhạc dàn nhạc HIT
  'bowling': {
    'roll':   [('gen/bowling_roll.wav', {'len': 2.6, 'db': -2})],
    'shoot':  [(SW+'3.wav', {'db': -5}), (SW+'7.wav', {'db': -5})],
    'hit':    [WM+'wood_slam_01.ogg', WM+'wood_slam_04.ogg', BFH+'wood_hit_03.ogg'],
    'clack':  [WM+'wood_hit_01.ogg', WM+'wood_hit_04.ogg', WM+'wood_hit_06.ogg', WM+'wood_hit_09.ogg', BFH+'wood_hit_01.ogg'],
    'boom':   [(BFH+'falling_04.ogg', {'len': 1.1}), (BFH+'falling_07.ogg', {'len': 1.1})],
    'bump':   [WM+'wood_misc_05.ogg', WM+'wood_close_02.ogg'],
    'bad':    [(WM+'wood_falling_04.ogg', {'db': -4})],
    'move':   [(WM+'wood_squeak_01.ogg', {'len': .45, 'db': -6})],
    'select': [(WM+'wood_hit_07.ogg', {'db': -6})],
    'ok':     [jw('HIT02')], 'level': [jw('HIT07')], 'win': [jw('HIT11')], 'lose': [jw('HIT09')],
  },
  # Hộ tống bóng bay: khiên đẩy đồ vật kêu "bộp" mềm, đồ bay vút qua, bóng vỡ, nhạc pizzicato nhẹ
  'hotongbong': {
    'bump':   [(S1+'plop_01.ogg', {'db': -4}), (S1+'plop_02.ogg', {'db': -4})],
    'hit':    [(S1+'hit_01.ogg', {'db': -6}), (S1+'hit_03.ogg', {'db': -6}), (S1+'wooden_02.ogg', {'db': -6})],
    'whoosh': [(SW+'2.wav', {'db': -6}), (SW+'5.wav', {'db': -6})],
    'pop':    ['x/misc/balloon_pop.ogg'],
    'jump':   [('x/misc/balloon_inflate.ogg', {'len': .5, 'db': -6})],
    'tap':    [(UI+'click_002.ogg', {'db': -4})],
    'level':  [jw('PIZZA03')], 'lose': [jw('PIZZA05')],
  },
  # Trận cọc Bạch Đằng: thuyền nan chèo trên sông, đóng cọc gỗ, trống trận, cồng chiêng, nước triều
  'cocbachdang': {
    'move':   [(TDB+'cheo_thuyen.mp3', {'off': 2.36, 'len': .35, 'af': 'highpass=f=150,lowpass=f=4000', 'db': -4}),
               (TDB+'cheo_thuyen.mp3', {'off': 7.96, 'len': .35, 'af': 'highpass=f=150,lowpass=f=4000', 'db': -4}),
               (TDB+'cheo_thuyen.mp3', {'off': 12.40, 'len': .35, 'af': 'highpass=f=150,lowpass=f=4000', 'db': -4})],
    'select': [(TDB+'go_mo.mp3', {'off': .78, 'len': .18, 'af': 'lowpass=f=3500', 'db': -8}), (WM+'wood_hit_06.ogg', {'af': 'lowpass=f=4000', 'db': -8})],
    'place':  [(WM+'wood_hammer_01.ogg', {'mix': [(TDB+'trong_xungkich.mp3', {'off': 11.05, 'len': .25, 'af': 'lowpass=f=400', 'db': -8})]}),
               (WM+'wood_hammer_02.ogg', {'mix': [(TDB+'trong_xungkich.mp3', {'off': 11.05, 'len': .25, 'af': 'lowpass=f=400', 'db': -8})]}),
               (TDB+'chat_cay.mp3', {'off': .55, 'len': .4, 'af': 'lowpass=f=4000'})],
    'tap':    [(WM+'wood_hit_09.ogg', {'af': 'lowpass=f=5000', 'db': -8})],
    'undo':   [(WAT+'splash_10.ogg', {'af': 'areverse,lowpass=f=3500', 'db': -6})],
    'warn':   [(TDB+'trong_xungkich.mp3', {'off': 11.05, 'len': .6, 'af': 'lowpass=f=1200'}),
               (TDB+'trong_xungkich.mp3', {'off': 6.33, 'len': .45, 'af': 'lowpass=f=1200'})],
    'level':  [(TDB+'chieng.mp3', {'off': 1.29, 'pre': 1.1, 'af': 'lowpass=f=3000,afade=t=out:st=2.15:d=0.2', 'db': -2,
                'mix': [(TDB+'trong.mp3', {'off': 1.0, 'len': 1.1, 'at': .05, 'af': 'lowpass=f=1500', 'db': -6})]})],
    'boom':   [(TDB+'chat_cay.mp3', {'off': 9.75, 'af': 'lowpass=f=4500', 'mix': [(TDB+'trong_xungkich.mp3', {'off': 21.15, 'len': .4, 'at': .04, 'af': 'lowpass=f=300', 'db': -10})]}),
               (WM+'wood_breaking_01.ogg', {'af': 'lowpass=f=5000', 'mix': [(TDB+'trong_xungkich.mp3', {'off': 21.15, 'len': .4, 'af': 'lowpass=f=300', 'db': -6})]})],
    'splash': [(WAT+'splash_04.ogg', {'af': 'lowpass=f=5000'}), (WAT+'splash_09.ogg', {'af': 'lowpass=f=5000'})],
    'win':    [(TDB+'trong_xungkich.mp3', {'off': 20.98, 'af': 'lowpass=f=5000'})],
    'lose':   [(TDB+'chieng.mp3', {'off': 1.29, 'pre': 1.7, 'af': 'asetrate=44100*0.7,aresample=44100,lowpass=f=1800',
                'mix': [(TDB+'trong_xungkich.mp3', {'off': 23.3, 'len': 1.6, 'at': .1, 'af': 'lowpass=f=900', 'db': -3})]})],
    'whoosh': [(WAT+'loop_water_01.ogg', {'len': .7, 'af': 'lowpass=f=4000', 'mix': [(SW+'7.wav', {'af': 'lowpass=f=3000', 'db': -4})]})],
  },
  # Câu chuyện kỉ niệm: lật trang khi chọn, steel drum nhẹ khi nhận đồ và khi mở kết thúc (tiếng lấy lại từ bộ Câu cá, Sudoku)
  'ngare': {
    'flip':  [RPG+'bookFlip1.ogg', RPG+'bookFlip2.ogg'],
    'tap':   [(UI+'click_002.ogg', {'db': -4})],
    'ok':    [UI+'confirmation_004.ogg'],
    'bad':   [UI+'error_001.ogg'],
    'coin':  [jw('STEEL09')], 'level': [jw('STEEL07')], 'win': [jw('STEEL01')],
  },
}

# Rời bãi đỗ xe (13/12): tiếng xe thật từ tiengdong.com (td/loira/, link ở NGUON.txt); tên âm không có ở đây dùng bộ chung
TDL = 'td/loira/'
BANKS['loira'] = {
    'crash': [(TDL+'tai_nan.mp3', {'off': 5.66, 'len': 1.1, 'mix': [(TDL+'va_cham.mp3', {'off': .34, 'len': .6, 'db': -4})]}),
              (TDL+'tai_nan.mp3', {'off': 8.6, 'len': 1.1, 'mix': [(TDL+'va_cham.mp3', {'off': 4.3, 'len': .6, 'db': -4})]})],
    'bump':  [(TDL+'va_cham.mp3', {'off': .34, 'len': .3, 'db': -9, 'af': 'lowpass=f=2500'})],
    'clack': [(TDL+'dong_cua.mp3', {'len': .3, 'db': -8, 'af': 'lowpass=f=3500'})],
    'rev':   [(TDL+'tang_toc.mp3', {'off': 1.5, 'len': 1.7})],
    'gate':  [(TDL+'khoa_xe.mp3', {'off': .12, 'len': .55, 'db': -6})],
    'horn':  [(TDL+'coi.mp3', {'off': .05, 'len': .32, 'db': -6})],
    'blink': [(TDL+'xi_nhan.mp3', {'off': 2.85, 'len': 1.0, 'db': -4})],
    'brake': [(TDL+'phanh.mp3', {'off': .35, 'len': .45, 'db': -8})],
}
