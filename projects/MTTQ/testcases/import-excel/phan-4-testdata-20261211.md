# PHẦN 4 – Bộ dữ liệu test import Excel

File nằm trong `projects/MTTQ/testcases/import-excel/testdata-20261211/`.

Dòng nền, dùng khi mô tả ghi «theo dòng nền»:

| Cột | Giá trị |
|---|---|
| A | 1 |
| B | QA-AUTOTEST Nguyễn Văn A |
| C | 0912345678 |
| D | vana@email.com |
| E | Xóm 3, Phường Thục Phán |
| F | Công nhân |
| G | Tiếp xúc cử tri (TXCT) |
| H | (trống) |
| I | 2026-04-10 |
| J | Ủy ban MTTQ Việt Nam Phường Thục Phán |
| K | LV00 - Chưa phân loại |
| L | QA-AUTOTEST Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123. |
| M | Cấp sổ đỏ trong 30 ngày |
| N | (trống) |
| O | (trống) |
| P | (trống) |
| Q | Không |
| R | (trống) |
| S | Mới tiếp nhận |
| T | (trống) |
| U | (trống) |

Case chỉ đổi một vài cột thì lấy dòng nền rồi sửa đúng các cột ghi trong testcase. Khi một case cần file riêng mà danh sách dưới đây chưa tách, tạo file từ dòng nền theo đúng dữ liệu của case đó trước khi chạy.

## HoSo_Import_Valid_1row.xlsx

Mục đích: Dòng hợp lệ nền.

Dòng 2 là dòng nền. Các cột theo BASE, L bắt đầu bằng QA-AUTOTEST.

