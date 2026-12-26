/* Gà năng động - bảng màu in và môi trường (nắng, máy quay).
 * Mỗi bức tranh là một hàng trong tấm bảng màu; vật chỉ giữ SỐ màu nên đổi tranh là đổi cả thế giới.
 * Hàng 0-14: 5 tranh đầu x 3 lần in; hàng 15: mạ vàng (Đại cát); hàng 16-23: bộ lông của từng giống gà (cột 64+); hàng 24 trở đi: tranh thứ sáu tới thứ mười x 3 lần in.
 */
(function () {
  'use strict';
  const G = window.GND;
  const TEN = 'giay troi nhat quang dat dat2 co co2 nuoc nuoc2 go go2 rom rom2 ngoi ngoi2 tuong tuong2 la la2 son son2 vang vang2 cham cham2 den lua diep diep2 muc muc2 hong hong2 tim tim2 luc luc2 da da2 chuot chuot2 cam cam2 may may2 nuiA nuiA2 nuiB nuiB2 tre tre2 thit thit2 cao cao2 dodo dodo2 dao dao2 ac ac2'.split(' ');
  const LONG = 'than than2 co co2 canh canh2 lcA lcA2 lcB lcB2 mao mao2 mo mo2 chan chan2 duoiA duoiA2 duoiB duoiB2 duoiC duoiC2 duoiD duoiD2 da da2 quan quan2 mat mat2 ngươi ngươi2 mieng mieng2 khan khan2'.split(' ');
  const C = G.C = {}, L = G.L = {};
  TEN.forEach((t, i) => { C[t] = i; }); C.bong = 63;
  LONG.forEach((t, i) => { L[t] = 64 + i; }); L.nguoi = L['ngươi'];

  // nhóm bản in (dùng khi mở màn "in tranh"): 1 vàng, 2 đỏ, 3 xanh, 4 nâu xám
  const NHOM = { nhat: 1, quang: 1, dat: 1, dat2: 1, co: 3, co2: 3, nuoc: 3, nuoc2: 3, go: 4, go2: 4, rom: 1, rom2: 1, ngoi: 2, ngoi2: 2, tuong: 1, tuong2: 1, la: 3, la2: 3, son: 2, son2: 2, vang: 1, vang2: 1, cham: 3, cham2: 3, den: 1, lua: 2, muc: 4, muc2: 4, hong: 2, hong2: 2, tim: 3, tim2: 3, luc: 3, luc2: 3, da: 4, da2: 4, chuot: 4, chuot2: 4, cam: 2, cam2: 2, nuiA: 3, nuiA2: 3, nuiB: 3, nuiB2: 3, tre: 3, tre2: 3, thit: 2, thit2: 2, cao: 2, cao2: 2, dodo: 2, dodo2: 2, dao: 2, dao2: 2, ac: 4, ac2: 4 };
  const NHOM_L = { than: 2, co: 1, canh: 3, lcA: 1, lcB: 3, mao: 2, mo: 1, chan: 1, duoiA: 3, duoiB: 3, duoiC: 2, duoiD: 1, da: 2, quan: 3, 'ngươi': 4, mieng: 2, khan: 2 };

  const GOC = {
    giay: 'F3E6C6', troi: 'EBCB8B', nhat: 'D8452A', quang: 'E9A23B', dat: 'DDB47C', dat2: 'C99A5E', co: '8FA85A', co2: '6F8F4B', nuoc: '7FB3AE', nuoc2: 'A9CFC4',
    go: 'A9733F', go2: '8A5A34', rom: 'E6B84C', rom2: 'C9922F', ngoi: 'B9482C', ngoi2: '97351F', tuong: 'F0DDB0', tuong2: 'DDBF86', la: '4F8A5B', la2: '37694A',
    son: 'C93A20', son2: '9F2A1B', vang: 'EDB23A', vang2: 'D28E1E', cham: '2F5F78', cham2: '224659', den: 'FFD774', lua: 'F0702A', diep: 'FBF5E6', diep2: 'E6D9BC',
    muc: '3A2C28', muc2: '241A17', hong: 'E58E86', hong2: 'CC5F63', tim: '7B4A6B', tim2: '5B3350', luc: '3F8A63', luc2: '2B6A4B', da: 'A99C8B', da2: '857867',
    chuot: '9C8D86', chuot2: '7A6C67', cam: 'E07B2E', cam2: 'BE5B1B', may: 'FBF3DF', may2: 'E9CFA0', nuiA: 'A9BE96', nuiA2: '8FA982', nuiB: 'C9CFA8', nuiB2: 'B5BF95',
    tre: '86A04A', tre2: '667F35', thit: 'EFB9A0', thit2: 'D98F7A', cao: 'D9692B', cao2: 'B34C1C', dodo: 'B5301F', dodo2: 'E9A23B', dao: 'F2A5A0', dao2: 'DB6B74', ac: '3A2C28', ac2: '8A5A34', bong: 'CFA79C',
  };
  // khác biệt của từng bức tranh so với bảng gốc
  const TRANH = [
    {},
    { giay: 'F6C9AE', troi: 'E98C6E', nhat: 'F7E3AE', quang: 'F3B277', dat: 'D98C62', dat2: 'BE6C49', co: 'A3A05A', co2: '7F8447', tuong: 'F7E3BE', tuong2: 'E7BE92', nuiA: 'D98F78', nuiA2: 'C67862', nuiB: 'EDAA8F', nuiB2: 'E0957C', may: 'FBE7CF', may2: 'F0B793', bong: 'C28C86', nuoc: '8FB0A4', nuoc2: 'B9CDB9' },
    { giay: '31506E', troi: '1C2F4D', nhat: 'FBF0C9', quang: '9FC0C9', dat: '5E6F7C', dat2: '4B5B69', co: '3F7269', co2: '2F5A56', nuoc: '24425F', nuoc2: '5F90A6', go: '7A5648', go2: '5C3F39', rom: 'B99A5C', rom2: '937545', ngoi: '7C3A3A', ngoi2: '5E2B30', tuong: 'B9B59E', tuong2: '92907F', la: '34705F', la2: '24554B', diep: 'EDEBDD', diep2: 'B9C2C4', da: '76808A', da2: '59636E', chuot: '8C8C98', chuot2: '686878', may: '53759A', may2: '6F92AE', nuiA: '2A4663', nuiA2: '213A55', nuiB: '2C4A68', nuiB2: '27425F', tre: '4C7F62', tre2: '386450', hong: 'EC9AA0', hong2: 'CB5F78', bong: '7F86B0', muc: '1E2230', muc2: '12141F', ac: 'D3DBE4', ac2: '8D9FB4' },
    { giay: 'F7D27A', troi: 'E48A35', nhat: 'C93A20', quang: 'F9E7B4', dat: '4C8F72', dat2: '35705A', co: '3F8A6D', co2: '2C6A55', may: 'FCF0CC', may2: 'F2BE62', nuiA: 'EBA64C', nuiA2: 'DB8E38', nuiB: 'F2BC60', nuiB2: 'E8A94E', bong: 'C48F72', tre: 'F0C04E', tre2: 'CE8C26', nuoc: 'F0B050', nuoc2: 'F9D58A', cham: '2C6377', cham2: '1F4858' },
    { giay: 'C2402B', troi: '6E1A24', nhat: 'F6C95A', quang: 'F0A03C', dat: '7E3B3A', dat2: '64292D', co: '5F7F4E', co2: '46643D', ngoi: '3E6B5C', ngoi2: '2C5046', tuong: 'F3D79C', tuong2: 'DDB06A', may: 'D9593B', may2: 'E98650', nuiA: '9A2A26', nuiA2: '842022', nuiB: 'AE3527', nuiB2: '9C2C24', bong: 'A9707A', diep: 'FFF3D9', diep2: 'F0CF97', go: '9A5A34', go2: '7A4228', dodo: 'D23A20', nuoc: '5C3040', nuoc2: '8A4A4C', la: '4C8A58', la2: '356A45' },
    // Hứng dừa: bến sông xanh ngọc, buồm nâu, nắng sớm
    { giay: 'DCEBD0', troi: '79BDB4', nhat: 'EE6A38', quang: 'F8DE96', dat: 'E3B071', dat2: 'C78D50', co: '86B05A', co2: '5F9149', nuoc: '3F9C99', nuoc2: '9ED8C9', go: 'A5713F', go2: '7E4F2E', la: '3F9160', la2: '2A7049', may: 'FCFAEC', may2: 'C6E3D3', nuiA: '7DB49C', nuiA2: '639E88', nuiB: 'A9CFB6', nuiB2: '92BFA6', ngoi: 'B4552F', ngoi2: '8E3D24', bong: 'A9A48C', tuong: 'F6E6BC', tuong2: 'E0C48C', tre: '9BB552', tre2: '738F3B' },
    // Thầy đồ Cóc: rừng trúc trong sương tím, đá ong ướt mưa
    { giay: 'E6DAE4', troi: '9C86B4', nhat: 'F8E9BE', quang: 'E8B9B4', dat: 'B9AFC4', dat2: '978BA6', co: '6FA07C', co2: '4F8265', nuoc: '6C8BA6', nuoc2: 'B3C8D4', go: '8E5F45', go2: '6A4335', la: '3E8A67', la2: '296B50', may: 'F5EDF1', may2: 'CDBBD6', nuiA: '9C90B8', nuiA2: '8579A4', nuiB: 'C0B2CF', nuiB2: 'AEA0C2', tre: '5C9A6B', tre2: '3F7A55', da: 'A59CB4', da2: '7D738F', tuong: 'EFE4DC', tuong2: 'CDBCC4', bong: '9C8AA8', rom: 'DDB95F', rom2: 'B98F3E', cham: '34507F', cham2: '263C62' },
    // Đèo tuyết: trời lam lạnh, tuyết trắng xanh, băng trong
    { giay: 'D3E5EC', troi: '6F9DC2', nhat: 'EF7B4A', quang: 'F7D3A2', dat: 'F3F6F4', dat2: 'BCD2DF', co: 'CFE1EC', co2: 'A5C1D4', nuoc: '4F90B5', nuoc2: 'BEE1EA', go: '94603F', go2: '6B422F', la: '3C7A70', la2: '28595A', may: 'FBFDFB', may2: 'BFD5E2', nuiA: 'A6C3D7', nuiA2: '86A9C4', nuiB: 'BFD5E2', nuiB2: 'A9C4D6', da: 'A5CADC', da2: '6E9DBC', tre: '9C6B45', tre2: '744B33', tuong: 'F3E4C8', tuong2: 'D8BC94', bong: '93A6C6', rom: 'DDB465', rom2: 'B48A42', ac: '33384A', ac2: '5A6280', cham: '2E5B8A', cham2: '20426A' },
    // Núi lửa: trời tro tím, đá bazan, dung nham cam rực
    { giay: '9A4A3C', troi: '35202F', nhat: 'FFB24A', quang: 'E2602C', dat: '77616C', dat2: '574450', co: '624E5A', co2: '46363F', nuoc: 'F2701F', nuoc2: 'FFD05A', go: '6E4A44', go2: '4C3130', la: '7A5B4A', la2: '5A4038', may: '6B4650', may2: '8F5650', nuiA: '6C3538', nuiA2: '55282F', nuiB: '853F39', nuiB2: '6F3433', da: '85707C', da2: '5C4A56', tre: '7E5A4C', tre2: '5B3E38', tuong: 'C9A892', tuong2: '9C7A6A', bong: '8E6C8C', diep: 'F6E6CC', diep2: 'CDAA8C', ngoi: '6A3A3C', ngoi2: '4C282D', chuot: '8C7884', chuot2: '64525E', ac: '4B3350', ac2: '7A4A5C', luc: '5E8A5A', luc2: '436844', rom: 'D59A4C', rom2: 'A8702E', muc: '2A1B22', muc2: '1A1015' },
    // Rừng đêm: xanh ngọc thẫm, trăng vàng nhạt, nấm phát sáng
    { giay: '3D756A', troi: '143A3E', nhat: 'F6F0C0', quang: '93D2AC', dat: '8A7656', dat2: '67563F', co: '4B8A58', co2: '316444', nuoc: '1F565F', nuoc2: '66B8A6', go: '7E5642', go2: '583B31', la: '35784F', la2: '225940', may: '5B9486', may2: '7FB3A0', nuiA: '2F645C', nuiA2: '27564F', nuiB: '357068', nuiB2: '2D635B', da: '75877F', da2: '566962', tre: '7E6247', tre2: '5C4734', tuong: 'E2DBBC', tuong2: 'B3AC8C', hong: 'EF85A6', hong2: 'C4517F', tim: '9566BC', tim2: '6C4594', chuot: '8E98B0', chuot2: '67718C', bong: '7F9CA8', ac: '5A4A7A', ac2: '8A6FA8', ngoi: '7A4038', ngoi2: '592C2A', diep: 'F2EFDC', diep2: 'BFC9B4', cam: 'E5842F', cam2: 'B95F1C' },
  ];
  // hai lần in sau: đổi sắc nhẹ cho cả bức, cùng bản gỗ mà khác mực
  const IN_LAI = [null, { t: '3E7F86', k: .20 }, { t: '7A2E6B', k: .20 }];
  // Đại cát: cả bức tranh hoá đồ sơn son thếp vàng (nền son then, nét vẽ và mọi vật chạm được dát vàng)
  const MA_VANG = { ac: 'F2C04C', ac2: 'C08A2C', giay: 'A5261A', troi: '3E0B10', nhat: 'FFD45C', quang: 'F0AE32', dat: '8C2417', dat2: '5E130F', co: '5A1412', co2: '3F0D0D', nuoc: '2A0A12', nuoc2: 'E0A233', go: 'A05A1C', go2: '713A12', rom: 'D99A2B', rom2: 'A56A18', ngoi: 'A12A1A', ngoi2: '741710', tuong: '6A1712', tuong2: '4B0F0E', la: '7C5A1C', la2: '573A10', son: 'FFC63A', son2: 'D98F1C', vang: 'FFE27E', vang2: 'EDB33B', cham: '5A1A1C', cham2: '3A0F14', den: 'FFF2B8', lua: 'FFA63C', diep: 'FFF1C4', diep2: 'EFCF7E', hong: 'F2A948', hong2: 'C97E26', tim: '6E2420', tim2: '4A1515', luc: 'DDA431', luc2: 'A8701C', da: 'B7883A', da2: '875F22', chuot: 'F0BE55', chuot2: 'C08A2C', cam: 'F5A63A', cam2: 'C87A1E', may: 'B8321F', may2: 'E0A033', nuiA: '6C1712', nuiA2: '511010', nuiB: '861D14', nuiB2: '6C1511', tre: 'C48B2C', tre2: '93621A', thit: 'F7C978', thit2: 'D9A04A', cao: 'FFB93A', cao2: 'D4861E', dodo: 'FFC63A', dodo2: 'C93A20', dao: 'F7CB66', dao2: 'D99A34', bong: 'A3645A' };

  const GA = G.GA_MAU = [
    // 0 Gà Đông Hồ
    { than: 'CF3F22', than2: 'A92E1A', co: 'F0B93F', co2: 'D98E1F', canh: 'FBF1D6', canh2: 'EFC765', lcA: '2F6B72', lcA2: '1F4C55', lcB: '3F8A63', lcB2: '2B6A4B', mao: 'D8301F', mao2: 'A82018', mo: 'EFAE35', mo2: 'CC8420', chan: 'EDB23A', chan2: 'C98720', duoiA: '29475A', duoiA2: '1B3040', duoiB: '3C8562', duoiB2: '286349', duoiC: 'CF3F22', duoiC2: '9F2A1B', duoiD: 'EDB23A', duoiD2: 'CC8420', da: 'F3BDA2', da2: 'E09A82', quan: '2F6B8A', quan2: 'FBF1D6' },
    // 1 Gà Tre: trắng ngà, đuôi đen dài
    { than: 'FBF3DE', than2: 'E3D2AC', co: 'F2D98E', co2: 'D9B250', canh: 'F6E3B2', canh2: 'E0B552', lcA: 'FBF3DE', lcA2: 'DCC9A0', lcB: 'E6C56C', lcB2: 'C49B3C', mao: 'E0513A', mao2: 'B5331F', mo: 'E8A83A', mo2: 'C27F1E', chan: 'E9A23B', chan2: 'BE781E', duoiA: '2A2A33', duoiA2: '17171D', duoiB: '3A4650', duoiB2: '242E36', duoiC: 'FBF3DE', duoiC2: 'D9C79C', duoiD: '2A2A33', duoiD2: '17171D', da: 'F7CDB4', da2: 'E5A98F', quan: 'C93A20', quan2: 'F6D880' },
    // 2 Gà Đông Tảo: nâu mận, chân đỏ khổng lồ
    { than: '7A2F2A', than2: '5B1F1E', co: 'C4622B', co2: '963F19', canh: 'B8472B', canh2: 'E09A45', lcA: '3A2A2E', lcA2: '241A1E', lcB: '6B2A2A', lcB2: '491B1C', mao: 'DB3A28', mao2: 'A9261A', mo: 'EBC06A', mo2: 'C4933C', chan: 'D9543E', chan2: 'AE3726', duoiA: '2B2A33', duoiA2: '1A1920', duoiB: '3E3A46', duoiB2: '29262F', duoiC: '7A2F2A', duoiC2: '531D1C', duoiD: '2B2A33', duoiD2: '1A1920', da: 'E88F78', da2: 'CC6B56', quan: 'E3A82B', quan2: 'B5301F' },
    // 3 Gà Ác: lông trắng tuyết, da đen
    { than: 'FDFAF0', than2: 'DDE3E6', co: 'FDFAF0', co2: 'D5DDE2', canh: 'FFFFFF', canh2: 'C9D5DC', lcA: 'FDFAF0', lcA2: 'CBD5DB', lcB: 'EEF1F0', lcB2: 'BFCBD2', mao: '5B3350', mao2: '40233A', mo: '4A4656', mo2: '2F2C38', chan: '4A4656', chan2: '2F2C38', duoiA: 'FDFAF0', duoiA2: 'D0DAE0', duoiB: 'EDF0F0', duoiB2: 'BFCBD2', duoiC: 'FDFAF0', duoiC2: 'D0DAE0', duoiD: 'E3E9EB', duoiD2: 'B4C2CA', da: '6A6478', da2: '4F4A5C', quan: 'E58E86', quan2: 'FDFAF0' },
    // 4 Gà mái mơ: vàng mơ đốm nâu
    { than: 'E9B866', than2: 'A96B2C', co: 'DDA04A', co2: 'A8702A', canh: 'F0CB86', canh2: 'B97C38', lcA: 'C98A3E', lcA2: '8F5A22', lcB: 'B0702E', lcB2: '7A4A1C', mao: 'DB5A44', mao2: 'B03A2A', mo: 'EDC06A', mo2: 'C8913A', chan: 'E8B04A', chan2: 'BE8428', duoiA: 'A9682C', duoiA2: '764518', duoiB: 'C98A3E', duoiB2: '955E24', duoiC: 'E0A552', duoiC2: 'AE7630', duoiD: '8A5222', duoiD2: '5E3613', da: 'F3BDA2', da2: 'E09A82', quan: '7B4A6B', quan2: 'F2C6C0' },
    // 5 Gà Chọi: chàm đen, đầu cổ đỏ trần
    { than: '2F4F63', than2: '1F3646', co: 'B5301F', co2: '8E2217', canh: '4A7F86', canh2: 'E0A53A', lcA: '24323E', lcA2: '151E26', lcB: '3A6B72', lcB2: '264A50', mao: 'C93A20', mao2: '98261A', mo: 'E5C58A', mo2: 'BE965A', chan: 'E8C67A', chan2: 'BE9548', duoiA: '1E2A34', duoiA2: '10171D', duoiB: '2F5F6B', duoiB2: '1F434D', duoiC: '1E2A34', duoiC2: '10171D', duoiD: '3A6B72', duoiD2: '264A50', da: 'DB7A62', da2: 'BC5742', quan: 'C93A20', quan2: 'F0B93F' },
    // 6 Phượng hoàng: đỏ cam, đuôi ngũ sắc
    { than: 'E8552B', than2: 'C0381B', co: 'FFD257', co2: 'F0A02C', canh: 'FFE9A8', canh2: 'F5B63A', lcA: 'E0342A', lcA2: 'AE1F1E', lcB: 'F08A2E', lcB2: 'CC631A', mao: 'FFC53A', mao2: 'E8952A', mo: 'FFD98A', mo2: 'E5AE4A', chan: 'F2C04C', chan2: 'CC9228', duoiA: '2F8F9A', duoiA2: '1E6A75', duoiB: '8A3F8F', duoiB2: '64296A', duoiC: 'E0342A', duoiC2: 'AE1F1E', duoiD: 'FFC53A', duoiD2: 'E8952A', da: 'F7BE94', da2: 'E89A6E', quan: 'B5301F', quan2: 'FFD257' },
    // 7 mạ vàng khi Đại cát
    { than: 'FFCB3D', than2: 'E9A021', co: 'FFF0B0', co2: 'F7CF5A', canh: 'FFFBE8', canh2: 'FFD95E', lcA: 'F2A51F', lcA2: 'CC7F12', lcB: 'FFDC6B', lcB2: 'EDB233', mao: 'E8461F', mao2: 'B92E14', mo: 'FFE39A', mo2: 'F0B94A', chan: 'FFDE7A', chan2: 'E8B03A', duoiA: 'F5B02A', duoiA2: 'CF8714', duoiB: 'FFE48C', duoiB2: 'F0BE45', duoiC: 'E8461F', duoiC2: 'B92E14', duoiD: 'FFFBE8', duoiD2: 'F7D877', da: 'FFD98A', da2: 'F0B050', quan: 'E8461F', quan2: 'FFF0B0' },
  ];
  const CHUNG = { mat: 'FFFDF4', mat2: 'E9E0CC', 'ngươi': '1C1512', 'ngươi2': '3A2C28', mieng: 'A8281E', mieng2: '7A1A14', khan: 'C93A20', khan2: 'F0B93F' };

  const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  G.rgb = h => rgb(h).map(v => v / 255);
  G.mauTranh = (hang, ten) => { // màu CSS của một tên màu trong một tranh (dùng cho giao diện)
    const sau = hang >= 24, s = sau ? 5 + Math.floor((hang - 24) / 3) : hang % 5, l = sau ? (hang - 24) % 3 : Math.floor(hang / 5) % 3, a = rgb((hang === 15 ? MA_VANG : TRANH[s])[ten] || GOC[ten]), k = IN_LAI[hang === 15 ? 0 : l];
    if (k && ten !== 'bong') { const t = rgb(k.t); for (let i = 0; i < 3; i++) a[i] += (t[i] - a[i]) * k.k; } return a;
  };
  G.hangCua = (tranh, vong) => tranh < 5 ? tranh + 5 * (vong % 3) : 24 + (tranh - 5) * 3 + vong % 3;
  G.bangMau = function () {
    const o = new Uint8Array(128 * 64 * 4), dat = (h, c, m, g) => { const i = (h * 128 + c) * 4; o[i] = m[0]; o[i + 1] = m[1]; o[i + 2] = m[2]; o[i + 3] = g || 0; };
    for (let h = 0; h < 24 + (TRANH.length - 5) * 3; h++) { if (h > 15 && h < 24) continue; TEN.forEach((t, i) => dat(h, i, G.mauTranh(h, t), NHOM[t])); dat(h, 63, G.mauTranh(h, 'bong'), 0); }
    GA.forEach((g, k) => LONG.forEach((t, i) => dat(16 + k, 64 + i, rgb(g[t] || CHUNG[t] || 'FF00FF'), NHOM_L[t.replace(/2$/, '')] || 0)));
    return o;
  };

  // ------------------------------------------------------------------ Máy quay + nắng
  // nhin: {x,y,z điểm nhìn, yaw, pitch, d khoảng cách, fov (độ, theo chiều cao), lac:[x,y,xoay]}
  G.taoMoiTruong = function () {
    const nang = [-.42, .74, .52], l = Math.hypot(...nang); nang.forEach((v, i) => { nang[i] = v / l; });
    const ax = (() => { const d = nang[0], v = [1 - d * nang[0], -d * nang[1], -d * nang[2]], k = Math.hypot(...v); return v.map(a => a / k); })();
    const ay = [nang[1] * ax[2] - nang[2] * ax[1], nang[2] * ax[0] - nang[0] * ax[2], nang[0] * ax[1] - nang[1] * ax[0]];
    const E = {
      vp: null, cam: [0, 0, 0], fwd: [0, 0, -1], right: [1, 0, 0], up: [0, 1, 0], sun: nang, sunM: null, gate: null, hang: [0, 0], fog: [26, 78, .86, 5], bend: [0, 0, 0, 0], time: 0,
      rev: [1, 1, 1, 1], gold: [0, 0, 0, 0], bong: true, den: new Float32Array(16), troi: new Float32Array(16), ink: G.rgb('2A1C17'), nhu: G.rgb('FFC64A'), fx: [1, 0, 0, 0], fx2: [.5, .5, 0, 0], net: 1, tyBong: 22,
    };
    E.nhin = function (R, q) {
      const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw), cp = Math.cos(q.pitch), sp = Math.sin(q.pitch), lac = q.lac || [0, 0, 0];
      E.cam[0] = q.x - sy * cp * q.d; E.cam[1] = q.y + sp * q.d; E.cam[2] = q.z + cy * cp * q.d;
      const c2 = Math.cos(lac[2]), s2 = Math.sin(lac[2]), up = [s2 * cy, c2, s2 * sy], asp = R.cssW / R.cssH, tg = [q.x, q.y, q.z];
      const V = G.mat4.look(E.cam, tg, up), P = G.mat4.persp(q.fov * Math.PI / 180, asp, 1, 260);
      P[8] = lac[0] + (q.dx || 0); P[9] = lac[1] + (q.dy || 0); // xê dịch khung mà không đổi phối cảnh
      E.right = [V[0], V[4], V[8]]; E.up = [V[1], V[5], V[9]]; E.fwd = [-V[2], -V[6], -V[10]]; E.vp = G.mat4.mul(P, V); E.q = q; E.asp = asp; E.ty = Math.tan(q.fov * Math.PI / 360);
      const S = E.tyBong, tx = q.x + (q.bx === undefined ? 6 : q.bx), px = S * 2 / 2048, py = S / 1024; // bóng: bám theo từng ô để viền không rung
      let a = tx * ax[0] + 1 * ax[1], b = tx * ay[0] + 1 * ay[1]; a = Math.round(a / px) * px; b = Math.round(b / py) * py;
      const g = tx * nang[0] + nang[1], c = [a * ax[0] + b * ay[0] + g * nang[0], a * ax[1] + b * ay[1] + g * nang[1], a * ax[2] + b * ay[2] + g * nang[2]], e = [c[0] + nang[0] * 45, c[1] + nang[1] * 45, c[2] + nang[2] * 45];
      E.sunM = G.mat4.mul(G.mat4.ortho(-S, S, -S / 2, S / 2, 1, 95), G.mat4.look(e, c, ay));
    };
    // điểm thế giới -> toạ độ CSS trên màn hình
    E.chieu = function (R, x, y, z) { const m = E.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * R.cssW, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * R.cssH, w]; };
    // vẽ bầu trời: tấm phẳng xa, uv = góc nhìn tính từ đường chân trời
    E.veTroi = function (R) {
      const D = 230, q = E.q, T = G.T, h = E.ty * D * 1.25, w = h * Math.max(1, E.asp) * 1.1 + 20, m = T.reset().m, r = E.right, u = E.up, f = E.fwd;
      const lx = (q.dx || 0) * E.ty * E.asp * D, ly = (q.dy || 0) * E.ty * D, cx = E.cam[0] + f[0] * D + r[0] * lx + u[0] * ly, cy = E.cam[1] + f[1] * D + r[1] * lx + u[1] * ly, cz = E.cam[2] + f[2] * D + r[2] * lx + u[2] * ly;
      m[0] = r[0] * w; m[1] = u[0] * h; m[2] = -f[0]; m[3] = cx; m[4] = r[1] * w; m[5] = u[1] * h; m[6] = -f[1]; m[7] = cy; m[8] = r[2] * w; m[9] = u[2] * h; m[10] = -f[2]; m[11] = cz;
      const v0 = -Math.tan(q.pitch) + (q.dy || 0) * E.ty, u0 = (q.dx || 0) * E.ty * E.asp; R.bong = false; R.nhan = 0; R.thay = -1; R.ma = 2; R.tem(R.ten.troi, m, u0, v0, w / D, h / D); R.bong = true;
    };
    return E;
  };
})();