Testcase dùng file này: TC_IMP_008, TC_IMP_011, TC_IMP_012, TC_IMP_013, TC_IMP_014, TC_IMP_015, TC_IMP_016, TC_IMP_017, TC_IMP_018, TC_IMP_021, TC_IMP_022, TC_IMP_025, TC_IMP_026, TC_IMP_027, TC_IMP_028, TC_IMP_029, TC_IMP_030, TC_IMP_031, TC_IMP_032, TC_IMP_033, TC_IMP_034, TC_IMP_035, TC_IMP_036, TC_IMP_037, TC_IMP_038, TC_IMP_039, TC_IMP_040, TC_IMP_041, TC_IMP_042, TC_IMP_043, TC_IMP_044, TC_IMP_045, TC_IMP_046, TC_IMP_047, TC_IMP_048, TC_IMP_049, TC_IMP_050, TC_IMP_051, TC_IMP_052, TC_IMP_053, TC_IMP_054, TC_IMP_055, TC_IMP_056, TC_IMP_057, TC_IMP_058, TC_IMP_059, TC_IMP_060, TC_IMP_061, TC_IMP_062, TC_IMP_063, TC_IMP_064, TC_IMP_065, TC_IMP_069, TC_IMP_070, TC_IMP_071, TC_IMP_072, TC_IMP_074, TC_IMP_075, TC_IMP_076, TC_IMP_077, TC_IMP_078, TC_IMP_079, TC_IMP_080, TC_IMP_081, TC_IMP_082, TC_IMP_083, TC_IMP_084, TC_IMP_085, TC_IMP_086, TC_IMP_087, TC_IMP_088, TC_IMP_089, TC_IMP_090, TC_IMP_091, TC_IMP_092, TC_IMP_094, TC_IMP_095, TC_IMP_097, TC_IMP_098, TC_IMP_099, TC_IMP_100, TC_IMP_101, TC_IMP_102, TC_IMP_103, TC_IMP_104, TC_IMP_105, TC_IMP_106, TC_IMP_109, TC_IMP_110, TC_IMP_111, TC_IMP_114, TC_IMP_115, TC_IMP_116, TC_IMP_119, TC_IMP_120, TC_IMP_121, TC_IMP_124, TC_IMP_125, TC_IMP_126, TC_IMP_129, TC_IMP_130, TC_IMP_131, TC_IMP_134, TC_IMP_135, TC_IMP_136, TC_IMP_137, TC_IMP_138, TC_IMP_140, TC_IMP_141, TC_IMP_142, TC_IMP_143, TC_IMP_144, TC_IMP_145, TC_IMP_146, TC_IMP_147, TC_IMP_148, TC_IMP_149, TC_IMP_150, TC_IMP_151, TC_IMP_152, TC_IMP_153, TC_IMP_154, TC_IMP_155, TC_IMP_156, TC_IMP_157, TC_IMP_158, TC_IMP_159, TC_IMP_160, TC_IMP_161, TC_IMP_162, TC_IMP_163, TC_IMP_164, TC_IMP_165, TC_IMP_166, TC_IMP_167, TC_IMP_168, TC_IMP_169, TC_IMP_170, TC_IMP_171, TC_IMP_172, TC_IMP_173, TC_IMP_174, TC_IMP_175, TC_IMP_176, TC_IMP_177, TC_IMP_178, TC_IMP_179, TC_IMP_180, TC_IMP_181, TC_IMP_182, TC_IMP_183, TC_IMP_184, TC_IMP_185, TC_IMP_186, TC_IMP_187, TC_IMP_188, TC_IMP_189, TC_IMP_190, TC_IMP_191, TC_IMP_192, TC_IMP_193, TC_IMP_194, TC_IMP_195, TC_IMP_196, TC_IMP_197, TC_IMP_198, TC_IMP_199, TC_IMP_200, TC_IMP_201, TC_IMP_202, TC_IMP_203, TC_IMP_204, TC_IMP_205, TC_IMP_206, TC_IMP_207, TC_IMP_208, TC_IMP_209, TC_IMP_210, TC_IMP_211, TC_IMP_212, TC_IMP_213, TC_IMP_214, TC_IMP_215, TC_IMP_216, TC_IMP_217, TC_IMP_218, TC_IMP_219, TC_IMP_220, TC_IMP_221, TC_IMP_222, TC_IMP_223, TC_IMP_224, TC_IMP_225, TC_IMP_226, TC_IMP_227, TC_IMP_228, TC_IMP_229, TC_IMP_230, TC_IMP_231, TC_IMP_232, TC_IMP_233, TC_IMP_234, TC_IMP_235, TC_IMP_236, TC_IMP_237, TC_IMP_238, TC_IMP_239, TC_IMP_240, TC_IMP_241, TC_IMP_242, TC_IMP_243, TC_IMP_244, TC_IMP_245, TC_IMP_246, TC_IMP_247, TC_IMP_248, TC_IMP_249, TC_IMP_250, TC_IMP_251, TC_IMP_252, TC_IMP_253, TC_IMP_254, TC_IMP_255, TC_IMP_256, TC_IMP_257, TC_IMP_258, TC_IMP_259, TC_IMP_260, TC_IMP_261, TC_IMP_262, TC_IMP_263, TC_IMP_264, TC_IMP_265, TC_IMP_266, TC_IMP_267, TC_IMP_268, TC_IMP_269, TC_IMP_270, TC_IMP_272, TC_IMP_273, TC_IMP_274, TC_IMP_275, TC_IMP_276, TC_IMP_277, TC_IMP_278, TC_IMP_279, TC_IMP_280, TC_IMP_281, TC_IMP_282, TC_IMP_283, TC_IMP_284, TC_IMP_285, TC_IMP_286, TC_IMP_287, TC_IMP_288, TC_IMP_289, TC_IMP_290, TC_IMP_291, TC_IMP_292, TC_IMP_294, TC_IMP_295, TC_IMP_296, TC_IMP_297, TC_IMP_298, TC_IMP_299, TC_IMP_300, TC_IMP_301, TC_IMP_302, TC_IMP_303, TC_IMP_304, TC_IMP_305, TC_IMP_306, TC_IMP_307, TC_IMP_308, TC_IMP_309, TC_IMP_310, TC_IMP_311, TC_IMP_312, TC_IMP_319, TC_IMP_320, TC_IMP_321, TC_IMP_322, TC_IMP_323, TC_IMP_324, TC_IMP_327, TC_IMP_329, TC_IMP_330, TC_IMP_331, TC_IMP_332, TC_IMP_333, TC_IMP_334, TC_IMP_335, TC_IMP_336, TC_IMP_337, TC_IMP_338, TC_IMP_339, TC_IMP_340, TC_IMP_341, TC_IMP_342, TC_IMP_343, TC_IMP_344, TC_IMP_345, TC_IMP_346, TC_IMP_347, TC_IMP_348, TC_IMP_349, TC_IMP_350, TC_IMP_351, TC_IMP_352, TC_IMP_353, TC_IMP_354, TC_IMP_355, TC_IMP_378, TC_IMP_379, TC_IMP_642, TC_IMP_643, TC_IMP_644, TC_IMP_645, TC_IMP_646, TC_IMP_647, TC_IMP_650, TC_IMP_651, TC_IMP_652, TC_IMP_653, TC_IMP_654, TC_IMP_655, TC_IMP_656, TC_IMP_658, TC_IMP_659, TC_IMP_660, TC_IMP_662, TC_IMP_663, TC_IMP_664, TC_IMP_665, TC_IMP_666, TC_IMP_667, TC_IMP_668, TC_IMP_669, TC_IMP_670, TC_IMP_671, TC_IMP_672, TC_IMP_673, TC_IMP_674, TC_IMP_677, TC_IMP_678, TC_IMP_679, TC_IMP_680, TC_IMP_681, TC_IMP_682, TC_IMP_683, TC_IMP_684, TC_IMP_685, TC_IMP_686, TC_IMP_687, TC_IMP_688, TC_IMP_689, TC_IMP_690, TC_IMP_691, TC_IMP_692, TC_IMP_693, TC_IMP_694, TC_IMP_695, TC_IMP_696, TC_IMP_697, TC_IMP_698, TC_IMP_699, TC_IMP_715, TC_IMP_723, TC_IMP_724, TC_IMP_739, TC_IMP_741, TC_IMP_742, TC_IMP_743, TC_IMP_744, TC_IMP_745, TC_IMP_748, TC_IMP_749, TC_IMP_750, TC_IMP_751, TC_IMP_752, TC_IMP_754, TC_IMP_755, TC_IMP_756, TC_IMP_757, TC_IMP_758, TC_IMP_759, TC_IMP_760, TC_IMP_761, TC_IMP_762, TC_IMP_764, TC_IMP_765, TC_IMP_773, TC_IMP_774, TC_IMP_777, TC_IMP_778, TC_IMP_779, TC_IMP_780, TC_IMP_781, TC_IMP_782, TC_IMP_783, TC_IMP_784, TC_IMP_785, TC_IMP_786, TC_IMP_787, TC_IMP_788, TC_IMP_798, TC_IMP_802, TC_IMP_803, TC_IMP_807, TC_IMP_808, TC_IMP_809, TC_IMP_810, TC_IMP_811, TC_IMP_812, TC_IMP_813, TC_IMP_814, TC_IMP_815, TC_IMP_817, TC_IMP_818, TC_IMP_819, TC_IMP_820, TC_IMP_821, TC_IMP_822, TC_IMP_823, TC_IMP_825, TC_IMP_826, TC_IMP_827, TC_IMP_828, TC_IMP_829, TC_IMP_830, TC_IMP_831, TC_IMP_832, TC_IMP_833, TC_IMP_834, TC_IMP_835, TC_IMP_836, TC_IMP_837, TC_IMP_838, TC_IMP_839, TC_IMP_840, TC_IMP_841, TC_IMP_842, TC_IMP_843, TC_IMP_844, TC_IMP_845, TC_IMP_846, TC_IMP_847, TC_IMP_848, TC_IMP_849, TC_IMP_850.

## HoSo_Import_Valid_5status.xlsx

Mục đích: Năm tình trạng có dòng mẫu đã sửa cho khớp danh mục.

Dòng 2–6, mỗi dòng một tình trạng. Xem bảng dòng trong file mô tả.

Testcase dùng file này: TC_IMP_700, TC_IMP_701, TC_IMP_702, TC_IMP_703, TC_IMP_704, TC_IMP_708, TC_IMP_709, TC_IMP_710, TC_IMP_711, TC_IMP_712, TC_IMP_713, TC_IMP_714, TC_IMP_722, TC_IMP_725, TC_IMP_726, TC_IMP_727, TC_IMP_728, TC_IMP_729, TC_IMP_730, TC_IMP_731, TC_IMP_732, TC_IMP_740, TC_IMP_766, TC_IMP_767, TC_IMP_768, TC_IMP_769, TC_IMP_775.

## HoSo_Import_Valid_3status.xlsx

Mục đích: Ba tình trạng còn lại.

Dòng 2 Đã trình UBND tỉnh; dòng 3 Đã giao sở/ngành; dòng 4 Đã trình trung ương.

Testcase dùng file này: TC_IMP_705, TC_IMP_706, TC_IMP_707, TC_IMP_716, TC_IMP_717, TC_IMP_718, TC_IMP_719, TC_IMP_720, TC_IMP_721, TC_IMP_733, TC_IMP_734, TC_IMP_735, TC_IMP_736, TC_IMP_737, TC_IMP_738, TC_IMP_770, TC_IMP_771, TC_IMP_772, TC_IMP_776.

## HoSo_Import_Missing_F.xlsx

Mục đích: Bỏ trống cột bắt buộc F.

Dòng 2 theo dòng nền, cột F để trống.

Testcase dùng file này: TC_IMP_107.

## HoSo_Import_Missing_G.xlsx

Mục đích: Bỏ trống cột bắt buộc G.

Dòng 2 theo dòng nền, cột G để trống.

Testcase dùng file này: TC_IMP_112.

## HoSo_Import_Missing_I.xlsx

Mục đích: Bỏ trống cột bắt buộc I.

Dòng 2 theo dòng nền, cột I để trống.

Testcase dùng file này: TC_IMP_117.

## HoSo_Import_Missing_K.xlsx

Mục đích: Bỏ trống cột bắt buộc K.

Dòng 2 theo dòng nền, cột K để trống.

Testcase dùng file này: TC_IMP_122.

## HoSo_Import_Missing_L.xlsx

Mục đích: Bỏ trống cột bắt buộc L.

Dòng 2 theo dòng nền, cột L để trống.

Testcase dùng file này: TC_IMP_127.

## HoSo_Import_Missing_S.xlsx

Mục đích: Bỏ trống cột bắt buộc S.

Dòng 2 theo dòng nền, cột S để trống.

Testcase dùng file này: TC_IMP_132.

## HoSo_Import_MissingRequired.xlsx

Mục đích: Bỏ trống cả sáu cột bắt buộc.

Dòng 2: F, G, I, K, L, S trống. Các cột còn lại theo dòng nền.

Testcase dùng file này: TC_IMP_139.

## HoSo_Import_SpacesRequired.xlsx

Mục đích: Cột bắt buộc chỉ có dấu cách.

Dòng 2: F là ba dấu cách.

Testcase dùng file này: TC_IMP_108, TC_IMP_113, TC_IMP_118, TC_IMP_123, TC_IMP_128, TC_IMP_133.

## HoSo_Import_WrongHeader.xlsx

Mục đích: Header sai.

Dòng 1 cột B là «Ten nguoi kien nghi». Dòng 2 là dòng nền.

Testcase dùng file này: Case header mất dấu.

## HoSo_Import_HeaderOneSpace.xlsx

Mục đích: Header S chỉ còn một dấu cách.

Header S là «Tình trạng import *». Dòng 2 là dòng nền.

Testcase dùng file này: Case header S một dấu cách.

## HoSo_Import_MissingColumnF.xlsx

Mục đích: Thiếu cột F.

Không có cột «Bạn thuộc đối tượng *».

Testcase dùng file này: Case xóa cột F, Case mẫu cũ thiếu cột F.

## HoSo_Import_OnlyHeader.xlsx

Mục đích: Chỉ có header.

Dòng 1 là header. Không có dòng dữ liệu.

Testcase dùng file này: TC_IMP_023.

## HoSo_Import_NoHeader.xlsx

Mục đích: Không có header.

Dòng 1 là dữ liệu nền.

Testcase dùng file này: TC_IMP_024.

## HoSo_Import_Blank_D_blank_D.xlsx

Mục đích: Mẫu D _ D.

Dòng 2 có dữ liệu hợp lệ. Dòng 3 trống hoàn toàn. Dòng 4 có dữ liệu hợp lệ, B=QA-AUTOTEST Dòng 4.

Testcase dùng file này: TC_IMP_066, TC_IMP_073, TC_IMP_313, TC_IMP_314, TC_IMP_315, TC_IMP_316, TC_IMP_317, TC_IMP_318, TC_IMP_753.

## HoSo_Import_Blank_start.xlsx

Mục đích: Mẫu _ D _ D _.

Dòng 2 trống. Dòng 3 hợp lệ. Dòng 4 trống. Dòng 5 hợp lệ.

Testcase dùng file này: TC_IMP_067.

## HoSo_Import_Blank_gap3.xlsx

Mục đích: Mẫu D D _ _ _ D.

Dòng 2 và 3 hợp lệ. Dòng 4, 5, 6 trống. Dòng 7 hợp lệ.

Testcase dùng file này: TC_IMP_068.

## HoSo_Import_Error_after_blank.xlsx

Mục đích: Dòng lỗi sau dòng trống.

Dòng 2 hợp lệ. Dòng 3 trống. Dòng 4 thiếu lĩnh vực.

Testcase dùng file này: Case D _ D báo dòng 4.

## HoSo_Import_Mixed_valid_invalid.xlsx

Mục đích: Một dòng hợp lệ và một dòng lỗi.

Dòng 2 hợp lệ. Dòng 3 thiếu nguồn hồ sơ.

Testcase dùng file này: TC_IMP_747.

## HoSo_Import_AllInvalid.xlsx

Mục đích: Toàn dòng lỗi.

Dòng 2 thiếu F. Dòng 3 thiếu K.

Testcase dùng file này: TC_IMP_746.

## HoSo_Import_Trap_values.xlsx

Mục đích: Giá trị bẫy 1, 2, 3.

Dòng 2 đến dòng 12, mỗi dòng một giá trị bẫy. Khi chạy từng case, dùng file một dòng tương ứng nếu cần tách kết quả.

Testcase dùng file này: TC_IMP_648, TC_IMP_649, TC_IMP_657, TC_IMP_661, TC_IMP_676.

## HoSo_Import_Catalog_nguon.xlsx

Mục đích: Đủ 5 nguồn.

Mỗi dòng một nguồn hợp lệ.

Testcase dùng file này: TC_IMP_356, TC_IMP_357, TC_IMP_358, TC_IMP_359, TC_IMP_360.

## HoSo_Import_Catalog_doituong.xlsx

Mục đích: Đủ 9 đối tượng.

Mỗi dòng một đối tượng hợp lệ.

Testcase dùng file này: TC_IMP_369, TC_IMP_370, TC_IMP_371, TC_IMP_372, TC_IMP_373, TC_IMP_374, TC_IMP_375, TC_IMP_376, TC_IMP_377.

## HoSo_Import_Catalog_linhvuc.xlsx

Mục đích: Đủ lĩnh vực LV00–LV16.

Mỗi dòng một chuỗi lĩnh vực đầy đủ.

Testcase dùng file này: TC_IMP_380, TC_IMP_381, TC_IMP_382, TC_IMP_383, TC_IMP_384, TC_IMP_385, TC_IMP_386, TC_IMP_387, TC_IMP_388, TC_IMP_389, TC_IMP_390, TC_IMP_391, TC_IMP_392, TC_IMP_393, TC_IMP_394, TC_IMP_395, TC_IMP_396.

## HoSo_Import_Catalog_xa.xlsx

Mục đích: Đủ 56 xã/phường.

Mỗi dòng một xã/phường hợp lệ.

Testcase dùng file này: TC_IMP_397, TC_IMP_398, TC_IMP_399, TC_IMP_400, TC_IMP_401, TC_IMP_402, TC_IMP_403, TC_IMP_404, TC_IMP_405, TC_IMP_406, TC_IMP_407, TC_IMP_408, TC_IMP_409, TC_IMP_410, TC_IMP_411, TC_IMP_412, TC_IMP_413, TC_IMP_414, TC_IMP_415, TC_IMP_416, TC_IMP_417, TC_IMP_418, TC_IMP_419, TC_IMP_420, TC_IMP_421, TC_IMP_422, TC_IMP_423, TC_IMP_424, TC_IMP_425, TC_IMP_426, TC_IMP_427, TC_IMP_428, TC_IMP_429, TC_IMP_430, TC_IMP_431, TC_IMP_432, TC_IMP_433, TC_IMP_434, TC_IMP_435, TC_IMP_436, TC_IMP_437, TC_IMP_438, TC_IMP_439, TC_IMP_440, TC_IMP_441, TC_IMP_442, TC_IMP_443, TC_IMP_444, TC_IMP_445, TC_IMP_446, TC_IMP_447, TC_IMP_448, TC_IMP_449, TC_IMP_450, TC_IMP_451, TC_IMP_452.

## HoSo_Import_Catalog_donvi.xlsx

Mục đích: Đủ 189 đơn vị xử lý chính.

Mỗi dòng một đơn vị, tình trạng Đã giao sở/ngành.

Testcase dùng file này: TC_IMP_453, TC_IMP_454, TC_IMP_455, TC_IMP_456, TC_IMP_457, TC_IMP_458, TC_IMP_459, TC_IMP_460, TC_IMP_461, TC_IMP_462, TC_IMP_463, TC_IMP_464, TC_IMP_465, TC_IMP_466, TC_IMP_467, TC_IMP_468, TC_IMP_469, TC_IMP_470, TC_IMP_471, TC_IMP_472, TC_IMP_473, TC_IMP_474, TC_IMP_475, TC_IMP_476, TC_IMP_477, TC_IMP_478, TC_IMP_479, TC_IMP_480, TC_IMP_481, TC_IMP_482, TC_IMP_483, TC_IMP_484, TC_IMP_485, TC_IMP_486, TC_IMP_487, TC_IMP_488, TC_IMP_489, TC_IMP_490, TC_IMP_491, TC_IMP_492, TC_IMP_493, TC_IMP_494, TC_IMP_495, TC_IMP_496, TC_IMP_497, TC_IMP_498, TC_IMP_499, TC_IMP_500, TC_IMP_501, TC_IMP_502, TC_IMP_503, TC_IMP_504, TC_IMP_505, TC_IMP_506, TC_IMP_507, TC_IMP_508, TC_IMP_509, TC_IMP_510, TC_IMP_511, TC_IMP_512, TC_IMP_513, TC_IMP_514, TC_IMP_515, TC_IMP_516, TC_IMP_517, TC_IMP_518, TC_IMP_519, TC_IMP_520, TC_IMP_521, TC_IMP_522, TC_IMP_523, TC_IMP_524, TC_IMP_525, TC_IMP_526, TC_IMP_527, TC_IMP_528, TC_IMP_529, TC_IMP_530, TC_IMP_531, TC_IMP_532, TC_IMP_533, TC_IMP_534, TC_IMP_535, TC_IMP_536, TC_IMP_537, TC_IMP_538, TC_IMP_539, TC_IMP_540, TC_IMP_541, TC_IMP_542, TC_IMP_543, TC_IMP_544, TC_IMP_545, TC_IMP_546, TC_IMP_547, TC_IMP_548, TC_IMP_549, TC_IMP_550, TC_IMP_551, TC_IMP_552, TC_IMP_553, TC_IMP_554, TC_IMP_555, TC_IMP_556, TC_IMP_557, TC_IMP_558, TC_IMP_559, TC_IMP_560, TC_IMP_561, TC_IMP_562, TC_IMP_563, TC_IMP_564, TC_IMP_565, TC_IMP_566, TC_IMP_567, TC_IMP_568, TC_IMP_569, TC_IMP_570, TC_IMP_571, TC_IMP_572, TC_IMP_573, TC_IMP_574, TC_IMP_575, TC_IMP_576, TC_IMP_577, TC_IMP_578, TC_IMP_579, TC_IMP_580, TC_IMP_581, TC_IMP_582, TC_IMP_583, TC_IMP_584, TC_IMP_585, TC_IMP_586, TC_IMP_587, TC_IMP_588, TC_IMP_589, TC_IMP_590, TC_IMP_591, TC_IMP_592, TC_IMP_593, TC_IMP_594, TC_IMP_595, TC_IMP_596, TC_IMP_597, TC_IMP_598, TC_IMP_599, TC_IMP_600, TC_IMP_601, TC_IMP_602, TC_IMP_603, TC_IMP_604, TC_IMP_605, TC_IMP_606, TC_IMP_607, TC_IMP_608, TC_IMP_609, TC_IMP_610, TC_IMP_611, TC_IMP_612, TC_IMP_613, TC_IMP_614, TC_IMP_615, TC_IMP_616, TC_IMP_617, TC_IMP_618, TC_IMP_619, TC_IMP_620, TC_IMP_621, TC_IMP_622, TC_IMP_623, TC_IMP_624, TC_IMP_625, TC_IMP_626, TC_IMP_627, TC_IMP_628, TC_IMP_629, TC_IMP_630, TC_IMP_631, TC_IMP_632, TC_IMP_633, TC_IMP_634, TC_IMP_635, TC_IMP_636, TC_IMP_637, TC_IMP_638, TC_IMP_639, TC_IMP_640, TC_IMP_641.

## HoSo_Import_Catalog_tinhtrang.xlsx

Mục đích: Đủ 8 tình trạng.

Mỗi dòng một tình trạng.

Testcase dùng file này: TC_IMP_361, TC_IMP_362, TC_IMP_363, TC_IMP_364, TC_IMP_365, TC_IMP_366, TC_IMP_367, TC_IMP_368.

## HoSo_Import_1rows.xlsx

Mục đích: File 1 dòng hợp lệ.

Dòng 2 đến dòng 2 là dòng nền, nội dung QA-AUTOTEST Quy mô 1 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_789.

## HoSo_Import_2rows.xlsx

Mục đích: File 2 dòng hợp lệ.

Dòng 2 đến dòng 3 là dòng nền, nội dung QA-AUTOTEST Quy mô 2 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_790.

## HoSo_Import_10rows.xlsx

Mục đích: File 10 dòng hợp lệ.

Dòng 2 đến dòng 11 là dòng nền, nội dung QA-AUTOTEST Quy mô 10 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_791.

## HoSo_Import_100rows.xlsx

Mục đích: File 100 dòng hợp lệ.

Dòng 2 đến dòng 101 là dòng nền, nội dung QA-AUTOTEST Quy mô 100 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_792.

## HoSo_Import_999rows.xlsx

Mục đích: File 999 dòng hợp lệ.

Dòng 2 đến dòng 1000 là dòng nền, nội dung QA-AUTOTEST Quy mô 999 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_793, TC_IMP_795.

## HoSo_Import_1000rows.xlsx

Mục đích: File 1000 dòng hợp lệ.

Dòng 2 đến dòng 1001 là dòng nền, nội dung QA-AUTOTEST Quy mô 1000 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_794, TC_IMP_799, TC_IMP_800, TC_IMP_805, TC_IMP_806, TC_IMP_853.

## HoSo_Import_1001rows.xlsx

Mục đích: File 1001 dòng hợp lệ.

Dòng 2 đến dòng 1002 là dòng nền, nội dung QA-AUTOTEST Quy mô 1001 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_796, TC_IMP_801, TC_IMP_804.

## HoSo_Import_2000rows.xlsx

Mục đích: File 2000 dòng hợp lệ.

Dòng 2 đến dòng 2001 là dòng nền, nội dung QA-AUTOTEST Quy mô 2000 dòng kèm số thứ tự.

Testcase dùng file này: TC_IMP_797.

## HoSo_Import_Data_row600_row1001.xlsx

Mục đích: Dữ liệu ở dòng 2, 600 và 1001.

Dòng 2, 600, 1001 có dữ liệu. Các dòng giữa để trống.

Testcase dùng file này: Case dữ liệu dòng 600 và 1001.

## HoSo_Import_Only_row_1001.xlsx

Mục đích: Chỉ có dữ liệu ở dòng 1001.

Các dòng trước dòng 1001 trống. Dòng 1001 là dòng nền.

Testcase dùng file này: Case chỉ dòng 1001.

## HoSo_Import_Only_row_1002.xlsx

Mục đích: Chỉ có dữ liệu ở dòng 1002.

Các dòng trước dòng 1002 trống. Dòng 1002 là dòng nền.

Testcase dùng file này: Case chỉ dòng 1002.

## HoSo_Import_Only_row_5000.xlsx

Mục đích: Chỉ có dữ liệu ở dòng 5000.

Các dòng trước dòng 5000 trống. Dòng 5000 là dòng nền.

Testcase dùng file này: Case chỉ dòng 5000.

## HoSo_Import_Date_invalid.xlsx

Mục đích: Ngày không tồn tại.

Dòng 2: I=31/04/2026.

Testcase dùng file này: TC_IMP_328.

## HoSo_Import_Date_DMY.xlsx

Mục đích: Ngày DD/MM/YYYY.

Dòng 2: I=10/04/2026.

Testcase dùng file này: TC_IMP_325.

## HoSo_Import_Date_ambiguous.xlsx

Mục đích: Ngày mơ hồ.

Dòng 2: I=03/04/2026.

Testcase dùng file này: TC_IMP_326.

## HoSo_Import_FormulaText.xlsx

Mục đích: Nội dung bắt đầu bằng dấu bằng.

Dòng 2: L được ghi là chuỗi =1+1. Khi mở bằng Excel, kiểm tra ô vẫn là chuỗi trước khi upload.

Testcase dùng file này: Case công thức.

## HoSo_Import_XSS.xlsx

Mục đích: Nội dung script.

Dòng 2: L=QA-AUTOTEST <script>alert(1)</script>.

Testcase dùng file này: TC_IMP_293, TC_IMP_824, TC_IMP_851, TC_IMP_852.

## HoSo_Import_PhoneLostZero.xlsx

Mục đích: Điện thoại mất số 0 đầu.

Dòng 2: C là số 912345678.

Testcase dùng file này: TC_IMP_271.

## HoSo_Import_MultiValue.xlsx

Mục đích: Đa giá trị hợp lệ.

Dòng 2: F=Công nhân;Phụ nữ. U=Sở Nội vụ; Sở Tài chính.

Testcase dùng file này: Case dấu chấm phẩy.

## HoSo_Import_FakeCatalog.xlsx

Mục đích: Giá trị giả.

Dòng 2: K=QA-AUTOTEST Lĩnh vực giả. Sheet DanhMuc của file chạy case này cần được thêm giá trị giả trước khi upload.

Testcase dùng file này: TC_IMP_675.

## HoSo_Import_OtherUnit.xlsx

Mục đích: Hồ sơ phường khác.

Dòng 2: J=Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao.

Testcase dùng file này: TC_IMP_816.

## HoSo_Import_FullColumns.xlsx

Mục đích: Đủ cột có giá trị.

Dòng 2 điền các cột đối chiếu, gồm T=Sở Nội vụ và U=Sở Tài chính.

Testcase dùng file này: TC_IMP_763.

## QA-AUTOTEST-0byte.xlsx

Mục đích: File 0 byte.

File rỗng, 0 byte, đuôi .xlsx.

Testcase dùng file này: TC_IMP_019, TC_IMP_020, TC_IMP_093, TC_IMP_096.

## QA-AUTOTEST-import.csv

Mục đích: File CSV.

CSV có header ngắn và một dòng.

Testcase dùng file này: TC_IMP_009.

## QA-AUTOTEST-import.txt

Mục đích: File TXT.

Nội dung văn bản.

Testcase dùng file này: TC_IMP_010.

## QA-AUTOTEST-zip.xlsx

Mục đích: File không phải workbook.

Nội dung không phải workbook hợp lệ, đuôi .xlsx.

Testcase dùng file này: Case zip đổi đuôi, Case cắt cụt.

## Ánh xạ từng testcase

| Mã TC | File |
|---|---|
| TC_IMP_001 | mau-import-prod-20261211.xlsx |
| TC_IMP_002 | mau-import-prod-20261211.xlsx |
| TC_IMP_003 | mau-import-prod-20261211.xlsx |
| TC_IMP_004 | mau-import-prod-20261211.xlsx |
| TC_IMP_005 | mau-import-prod-20261211.xlsx |
| TC_IMP_006 | mau-import-prod-20261211.xlsx |
| TC_IMP_007 | mau-import-prod-20261211.xlsx |
| TC_IMP_008 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_009 | QA-AUTOTEST-import.csv |
| TC_IMP_010 | QA-AUTOTEST-import.txt |
| TC_IMP_011 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_012 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_013 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_014 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_015 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_016 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_017 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_018 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_019 | QA-AUTOTEST-0byte.xlsx |
| TC_IMP_020 | QA-AUTOTEST-0byte.xlsx |
| TC_IMP_021 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_022 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_023 | HoSo_Import_OnlyHeader.xlsx |
| TC_IMP_024 | HoSo_Import_NoHeader.xlsx |
| TC_IMP_025 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_026 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_027 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_028 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_029 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_030 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_031 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_032 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_033 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_034 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_035 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_036 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_037 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_038 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_039 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_040 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_041 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_042 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_043 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_044 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_045 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_046 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_047 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_048 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_049 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_050 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_051 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_052 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_053 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_054 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_055 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_056 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_057 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_058 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_059 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_060 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_061 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_062 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_063 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_064 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_065 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_066 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_067 | HoSo_Import_Blank_start.xlsx |
| TC_IMP_068 | HoSo_Import_Blank_gap3.xlsx |
| TC_IMP_069 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_070 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_071 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_072 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_073 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_074 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_075 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_076 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_077 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_078 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_079 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_080 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_081 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_082 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_083 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_084 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_085 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_086 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_087 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_088 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_089 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_090 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_091 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_092 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_093 | QA-AUTOTEST-0byte.xlsx |
| TC_IMP_094 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_095 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_096 | QA-AUTOTEST-0byte.xlsx |
| TC_IMP_097 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_098 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_099 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_100 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_101 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_102 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_103 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_104 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_105 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_106 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_107 | HoSo_Import_Missing_F.xlsx |
| TC_IMP_108 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_109 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_110 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_111 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_112 | HoSo_Import_Missing_G.xlsx |
| TC_IMP_113 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_114 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_115 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_116 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_117 | HoSo_Import_Missing_I.xlsx |
| TC_IMP_118 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_119 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_120 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_121 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_122 | HoSo_Import_Missing_K.xlsx |
| TC_IMP_123 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_124 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_125 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_126 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_127 | HoSo_Import_Missing_L.xlsx |
| TC_IMP_128 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_129 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_130 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_131 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_132 | HoSo_Import_Missing_S.xlsx |
| TC_IMP_133 | HoSo_Import_SpacesRequired.xlsx |
| TC_IMP_134 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_135 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_136 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_137 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_138 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_139 | HoSo_Import_MissingRequired.xlsx |
| TC_IMP_140 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_141 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_142 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_143 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_144 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_145 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_146 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_147 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_148 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_149 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_150 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_151 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_152 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_153 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_154 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_155 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_156 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_157 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_158 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_159 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_160 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_161 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_162 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_163 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_164 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_165 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_166 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_167 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_168 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_169 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_170 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_171 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_172 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_173 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_174 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_175 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_176 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_177 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_178 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_179 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_180 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_181 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_182 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_183 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_184 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_185 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_186 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_187 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_188 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_189 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_190 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_191 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_192 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_193 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_194 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_195 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_196 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_197 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_198 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_199 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_200 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_201 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_202 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_203 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_204 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_205 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_206 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_207 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_208 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_209 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_210 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_211 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_212 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_213 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_214 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_215 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_216 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_217 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_218 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_219 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_220 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_221 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_222 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_223 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_224 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_225 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_226 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_227 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_228 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_229 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_230 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_231 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_232 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_233 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_234 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_235 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_236 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_237 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_238 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_239 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_240 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_241 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_242 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_243 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_244 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_245 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_246 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_247 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_248 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_249 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_250 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_251 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_252 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_253 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_254 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_255 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_256 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_257 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_258 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_259 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_260 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_261 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_262 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_263 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_264 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_265 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_266 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_267 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_268 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_269 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_270 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_271 | HoSo_Import_PhoneLostZero.xlsx |
| TC_IMP_272 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_273 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_274 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_275 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_276 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_277 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_278 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_279 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_280 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_281 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_282 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_283 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_284 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_285 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_286 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_287 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_288 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_289 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_290 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_291 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_292 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_293 | HoSo_Import_XSS.xlsx |
| TC_IMP_294 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_295 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_296 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_297 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_298 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_299 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_300 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_301 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_302 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_303 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_304 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_305 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_306 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_307 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_308 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_309 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_310 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_311 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_312 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_313 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_314 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_315 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_316 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_317 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_318 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_319 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_320 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_321 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_322 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_323 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_324 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_325 | HoSo_Import_Date_DMY.xlsx |
| TC_IMP_326 | HoSo_Import_Date_ambiguous.xlsx |
| TC_IMP_327 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_328 | HoSo_Import_Date_invalid.xlsx |
| TC_IMP_329 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_330 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_331 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_332 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_333 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_334 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_335 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_336 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_337 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_338 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_339 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_340 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_341 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_342 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_343 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_344 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_345 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_346 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_347 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_348 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_349 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_350 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_351 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_352 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_353 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_354 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_355 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_356 | HoSo_Import_Catalog_nguon.xlsx |
| TC_IMP_357 | HoSo_Import_Catalog_nguon.xlsx |
| TC_IMP_358 | HoSo_Import_Catalog_nguon.xlsx |
| TC_IMP_359 | HoSo_Import_Catalog_nguon.xlsx |
| TC_IMP_360 | HoSo_Import_Catalog_nguon.xlsx |
| TC_IMP_361 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_362 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_363 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_364 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_365 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_366 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_367 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_368 | HoSo_Import_Catalog_tinhtrang.xlsx |
| TC_IMP_369 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_370 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_371 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_372 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_373 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_374 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_375 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_376 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_377 | HoSo_Import_Catalog_doituong.xlsx |
| TC_IMP_378 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_379 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_380 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_381 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_382 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_383 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_384 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_385 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_386 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_387 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_388 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_389 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_390 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_391 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_392 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_393 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_394 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_395 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_396 | HoSo_Import_Catalog_linhvuc.xlsx |
| TC_IMP_397 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_398 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_399 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_400 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_401 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_402 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_403 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_404 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_405 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_406 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_407 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_408 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_409 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_410 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_411 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_412 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_413 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_414 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_415 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_416 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_417 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_418 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_419 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_420 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_421 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_422 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_423 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_424 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_425 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_426 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_427 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_428 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_429 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_430 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_431 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_432 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_433 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_434 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_435 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_436 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_437 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_438 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_439 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_440 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_441 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_442 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_443 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_444 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_445 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_446 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_447 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_448 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_449 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_450 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_451 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_452 | HoSo_Import_Catalog_xa.xlsx |
| TC_IMP_453 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_454 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_455 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_456 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_457 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_458 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_459 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_460 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_461 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_462 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_463 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_464 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_465 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_466 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_467 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_468 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_469 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_470 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_471 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_472 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_473 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_474 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_475 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_476 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_477 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_478 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_479 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_480 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_481 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_482 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_483 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_484 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_485 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_486 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_487 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_488 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_489 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_490 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_491 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_492 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_493 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_494 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_495 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_496 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_497 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_498 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_499 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_500 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_501 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_502 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_503 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_504 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_505 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_506 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_507 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_508 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_509 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_510 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_511 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_512 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_513 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_514 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_515 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_516 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_517 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_518 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_519 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_520 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_521 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_522 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_523 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_524 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_525 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_526 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_527 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_528 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_529 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_530 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_531 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_532 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_533 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_534 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_535 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_536 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_537 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_538 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_539 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_540 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_541 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_542 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_543 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_544 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_545 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_546 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_547 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_548 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_549 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_550 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_551 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_552 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_553 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_554 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_555 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_556 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_557 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_558 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_559 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_560 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_561 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_562 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_563 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_564 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_565 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_566 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_567 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_568 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_569 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_570 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_571 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_572 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_573 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_574 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_575 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_576 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_577 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_578 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_579 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_580 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_581 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_582 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_583 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_584 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_585 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_586 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_587 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_588 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_589 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_590 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_591 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_592 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_593 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_594 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_595 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_596 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_597 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_598 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_599 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_600 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_601 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_602 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_603 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_604 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_605 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_606 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_607 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_608 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_609 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_610 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_611 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_612 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_613 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_614 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_615 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_616 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_617 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_618 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_619 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_620 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_621 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_622 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_623 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_624 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_625 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_626 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_627 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_628 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_629 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_630 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_631 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_632 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_633 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_634 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_635 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_636 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_637 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_638 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_639 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_640 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_641 | HoSo_Import_Catalog_donvi.xlsx |
| TC_IMP_642 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_643 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_644 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_645 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_646 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_647 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_648 | HoSo_Import_Trap_values.xlsx |
| TC_IMP_649 | HoSo_Import_Trap_values.xlsx |
| TC_IMP_650 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_651 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_652 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_653 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_654 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_655 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_656 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_657 | HoSo_Import_Trap_values.xlsx |
| TC_IMP_658 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_659 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_660 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_661 | HoSo_Import_Trap_values.xlsx |
| TC_IMP_662 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_663 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_664 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_665 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_666 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_667 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_668 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_669 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_670 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_671 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_672 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_673 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_674 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_675 | HoSo_Import_FakeCatalog.xlsx |
| TC_IMP_676 | HoSo_Import_Trap_values.xlsx |
| TC_IMP_677 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_678 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_679 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_680 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_681 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_682 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_683 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_684 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_685 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_686 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_687 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_688 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_689 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_690 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_691 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_692 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_693 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_694 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_695 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_696 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_697 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_698 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_699 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_700 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_701 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_702 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_703 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_704 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_705 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_706 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_707 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_708 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_709 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_710 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_711 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_712 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_713 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_714 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_715 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_716 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_717 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_718 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_719 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_720 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_721 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_722 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_723 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_724 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_725 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_726 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_727 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_728 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_729 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_730 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_731 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_732 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_733 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_734 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_735 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_736 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_737 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_738 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_739 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_740 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_741 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_742 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_743 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_744 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_745 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_746 | HoSo_Import_AllInvalid.xlsx |
| TC_IMP_747 | HoSo_Import_Mixed_valid_invalid.xlsx |
| TC_IMP_748 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_749 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_750 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_751 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_752 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_753 | HoSo_Import_Blank_D_blank_D.xlsx |
| TC_IMP_754 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_755 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_756 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_757 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_758 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_759 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_760 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_761 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_762 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_763 | HoSo_Import_FullColumns.xlsx |
| TC_IMP_764 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_765 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_766 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_767 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_768 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_769 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_770 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_771 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_772 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_773 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_774 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_775 | HoSo_Import_Valid_5status.xlsx |
| TC_IMP_776 | HoSo_Import_Valid_3status.xlsx |
| TC_IMP_777 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_778 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_779 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_780 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_781 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_782 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_783 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_784 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_785 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_786 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_787 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_788 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_789 | HoSo_Import_1rows.xlsx |
| TC_IMP_790 | HoSo_Import_2rows.xlsx |
| TC_IMP_791 | HoSo_Import_10rows.xlsx |
| TC_IMP_792 | HoSo_Import_100rows.xlsx |
| TC_IMP_793 | HoSo_Import_999rows.xlsx |
| TC_IMP_794 | HoSo_Import_1000rows.xlsx |
| TC_IMP_795 | HoSo_Import_999rows.xlsx |
| TC_IMP_796 | HoSo_Import_1001rows.xlsx |
| TC_IMP_797 | HoSo_Import_2000rows.xlsx |
| TC_IMP_798 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_799 | HoSo_Import_1000rows.xlsx |
| TC_IMP_800 | HoSo_Import_1000rows.xlsx |
| TC_IMP_801 | HoSo_Import_1001rows.xlsx |
| TC_IMP_802 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_803 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_804 | HoSo_Import_1001rows.xlsx |
| TC_IMP_805 | HoSo_Import_1000rows.xlsx |
| TC_IMP_806 | HoSo_Import_1000rows.xlsx |
| TC_IMP_807 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_808 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_809 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_810 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_811 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_812 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_813 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_814 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_815 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_816 | HoSo_Import_OtherUnit.xlsx |
| TC_IMP_817 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_818 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_819 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_820 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_821 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_822 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_823 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_824 | HoSo_Import_XSS.xlsx |
| TC_IMP_825 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_826 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_827 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_828 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_829 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_830 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_831 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_832 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_833 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_834 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_835 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_836 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_837 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_838 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_839 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_840 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_841 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_842 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_843 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_844 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_845 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_846 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_847 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_848 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_849 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_850 | HoSo_Import_Valid_1row.xlsx |
| TC_IMP_851 | HoSo_Import_XSS.xlsx |
| TC_IMP_852 | HoSo_Import_XSS.xlsx |
| TC_IMP_853 | HoSo_Import_1000rows.xlsx |

File quy mô 5000, 10000 và 100000 dòng tạo cùng cách với file dòng hợp lệ: mỗi dòng theo dòng nền, cột L là `QA-AUTOTEST Quy mô N dòng` kèm số thứ tự. Chưa ghi sẵn vì chỉ dùng khi chạy case quy mô tương ứng.

File quanh mốc dung lượng 200 MB tạo bằng cách thêm nội dung vào workbook cho đến đúng số byte của case. Chưa ghi sẵn vì đơn vị 200 MB chưa được chốt.