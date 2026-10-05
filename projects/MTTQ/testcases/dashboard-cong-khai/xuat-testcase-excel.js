const fs = require("fs");
const path = require("path");
const ExcelJS = require("C:/Users/qctec/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");

const DIR = __dirname;
const BP = path.join(DIR, "blueprint_PUB-01_20261002.md");
const WB = path.join(DIR, "..", "testcase_MTTQ.xlsx");
const SHEET = "PUB-01 Dashboard công khai";
const URL = "https://ubmattran-caobang.ddns.net/";

const UC = {
  "UC-01": "Giao diện trang công khai",
  "UC-02": "Tìm và tra cứu mã",
  "UC-03": "Lọc theo năm và tháng",
  "UC-04": "Bộ lọc danh mục",
  "UC-05": "Lọc theo khoảng ngày",
  "UC-06": "Nút lọc và sắp xếp",
  "UC-07": "Danh sách và phân trang",
  "UC-08": "Xem hồ sơ công khai",
  "UC-09": "An toàn thông tin",
};

const PRE = "Chưa đăng nhập.";

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join("\n");
}
function exp(map) {
  return Object.keys(map)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => `${k}. ${map[k]}`)
    .join("\n");
}
function pend(code, why) {
  return `[PENDING ${code}] ${why} Không chấm Đạt hay Không đạt.`;
}
function open() {
  return `Mở ${URL}`;
}

function parseBlueprint(text) {
  let uc = "";
  let tag = "";
  let ctrl = "";
  const cases = [];
  for (const line of text.split(/\n/)) {
    if (/^UC-\d+\s+\d+\s+TC/.test(line)) {
      uc = line.slice(0, 5);
      continue;
    }
    const g = line.match(/^\s+\[(\w+)\]\s+(.+)$/);
    if (g) {
      tag = g[1];
      ctrl = g[2].trim();
      continue;
    }
    const c = line.match(/^\s+(PUB01_\d+)\s+(P\d)\s+(.+)$/);
    if (!c) continue;
    let rest = c[3].trim();
    let pending = "";
    const pm = rest.match(/PENDING\s+(Q-[A-Z0-9-]+)/);
    if (pm) pending = pm[1];
    rest = rest.replace(/\s+PENDING\s+Q-[A-Z0-9-]+/, "");
    const parts = rest.split(" — ");
    cases.push({
      id: c[1],
      pri: c[2],
      uc,
      tag,
      ctrl,
      stem: parts[0].trim(),
      note: (parts[1] || "").trim(),
      pending,
    });
  }
  return cases;
}

function refOf(c) {
  const bits = ["PUB-01", c.uc];
  const qc = c.note.match(/QC-[A-Z]+-\d+/);
  if (qc) bits.push(qc[0]);
  if (c.pending) bits.push(c.pending);
  return bits.join("; ");
}

function cover(stem, pending) {
  if (/31 ký tự|30 ký tự|29 ký tự|\[MAX\]|\[N\]|1 ký tự|quá dài/.test(stem)) return "Boundary";
  if (/script|SQL|OR '|404|stack|zoom|vỡ|không tồn tại|sai dạng|union|iframe|onerror/.test(stem))
    return "Negative";
  if (/ẩn danh|Từ ngày sau|giao của/.test(stem)) return "Business rule";
  if (/quản trị|đăng nhập/.test(stem)) return "Permission/Role";
  if (/F5|Back|mất mạng|đang tải/.test(stem)) return "Error handling";
  if (pending && /PAGE|SORT|COLS|STATUS|HIDDEN|FIELDS|FILE|URL|CATALOG/.test(pending))
    return "Validation";
  if (/mặc định|Để trống|Mở màn|toàn bộ đang công khai|Chọn 1|Chọn rồi/.test(stem))
    return "Happy path";
  if (/Tab|Enter|Hover|chính tả|căn|tooltip/.test(stem)) return "Positive variation";
  return "Validation";
}

function build(c) {
  const s = c.stem;
  const ctrl = c.ctrl;
  const code = ctrl === "Ô tra cứu nhanh mã" || ctrl === "Nút Tra cứu";
  const box = code
    ? "ô «Nhập mã hồ sơ (VD: 1234)»"
    : ctrl === "Ô tìm danh sách" || ctrl === "Nút Lọc"
      ? "ô «Tìm theo mã hồ sơ, nội dung, người gửi...»"
      : ctrl;
  const btn = code ? "Tra cứu" : "Lọc";
  const name = `${ctrl} — ${s}`;

  const base = {
    caseName: name,
    testData: "",
    steps: "",
    expectedResult: "",
    coverage: cover(s, c.pending),
  };

  const done = (extra) => ({ ...base, ...extra, caseName: extra.caseName || name });

  if (ctrl === "Giao diện chung") return ui(c, done);
  if (s.startsWith("Để trống → tìm")) return searchEmpty(box, btn, done);
  if (s.startsWith("Thẻ HTML/script")) return searchScript(box, btn, done);
  if (s.startsWith("Chữ, số và tiếng Việt")) return searchVn(box, btn, done);
  if (s.startsWith("Khoảng trắng đầu/cuối → trim") || s.startsWith("Khoảng trắng đầu/cuối vẫn ra đúng"))
    return searchTrim(box, btn, done);
  if (s.startsWith("Toàn khoảng trắng")) return searchSpaces(box, btn, done);
  if (s.startsWith("Chữ + ký tự đặc biệt")) return searchSpecial(box, btn, done);
  if (s.startsWith("Dán nội dung hợp lệ")) return searchPaste(box, btn, done);
  if (s.startsWith("Nhấn Enter")) return searchEnter(box, btn, done);
  if (s.startsWith("Độ dài 31")) return codeLen(box, 31, done);
  if (s.startsWith("Độ dài đúng 30")) return codeLen(box, 30, done);
  if (s.startsWith("Độ dài 29")) return codeLen(box, 29, done);
  if (s.startsWith("Nhập 1 ký tự")) return searchOne(box, btn, done);
  if (s.startsWith("Độ dài [MAX]+1") || s.startsWith("Độ dài đúng [MAX]") || s.startsWith("Độ dài [MAX]"))
    return searchMaxPending(box, s, done);
  if (s.startsWith("Từ khóa dài hơn [MAX]") || s.startsWith("Từ khóa 31"))
    return keywordMax(ctrl, box, s, done);

  if (ctrl.startsWith("Droplist ")) return droplist(c, done);
  if (ctrl.startsWith("Combobox ")) return combo(c, done);
  if (ctrl === "Từ ngày" || ctrl === "Đến ngày") return dateField(c, done);

  if (ctrl === "Nút Lọc" || ctrl === "Nút Tra cứu") return filterBtn(c, box, btn, done);
  if (ctrl === "Nút Ngày tiếp nhận") return sortBtn(done);
  if (ctrl === "Nút Xoá bộ lọc") return clearBtn(done);
  if (ctrl === "Lưới danh sách") return grid(c, done);
  if (ctrl === "Phân trang") return pager(c, done);
  if (ctrl === "Link hồ sơ") return linkCase(c, done);
  if (ctrl === "Xem chi tiết") return detail(c, done);
  if (ctrl === "An toàn thông tin") return sec(c, done);

  throw new Error("Chưa có mẫu cho: " + ctrl + " | " + s);
}

function ui(c, done) {
  const s = c.stem;
  if (s.startsWith("Mở màn")) {
    return done({
      testData: URL,
      steps: lines([open(), "Đọc tiêu đề tab và các nút trên trang"]),
      expectedResult: exp({
        2: "Tiêu đề tab chứa «Lắng nghe dân nói». Trên trang có ô tra cứu mã, nút Tra cứu, ô tìm, droplist Năm, droplist Tháng, các combobox Lĩnh vực, Địa bàn, Trạng thái, Đơn vị xử lý, Cấp giải quyết, ô Từ ngày, ô Đến ngày, nút Lọc, nút Xoá bộ lọc.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Enter khi chưa focus")) {
    return done({
      testData: "Phím Enter. Ô tìm để trống.",
      steps: lines([
        open(),
        "Bấm ra vùng trống của trang, không đứng ở ô nhập và không đứng ở nút",
        "Nhấn Enter",
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: Enter kích hoạt tìm. Danh sách tải lại theo ô tìm đang trống, không mở nhầm một nút khác.",
      }),
    });
  }
  if (s.startsWith("Enter khi đang focus")) {
    return done({
      testData: "Focus nút Lọc.",
      steps: lines([open(), "Tab đến nút Lọc", "Nhấn Enter"]),
      expectedResult: exp({
        3: "Nút Lọc chạy. Danh sách tải lại. Không kích hoạt thêm nút Tra cứu.",
      }),
    });
  }
  if (s.startsWith("Trang 404")) {
    return done({
      testData: URL + "khong-co-trang-qa",
      steps: lines([`Mở ${URL}khong-co-trang-qa`]),
      expectedResult: exp({
        1: "Trang báo không tìm thấy bằng tiếng Việt. Không hiện stack, đường dẫn máy chủ, tên bảng.",
      }),
      coverage: "Error handling",
    });
  }
  if (s.startsWith("Menu Trang chủ")) {
    return done({
      testData: "Mục Trang chủ",
      steps: lines([open(), "Nhìn mục điều hướng Trang chủ và tiêu đề tab"]),
      expectedResult: exp({
        2: "Mục Trang chủ đang được làm nổi so với mục khác. Tiêu đề tab là «Lắng nghe dân nói».",
      }),
    });
  }
  if (s.startsWith("Focus vào ô đầu tiên")) {
    return done({
      testData: "Chuỗi QA-AUTOTEST",
      steps: lines([open(), "Nhấn Tab từ đầu trang cho đến ô nhập đầu tiên", "Gõ QA-AUTOTEST"]),
      expectedResult: exp({
        3: "Ô nhận chữ QA-AUTOTEST. Chữ sửa được bằng Backspace.",
      }),
    });
  }
  if (s.startsWith("Chính tả")) {
    return done({
      testData: "Nhãn trên trang chủ",
      steps: lines([open(), "Đọc lần lượt nhãn ô và nút"]),
      expectedResult: exp({
        2: "Nhãn hiển thị đúng: Tra cứu, Lọc, Xoá bộ lọc, Từ ngày, Đến ngày, Ngày tiếp nhận. Không có câu tiếng Việt không dấu.",
      }),
    });
  }
  if (s.startsWith("Phím Tab đi")) {
    return done({
      testData: "Phím Tab",
      steps: lines([open(), "Nhấn Tab liên tiếp từ đầu trang"]),
      expectedResult: exp({
        2: "Focus đi từ trái sang phải, từ trên xuống dưới, qua ô tra cứu mã rồi tới ô tìm và các bộ lọc.",
      }),
    });
  }
  if (s.startsWith("Phím Shift+Tab")) {
    return done({
      testData: "Phím Shift+Tab",
      steps: lines([open(), "Tab tới nút Lọc", "Nhấn Shift+Tab"]),
      expectedResult: exp({
        3: "Focus lùi về control đứng ngay trước nút Lọc.",
      }),
    });
  }
  if (s.startsWith("Thu phóng")) {
    return done({
      testData: "Zoom trình duyệt 200%",
      steps: lines([open(), "Đặt zoom trình duyệt 200%"]),
      expectedResult: exp({
        2: "Ô, nút và danh sách không chồng lên nhau. Vẫn gõ được ô tìm và bấm được nút Lọc.",
      }),
      coverage: "Positive variation",
    });
  }
  if (s.startsWith("Nhãn và ô không xô")) {
    return done({
      testData: "Cửa sổ rộng 1280px",
      steps: lines([open(), "Đặt chiều ngang cửa sổ 1280px"]),
      expectedResult: exp({
        2: "Nhãn đứng cạnh đúng ô của nó. Nút Lọc và nút Xoá bộ lọc không đè lên ô ngày.",
      }),
    });
  }
  throw new Error("UI: " + s);
}

function searchEmpty(box, btn, done) {
  return done({
    testData: "Ô để trống",
    steps: lines([open(), `Để ${box} trống`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Hệ thống vẫn tải danh sách. Không báo trường bắt buộc.",
    }),
    coverage: "Happy path",
  });
}
function searchScript(box, btn, done) {
  return done({
    testData: "<script>alert(1)</script>",
    steps: lines([open(), `Gõ vào ${box} chuỗi <script>alert(1)</script>`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Không hiện hộp alert. Nếu chuỗi được hiện lại trên trang thì hiện dạng chữ đã mã hóa, không thành mã chạy.",
    }),
    coverage: "Negative",
  });
}
function searchVn(box, btn, done) {
  return done({
    caseName: `${box} — gõ «kiến nghị» có dấu rồi bấm ${btn}`,
    testData: "kiến nghị",
    steps: lines([open(), `Gõ kiến nghị vào ${box}`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Danh sách chỉ còn dòng có chữ kiến nghị, hoặc dòng có cùng cụm sau khi bỏ hoa thường. Không báo lỗi định dạng.",
    }),
    coverage: "Happy path",
  });
}
function searchTrim(box, btn, done) {
  return done({
    caseName: `${box} — gõ «  kiến nghị  » có khoảng trắng đầu cuối`,
    testData: "hai khoảng trắng + kiến nghị + hai khoảng trắng",
    steps: lines([
      open(),
      `Gõ vào ${box} đúng chuỗi: hai dấu cách, kiến nghị, hai dấu cách`,
      `Bấm ${btn}`,
    ]),
    expectedResult: exp({
      3: "Khoảng trắng đầu và cuối bị cắt trước khi tìm. Kết quả trùng với khi gõ kiến nghị không có khoảng trắng đầu cuối.",
    }),
  });
}
function searchSpaces(box, btn, done) {
  return done({
    testData: "ba dấu cách",
    steps: lines([open(), `Gõ ba dấu cách vào ${box}`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Ô chỉ có khoảng trắng được coi là chưa nhập. Danh sách giống lúc ô trống. Không báo lỗi.",
    }),
  });
}
function searchSpecial(box, btn, done) {
  return done({
    testData: "a-b_c/1",
    steps: lines([open(), `Gõ a-b_c/1 vào ${box}`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Trang không lỗi. Không hiện câu SQL hay stack.",
    }),
  });
}
function searchPaste(box, btn, done) {
  return done({
    testData: "kiến nghị",
    steps: lines([open(), "Copy chữ kiến nghị", `Dán vào ${box}`, `Bấm ${btn}`]),
    expectedResult: exp({
      4: "Ô nhận đúng chữ kiến nghị. Danh sách lọc theo chữ đó.",
    }),
  });
}
function searchEnter(box, btn, done) {
  return done({
    caseName: `${box} — gõ «kiến nghị» rồi nhấn Enter`,
    testData: "kiến nghị + phím Enter",
    steps: lines([open(), `Gõ kiến nghị vào ${box}`, "Nhấn Enter, không bấm nút"]),
    expectedResult: exp({
      3: `QC-CHUNG-13: Enter chạy tìm, cùng kết quả với bấm nút ${btn} khi ô chứa kiến nghị.`,
    }),
  });
}
function codeLen(box, n, done) {
  const value = "K" + "1".repeat(n - 1);
  const ok = n <= 30;
  return done({
    caseName: `${box} — chuỗi ${n} ký tự «${value.slice(0, 8)}…»`,
    testData: `${value} (${n} ký tự)`,
    steps: lines([open(), `Gõ vào ${box} đúng ${n} ký tự: ${value}`, "Bấm Tra cứu"]),
    expectedResult: exp({
      3: ok
        ? "Ô chấp nhận. Không báo vượt quá 30 ký tự. QC-NGAN-02."
        : "Báo lỗi có câu «không được vượt quá 30 ký tự». QC-NGAN-02.",
    }),
    coverage: "Boundary",
  });
}
function searchOne(box, btn, done) {
  return done({
    caseName: `${box} — gõ 1 ký tự «a»`,
    testData: "a",
    steps: lines([open(), `Gõ a vào ${box}`, `Bấm ${btn}`]),
    expectedResult: exp({
      3: "Không báo độ dài tối thiểu. Tìm vẫn chạy với từ khóa a.",
    }),
    coverage: "Boundary",
  });
}
function searchMaxPending(box, stem, done) {
  return done({
    testData: "Chưa có số tối đa",
    steps: lines([open(), `Đứng tại ${box}`]),
    expectedResult: exp({
      2: pend("Q-MAX", "QC-CHUNG-13 không ghi độ dài tối đa của ô tìm nội dung."),
    }),
    coverage: "Boundary",
  });
}
function keywordMax(ctrl, box, stem, done) {
  if (ctrl === "Nút Tra cứu" || stem.includes("31")) return codeLen(box, 31, done);
  return done({
    testData: "Chưa có số tối đa",
    steps: lines([open(), `Gõ một chuỗi dài vào ${box}`, "Bấm Lọc"]),
    expectedResult: exp({
      3: pend("Q-MAX", "QC-CHUNG-13 không ghi độ dài tối đa của từ khóa ô tìm nội dung."),
    }),
    coverage: "Boundary",
  });
}

function droplist(c, done) {
  const s = c.stem;
  const ctrl = c.ctrl;
  if (c.pending === "Q-DEFAULT") {
    return done({
      testData: ctrl,
      steps: lines([open(), `Đọc giá trị đang hiện của ${ctrl}`]),
      expectedResult: exp({
        2: pend("Q-DEFAULT", "QC-CHUNG-06 là mặc định của combobox danh mục. Quy chuẩn không có ô Năm và ô Tháng."),
      }),
    });
  }
  if (s.startsWith("Chọn 1 giá trị")) {
    return done({
      testData: "Mục thứ hai trong danh sách",
      steps: lines([open(), `Mở ${ctrl}`, "Chọn mục thứ hai", "Bấm ra ngoài"]),
      expectedResult: exp({
        3: "Danh sách đóng. Ô hiện đúng tên mục vừa chọn.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Chọn rồi bấm Lọc")) {
    return done({
      testData: "Mục thứ hai, rồi nút Lọc",
      steps: lines([open(), `Chọn mục thứ hai của ${ctrl}`, "Bấm Lọc"]),
      expectedResult: exp({
        3: `${ctrl} vẫn hiện mục đã chọn. Danh sách hồ sơ đổi theo mục đó so với lúc chưa chọn.`,
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Mở danh sách rồi đóng")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Mở ${ctrl}`, "Bấm ra vùng trống"]),
      expectedResult: exp({ 3: "Danh sách đóng. Giá trị ô không đổi." }),
    });
  }
  if (c.pending) return pendingLook(c, done, `Mở ${ctrl} và đọc các mục`);
  if (s.startsWith("Chọn lại giá trị khác")) {
    return done({
      testData: "Mục thứ hai, rồi mục thứ ba",
      steps: lines([open(), `Chọn mục thứ hai của ${ctrl}`, `Chọn mục thứ ba của ${ctrl}`]),
      expectedResult: exp({ 3: "Ô chỉ còn mục thứ ba. Mục thứ hai không còn được chọn." }),
    });
  }
  if (s.startsWith("Không chọn rồi bấm Lọc") || s.startsWith("Để trống rồi bấm Lọc")) {
    return done({
      testData: "Không đổi " + ctrl,
      steps: lines([open(), `Không chọn mục mới trong ${ctrl}`, "Bấm Lọc"]),
      expectedResult: exp({
        3: "Không báo bắt buộc. Danh sách vẫn tải. Ô này không có dấu *.",
      }),
    });
  }
  if (s.startsWith("Ctrl/Shift")) {
    return done({
      testData: "Ctrl+click hai mục",
      steps: lines([open(), `Mở ${ctrl}`, "Giữ Ctrl và bấm hai mục"]),
      expectedResult: exp({ 3: "Ô chỉ giữ một mục. Không thành chọn nhiều." }),
    });
  }
  if (s.startsWith("Danh sách dài")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Mở ${ctrl}`]),
      expectedResult: exp({
        2: "Nếu số mục vượt chiều cao ô thì có thanh cuộn. Trang không đứng.",
      }),
    });
  }
  if (s.startsWith("Ô bị khóa")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Bấm ${ctrl}`]),
      expectedResult: exp({
        2: "Ô này trên trang công khai không bị khóa. Danh sách vẫn mở. Không có trạng thái khóa để chấm ca «không mở được».",
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Căn lề")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Nhìn ${ctrl} và nhãn`]),
      expectedResult: exp({
        2: pend("Q-ALIGN", "Không có prototype để chấm lệch căn lề."),
      }),
    });
  }
  throw new Error("Droplist: " + s);
}

function combo(c, done) {
  const s = c.stem;
  const ctrl = c.ctrl;
  if (s.startsWith("Giá trị mặc định")) {
    return done({
      caseName: `${ctrl} — mặc định «-- Chọn --»`,
      testData: "-- Chọn --",
      steps: lines([open(), `Đọc chữ đang hiện trong ${ctrl} khi vừa mở trang`]),
      expectedResult: exp({
        2: "QC-CHUNG-06: ô hiện đúng «-- Chọn --».",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Chọn 1 giá trị")) {
    return done({
      testData: "Mục đầu tiên dưới dòng mặc định",
      steps: lines([open(), `Mở ${ctrl}`, "Chọn mục đầu tiên khác «-- Chọn --»"]),
      expectedResult: exp({
        3: "Danh sách đóng. Ô hiện đúng tên mục vừa chọn.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Ký tự")) {
    return done({
      testData: "% _ ' \" \\ < >",
      steps: lines([open(), `Mở ${ctrl}`, "Gõ vào ô tìm của combobox chuỗi % _ ' \" \\ < >"]),
      expectedResult: exp({
        3: "Trang không lỗi SQL. Không hiện tên bảng hay stack.",
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Chọn rồi bấm Lọc")) {
    return done({
      testData: "Một mục danh mục + nút Lọc",
      steps: lines([
        open(),
        `Chọn một mục khác «-- Chọn --» trong ${ctrl}`,
        "Ghi lại tên mục",
        "Bấm Lọc",
      ]),
      expectedResult: exp({
        4: "Ô vẫn hiện đúng tên đã ghi. Mỗi dòng danh sách thuộc mục đó.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Mở danh sách, có ô tìm")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Mở ${ctrl}`, "Đếm số mục"]),
      expectedResult: exp({
        3: "QC-CHUNG-06: nếu nhiều hơn 10 mục thì có ô tìm trong danh sách. Nếu không quá 10 mục thì không bắt buộc có ô tìm.",
      }),
    });
  }
  if (s.startsWith("Xóa chữ đã gõ")) {
    return done({
      testData: "Chữ a",
      steps: lines([open(), `Mở ${ctrl} và gõ a vào ô tìm`, "Xóa hết chữ a"]),
      expectedResult: exp({ 3: "Danh sách mục trở lại đủ như lúc vừa mở." }),
    });
  }
  if (s.startsWith("Để trống rồi bấm Lọc") || s.startsWith("Không chọn rồi bấm Lọc")) {
    return done({
      testData: "Giữ «-- Chọn --»",
      steps: lines([open(), `Giữ ${ctrl} ở «-- Chọn --»`, "Bấm Lọc"]),
      expectedResult: exp({
        3: "Không báo bắt buộc. Danh sách vẫn tải.",
      }),
    });
  }
  if (s.startsWith("Tìm bằng chữ thường")) {
    return done({
      testData: "Chữ thường của một mục đang có trong danh sách",
      steps: lines([
        open(),
        `Mở ${ctrl}, chép tên một mục có chữ hoa`,
        "Gõ bản chữ thường của tên đó vào ô tìm",
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: mục đó vẫn hiện. Tìm không phân biệt hoa thường.",
      }),
    });
  }
  if (s.startsWith("Tìm bằng chữ hoa")) {
    return done({
      testData: "Chữ hoa của một mục",
      steps: lines([
        open(),
        `Mở ${ctrl}`,
        "Gõ bản CHỮ HOA của một mục vào ô tìm",
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: mục đó vẫn hiện.",
      }),
    });
  }
  if (s.startsWith("Tìm không dấu")) {
    return done({
      caseName: `${ctrl} — gõ Nguyen khi danh sách có Nguyễn`,
      testData: "Nguyen",
      steps: lines([
        open(),
        `Mở ${ctrl}`,
        "Nếu có mục chứa Nguyễn thì gõ Nguyen. Nếu không có, gõ bản không dấu của một mục có dấu.",
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: mục có dấu vẫn hiện khi gõ không dấu.",
      }),
    });
  }
  if (s.startsWith("Khoảng trắng đầu/cuối khi gõ")) {
    return done({
      testData: "hai dấu cách + tên mục + hai dấu cách",
      steps: lines([
        open(),
        `Mở ${ctrl}`,
        "Gõ tên một mục, thêm hai dấu cách ở đầu và hai dấu cách ở cuối",
      ]),
      expectedResult: exp({
        3: "Khoảng trắng đầu cuối bị cắt. Mục đó vẫn hiện.",
      }),
    });
  }
  if (s.startsWith("Gõ toàn khoảng trắng")) {
    return done({
      testData: "ba dấu cách",
      steps: lines([open(), `Mở ${ctrl}`, "Gõ ba dấu cách vào ô tìm"]),
      expectedResult: exp({ 3: "Coi như không gõ. Danh sách mục hiện lại đủ." }),
    });
  }
  if (s.startsWith("Ctrl/Shift")) {
    return done({
      testData: "Ctrl+click hai mục",
      steps: lines([open(), `Mở ${ctrl}`, "Giữ Ctrl và bấm hai mục"]),
      expectedResult: exp({ 3: "Chỉ một mục được giữ." }),
    });
  }
  if (s.startsWith("Danh sách lớn")) {
    return done({
      testData: ctrl,
      steps: lines([open(), `Mở ${ctrl}`, "Cuộn đến cuối danh sách"]),
      expectedResult: exp({
        3: "Trang không treo. Danh sách cuộn được hoặc tải thêm mục.",
      }),
    });
  }
  if (c.pending) return pendingLook(c, done, `Mở ${ctrl}`);
  throw new Error("Combo: " + s);
}

function dateField(c, done) {
  const field = c.ctrl;
  const other = field === "Từ ngày" ? "Đến ngày" : "Từ ngày";
  const s = c.stem;
  if (c.pending === "Q-DATEDEF") {
    return done({
      testData: field,
      steps: lines([open(), `Đọc ${field} lúc vừa mở trang`]),
      expectedResult: exp({
        2: pend("Q-DATEDEF", "QC-CHUNG-01 không nói ô ngày để trống hay sẵn ngày hiện tại."),
      }),
    });
  }
  if (s.startsWith("Chọn ngày trên lịch")) {
    return done({
      caseName: `${field} — chọn 15/01/2026 trên lịch`,
      testData: "15/01/2026",
      steps: lines([open(), `Mở lịch ${field}`, "Chọn ngày 15 tháng 1 năm 2026"]),
      expectedResult: exp({
        3: "Lịch đóng. Ô hiện 15/01/2026. QC-CHUNG-01.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Để trống rồi bấm Lọc")) {
    return done({
      testData: field + " trống",
      steps: lines([open(), `Xóa ${field} nếu đang có chữ`, "Bấm Lọc"]),
      expectedResult: exp({ 3: "Không báo bắt buộc. Danh sách vẫn tải." }),
    });
  }
  if (s.startsWith("Gõ sai dạng")) {
    return done({
      caseName: `${field} — gõ 2026-01-31`,
      testData: "2026-01-31",
      steps: lines([open(), `Gõ 2026-01-31 vào ${field}`, "Bấm ra ngoài", "Bấm Lọc"]),
      expectedResult: exp({
        3: `Báo «${field} không đúng định dạng». Chữ 2026-01-31 không bị xóa im lặng. QC-CHUNG-01.`,
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Gõ ngày không tồn tại")) {
    return done({
      caseName: `${field} — gõ 31/04/2026 và 29/02/2023`,
      testData: "31/04/2026 ; 29/02/2023",
      steps: lines([
        open(),
        `Gõ 31/04/2026 vào ${field} rồi bấm Lọc`,
        "Xóa ô",
        "Gõ 29/02/2023 vào cùng ô rồi bấm Lọc",
      ]),
      expectedResult: exp({
        2: `Báo «${field} không đúng định dạng».`,
        4: `Báo «${field} không đúng định dạng». 2023 không phải năm nhuận.`,
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Gõ ngày hợp lệ")) {
    return done({
      caseName: `${field} — gõ 31/01/2026, 29/02/1980, 30/04/2026`,
      testData: "31/01/2026 ; 29/02/1980 ; 30/04/2026",
      steps: lines([
        open(),
        `Gõ lần lượt 31/01/2026, rồi 29/02/1980, rồi 30/04/2026 vào ${field}`,
      ]),
      expectedResult: exp({
        2: "Mỗi lần ô nhận đúng ngày vừa gõ, dạng dd/MM/yyyy. Không báo lỗi. 1980 là năm nhuận.",
      }),
    });
  }
  if (s.startsWith("Chỉ điền một đầu")) {
    return done({
      testData: field + " = 01/01/2026, ô kia trống",
      steps: lines([open(), `Gõ 01/01/2026 vào ${field}`, `Để ${other} trống`, "Bấm Lọc"]),
      expectedResult: exp({
        4: "[PENDING] QC-CHUNG-01 không nói danh sách lọc thế nào khi chỉ có một trong hai ô ngày. Không chấm Đạt hay Không đạt.",
      }),
    });
  }
  if (s.startsWith("Từ ngày sau Đến ngày")) {
    return done({
      caseName: "Từ ngày 31/01/2026, Đến ngày 01/01/2026",
      testData: "31/01/2026 và 01/01/2026",
      steps: lines([
        open(),
        "Gõ 31/01/2026 vào Từ ngày",
        "Gõ 01/01/2026 vào Đến ngày",
        "Bấm Lọc",
      ]),
      expectedResult: exp({
        4: "Báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu». QC-CHUNG-01.",
      }),
      coverage: "Business rule",
    });
  }
  if (s.startsWith("Placeholder")) {
    return done({
      testData: "dd/MM/yyyy",
      steps: lines([open(), `Đọc chữ gợi ý trong ${field} khi ô trống`]),
      expectedResult: exp({
        2: "Chữ gợi ý thể hiện dạng dd/MM/yyyy. Chữ gợi ý không thay cho nhãn ô.",
      }),
    });
  }
  if (c.pending === "Q-TODAY") {
    return done({
      testData: field + " trống",
      steps: lines([open(), `Xóa ${field}`, "Mở lịch"]),
      expectedResult: exp({
        3: pend("Q-TODAY", "QC-CHUNG-02 ghi múi GMT+7 cho ngày giờ. Quy chuẩn không nói lịch ngày lấy theo máy người dùng hay máy chủ."),
      }),
    });
  }
  if (s.startsWith("Mở lịch khi ô đã có ngày")) {
    return done({
      caseName: `${field} — mở lịch khi ô đang là 15/01/2026`,
      testData: "15/01/2026",
      steps: lines([open(), `Gõ 15/01/2026 vào ${field}`, "Mở lịch"]),
      expectedResult: exp({ 3: "Lịch đứng ở tháng 1 năm 2026, ngày 15 đang được chọn." }),
    });
  }
  if (s.startsWith("Đổi tháng")) {
    return done({
      testData: "Tháng 3 năm 2024",
      steps: lines([open(), `Mở lịch ${field}`, "Đổi sang tháng 3", "Đổi sang năm 2024"]),
      expectedResult: exp({ 4: "Lịch hiện tháng 3 năm 2024." }),
    });
  }
  if (s.startsWith("29/2 năm nhuận")) {
    return done({
      caseName: `${field} — 29/02/2024 hợp lệ, 29/02/2023 lỗi`,
      testData: "29/02/2024 ; 29/02/2023",
      steps: lines([
        open(),
        `Gõ 29/02/2024 vào ${field}`,
        "Xóa và gõ 29/02/2023",
      ]),
      expectedResult: exp({
        2: "Ô nhận 29/02/2024.",
        3: `Báo «${field} không đúng định dạng».`,
      }),
      coverage: "Boundary",
    });
  }
  if (c.pending === "Q-YEAR") {
    return done({
      testData: "01/01/1800 và 01/01/2200",
      steps: lines([open(), `Gõ 01/01/1800 vào ${field}`, "Bấm Lọc"]),
      expectedResult: exp({
        3: pend("Q-YEAR", "Quy chuẩn không ghi năm nhỏ nhất và năm lớn nhất."),
      }),
      coverage: "Boundary",
    });
  }
  if (c.pending === "Q-INCLUSIVE") {
    return done({
      caseName: "Từ ngày và Đến ngày cùng 15/01/2026",
      testData: "15/01/2026 ở cả hai ô",
      steps: lines([
        open(),
        "Gõ 15/01/2026 vào Từ ngày",
        "Gõ 15/01/2026 vào Đến ngày",
        "Bấm Lọc",
      ]),
      expectedResult: exp({
        4: "Không báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu», vì hai ngày bằng nhau vẫn hợp lệ. QC-CHUNG-01. [PENDING Q-INCLUSIVE] Quy chuẩn không nói hồ sơ trong ngày 15/01/2026 được tính đến hết ngày hay không.",
      }),
      coverage: "Business rule",
    });
  }
  if (s.startsWith("Đóng lịch")) {
    return done({
      testData: "Esc",
      steps: lines([open(), `Mở lịch ${field}`, "Nhấn Esc"]),
      expectedResult: exp({ 3: "Lịch đóng." }),
    });
  }
  if (s.startsWith("Ngày hiện trên danh sách")) {
    return done({
      testData: "Cột ngày trên danh sách",
      steps: lines([open(), "Đọc các ngày trên danh sách hồ sơ"]),
      expectedResult: exp({
        2: "Mọi ngày có giá trị đúng dạng dd/MM/yyyy, ví dụ 02/10/2026. QC-CHUNG-01.",
      }),
    });
  }
  throw new Error("Ngày: " + s);
}

function filterBtn(c, box, btn, done) {
  const s = c.stem;
  if (s.startsWith("Mọi lọc mặc định")) {
    return done({
      testData: "Ô tìm trống, bộ lọc để mặc định",
      steps: lines([open(), "Không chọn thêm bộ lọc", `Bấm ${btn}`]),
      expectedResult: exp({
        3: "Danh sách tải. Nút không báo lỗi.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Lọc từng tiêu chí")) {
    return done({
      testData: "Một mục combobox Lĩnh vực",
      steps: lines([open(), "Chọn một mục trong Lĩnh vực", `Bấm ${btn}`]),
      expectedResult: exp({
        3: "Ô Lĩnh vực vẫn hiện mục đã chọn sau khi bấm.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Ký tự đặc biệt")) {
    return done({
      testData: "% _ ' \" < >",
      steps: lines([open(), `Gõ % _ ' " < > vào ${box}`, `Bấm ${btn}`]),
      expectedResult: exp({ 3: "Trang không lỗi SQL. Không hiện tên bảng." }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Chuỗi ' OR")) {
    return done({
      caseName: `${btn} — từ khóa ' OR '1'='1`,
      testData: "' OR '1'='1",
      steps: lines([open(), `Gõ ' OR '1'='1 vào ${box}`, "Đếm số dòng đang có", `Bấm ${btn}`]),
      expectedResult: exp({
        4: "Số dòng không nhảy thành toàn bộ hồ sơ của hệ thống. Không hiện lỗi SQL.",
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Script trong từ khóa")) {
    return done({
      testData: "<script>alert(1)</script>",
      steps: lines([open(), `Gõ <script>alert(1)</script> vào ${box}`, `Bấm ${btn}`]),
      expectedResult: exp({ 3: "Không hiện alert. Chuỗi không chạy như mã." }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Nút hiện đúng nhãn")) {
    return done({
      testData: btn,
      steps: lines([open(), "Nhìn hàng nút lọc"]),
      expectedResult: exp({
        2: `Có nút chữ «${btn}». Nút «Xoá bộ lọc» đứng cạnh nút Lọc.`,
      }),
    });
  }
  if (s.startsWith("Nhiều tiêu chí")) {
    return done({
      testData: "Một lĩnh vực và một địa bàn",
      steps: lines([
        open(),
        "Chọn một mục Lĩnh vực",
        "Chọn một mục Địa bàn",
        `Bấm ${btn}`,
      ]),
      expectedResult: exp({
        4: "Mỗi dòng còn lại vừa thuộc lĩnh vực đã chọn vừa thuộc địa bàn đã chọn.",
      }),
      coverage: "Business rule",
    });
  }
  if (c.pending === "Q-EMPTY") {
    return done({
      testData: "QA-AUTOTEST-KHONG-CO",
      steps: lines([open(), `Gõ QA-AUTOTEST-KHONG-CO vào ${box}`, `Bấm ${btn}`]),
      expectedResult: exp({
        3: pend("Q-EMPTY", "Quy chuẩn không có câu báo khi tìm không ra hồ sơ."),
      }),
    });
  }
  if (c.pending) return pendingLook(c, done, `Bấm ${btn}`);
  if (s.startsWith("Sau khi lọc rồi sắp xếp")) {
    return done({
      testData: "kiến nghị",
      steps: lines([
        open(),
        `Gõ kiến nghị vào ${box}`,
        `Bấm ${btn}`,
        "Bấm Ngày tiếp nhận",
      ]),
      expectedResult: exp({
        4: "Các dòng còn lại vẫn chứa kiến nghị. Thứ tự ngày đổi so với trước khi bấm Ngày tiếp nhận.",
      }),
    });
  }
  if (s.startsWith("Back sau khi xem")) {
    return done({
      testData: "kiến nghị",
      steps: lines([
        open(),
        `Gõ kiến nghị vào ${box} và bấm ${btn}`,
        "Bấm Xem chi tiết của dòng đầu",
        "Bấm nút quay lại của trình duyệt",
      ]),
      expectedResult: exp({
        4: `${box} vẫn còn chữ kiến nghị. Danh sách vẫn là kết quả vừa lọc.`,
      }),
      coverage: "Error handling",
    });
  }
  if (s.startsWith("Hoa và thường")) {
    return done({
      caseName: `${btn} — «KIẾN NGHỊ» và «kiến nghị»`,
      testData: "KIẾN NGHỊ ; kiến nghị",
      steps: lines([
        open(),
        `Gõ KIẾN NGHỊ vào ${box} và bấm ${btn}. Ghi các mã hồ sơ.`,
        `Gõ kiến nghị vào ${box} và bấm ${btn}.`,
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: hai lần ra cùng tập mã hồ sơ.",
      }),
    });
  }
  if (s.startsWith("Có dấu và không dấu")) {
    return done({
      caseName: `${btn} — «kien nghi» và «kiến nghị»`,
      testData: "kien nghi ; kiến nghị",
      steps: lines([
        open(),
        `Gõ kien nghi vào ${box} và bấm ${btn}. Ghi các mã hồ sơ.`,
        `Gõ kiến nghị vào ${box} và bấm ${btn}.`,
      ]),
      expectedResult: exp({
        3: "QC-CHUNG-13: gõ không dấu vẫn ra các hồ sơ của từ có dấu.",
      }),
    });
  }
  if (s.startsWith("Bấm liên tiếp không gửi chồng")) {
    return done({
      testData: "kiến nghị",
      steps: lines([open(), `Gõ kiến nghị vào ${box}`, `Bấm ${btn} năm lần liên tiếp`]),
      expectedResult: exp({
        3: "Danh sách chỉ còn một bộ kết quả. Không có năm bản sao của cùng một dòng.",
      }),
    });
  }
  if (s.startsWith("Bấm Lọc hai lần") || s.startsWith("Bấm Tra cứu hai lần")) {
    return done({
      testData: "kiến nghị",
      steps: lines([open(), `Gõ kiến nghị vào ${box}`, `Bấm ${btn}`, `Bấm ${btn} lần nữa`]),
      expectedResult: exp({
        4: "Số dòng không tăng gấp đôi so với lần bấm đầu.",
      }),
    });
  }
  throw new Error("Nút: " + c.ctrl + " | " + s);
}

function sortBtn(done) {
  return done({
    testData: "Nút Ngày tiếp nhận",
    steps: lines([open(), "Đọc ngày của dòng đầu", "Bấm Ngày tiếp nhận"]),
    expectedResult: exp({
      3: pend("Q-SORT", "Quy chuẩn không nói thứ tự ngày mặc định và chiều đổi khi bấm."),
    }),
  });
}
function clearBtn(done) {
  return done({
    testData: "Ô tìm = kiến nghị, một mục Lĩnh vực",
    steps: lines([
      open(),
      "Gõ kiến nghị vào ô tìm",
      "Chọn một mục Lĩnh vực",
      "Bấm Lọc",
      "Bấm Xoá bộ lọc",
    ]),
    expectedResult: exp({
      5: "Ô tìm về trống. Lĩnh vực về giá trị mặc định. Danh sách không còn thu theo kiến nghị.",
    }),
    coverage: "Happy path",
  });
}

function grid(c, done) {
  const s = c.stem;
  if (c.pending) {
    const step =
      s.startsWith("Tìm không ra")
        ? lines([open(), "Gõ QA-AUTOTEST-KHONG-CO vào ô tìm", "Bấm Lọc"])
        : lines([open(), "Nhìn danh sách hồ sơ"]);
    return done({
      testData: c.pending,
      steps: step,
      expectedResult: exp({
        [s.startsWith("Tìm không ra") ? 3 : 2]: pend(
          c.pending,
          "Quy chuẩn không chốt nội dung này của danh sách."
        ),
      }),
    });
  }
  if (s.startsWith("Tải danh sách khớp")) {
    return done({
      testData: "Danh sách trên trang",
      steps: lines([
        open(),
        "Đếm số dòng đang thấy và đọc mã dòng đầu",
        "Đối chiếu với dữ liệu trang vừa trả về cho chính danh sách đó",
      ]),
      expectedResult: exp({
        3: "Mã hồ sơ và số dòng trên màn trùng dữ liệu trang vừa tải. Không lấy số từ nguồn khác.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Bấm mã hồ sơ")) {
    return done({
      testData: "Mã dòng đầu danh sách",
      steps: lines([open(), "Ghi mã dòng đầu", "Bấm mã đó hoặc Xem chi tiết"]),
      expectedResult: exp({
        3: "Màn chi tiết hiện đúng mã vừa ghi.",
      }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Dòng có ký tự đặc biệt")) {
    return done({
      testData: "Dòng có dấu nháy hoặc dấu < nếu danh sách đang có",
      steps: lines([open(), "Tìm một dòng có ký tự ' hoặc < trong nội dung đang hiện"]),
      expectedResult: exp({
        2: "Dòng đó vẫn nằm trong lưới. Các cột không chồng. Ký tự hiện thành chữ, không chạy mã.",
      }),
      coverage: "Negative",
    });
  }
  if (s.startsWith("Sắp xếp kèm bộ lọc")) {
    return done({
      testData: "kiến nghị",
      steps: lines([
        open(),
        "Gõ kiến nghị và bấm Lọc",
        "Bấm Ngày tiếp nhận",
      ]),
      expectedResult: exp({
        3: "Các dòng còn lại vẫn khớp kiến nghị sau khi bấm sắp xếp.",
      }),
    });
  }
  if (s.startsWith("Cột ngày đúng dạng")) {
    return done({
      testData: "Cột ngày",
      steps: lines([open(), "Đọc từng ngày trên trang danh sách"]),
      expectedResult: exp({
        2: "Ngày có giá trị đúng dd/MM/yyyy. QC-CHUNG-01.",
      }),
    });
  }
  if (s.startsWith("Sắp xếp cột có giá trị trống")) {
    return done({
      testData: "Cột có ô trống nếu danh sách đang có",
      steps: lines([open(), "Bấm tiêu đề một cột có ít nhất một ô trống"]),
      expectedResult: exp({
        2: "Danh sách đổi thứ tự hoặc giữ thứ tự ổn định. Trang không lỗi. Ô trống vẫn trống.",
      }),
    });
  }
  if (s.startsWith("Sắp xếp chữ có dấu")) {
    return done({
      testData: "Cột chữ tiếng Việt",
      steps: lines([open(), "Bấm tiêu đề cột có chữ tiếng Việt"]),
      expectedResult: exp({
        2: "Thứ tự tiếng Việt có dấu không vỡ thành lỗi. Dòng không mất chữ.",
      }),
    });
  }
  if (s.startsWith("Chưa có dữ liệu")) {
    return done({
      testData: "QA-AUTOTEST-KHONG-CO",
      steps: lines([open(), "Gõ QA-AUTOTEST-KHONG-CO và bấm Lọc"]),
      expectedResult: exp({
        2: "Danh sách không có dòng hồ sơ. Nút Lọc và nút Xoá bộ lọc vẫn bấm được.",
      }),
    });
  }
  if (s.startsWith("Mất mạng")) {
    return done({
      testData: "kiến nghị",
      steps: lines([
        open(),
        "Gõ kiến nghị vào ô tìm",
        "Tắt mạng của máy",
        "Bấm Lọc",
      ]),
      expectedResult: exp({
        4: "Có báo không tải được. Ô tìm vẫn còn chữ kiến nghị. Bật lại mạng sau khi xem xong.",
      }),
      coverage: "Error handling",
    });
  }
  if (s.startsWith("Đang tải")) {
    return done({
      testData: "Nút Lọc",
      steps: lines([open(), "Bấm Lọc", "Trong lúc danh sách đang tải, bấm Lọc thêm một lần"]),
      expectedResult: exp({
        2: "Có chỉ báo đang tải.",
        3: "Không nhân đôi dòng khi tải xong.",
      }),
    });
  }
  if (s.startsWith("Căn chữ")) {
    return done({
      testData: "Hàng tiêu đề danh sách",
      steps: lines([open(), "Nhìn hàng tiêu đề và một dòng dữ liệu"]),
      expectedResult: exp({
        2: "Tiêu đề cột và dữ liệu cùng một cột không lệch sang cột bên cạnh.",
      }),
    });
  }
  throw new Error("Lưới: " + s);
}

function pager(c, done) {
  return done({
    testData: c.stem,
    steps: lines([open(), "Tìm thanh chuyển trang trên danh sách"]),
    expectedResult: exp({
      2: pend(c.pending || "Q-PAGE", "Quy chuẩn không ghi số dòng mỗi trang."),
    }),
    coverage: "Boundary",
  });
}

function linkCase(c, done) {
  const s = c.stem;
  if (s.startsWith("Bấm mã")) {
    return done({
      testData: "Mã dòng đầu",
      steps: lines([open(), "Ghi mã dòng đầu", "Bấm vào mã đó"]),
      expectedResult: exp({ 3: "Trang mở đúng hồ sơ có mã vừa ghi." }),
      coverage: "Happy path",
    });
  }
  if (s.startsWith("Link hồ sơ không còn")) {
    return done({
      testData: URL + "khong-co-ho-so-qa",
      steps: lines([`Mở ${URL}khong-co-ho-so-qa`]),
      expectedResult: exp({
        1: "Trang báo không thấy hồ sơ bằng tiếng Việt. Không hiện dữ liệu nội bộ, stack, tên bảng.",
      }),
      coverage: "Negative",
    });
  }
  if (c.pending) {
    return done({
      testData: "Mã dòng đầu",
      steps: lines([open(), "Chuột phải vào mã dòng đầu"]),
      expectedResult: exp({
        2: pend(c.pending, "Quy chuẩn không nói link mở tab mới hay cùng tab."),
      }),
    });
  }
  if (s.startsWith("Hover")) {
    return done({
      testData: "Mã dòng đầu",
      steps: lines([open(), "Đưa chuột lên mã dòng đầu", "Tab tới mã đó và nhấn Enter"]),
      expectedResult: exp({
        2: "Có dấu hiệu link bấm được.",
        3: "Enter mở đúng hồ sơ của mã đó.",
      }),
    });
  }
  throw new Error("Link: " + s);
}

function detail(c, done) {
  const s = c.stem;
  if (c.pending && c.pending !== "Q-INCLUSIVE") {
    return done({
      testData: s,
      steps: lines([open(), "Mở chi tiết dòng đầu"]),
      expectedResult: exp({
        2: pend(c.pending, "Quy chuẩn không liệt kê trường, tệp hay hồ sơ được hiện trên trang công khai."),
      }),
    });
  }
  if (s.includes("người gửi là")) {
    return done({
      caseName: "Chi tiết hồ sơ ẩn danh — người gửi là «Ẩn danh»",
      testData: "Một hồ sơ đang hiện người gửi «Ẩn danh»",
      steps: lines([open(), "Tìm dòng có người gửi Ẩn danh", "Mở chi tiết"]),
      expectedResult: exp({
        3: "Chỗ người gửi hiện đúng chữ «Ẩn danh».",
      }),
      coverage: "Business rule",
    });
  }
  if (s.includes("số điện thoại")) {
    return done({
      caseName: "Chi tiết hồ sơ ẩn danh — không hiện số điện thoại và email",
      testData: "Hồ sơ người gửi «Ẩn danh»",
      steps: lines([open(), "Mở chi tiết một hồ sơ Ẩn danh", "Tìm số điện thoại và email trên trang"]),
      expectedResult: exp({
        3: "Trang không hiện số điện thoại và không hiện email của người gửi.",
      }),
      coverage: "Business rule",
    });
  }
  if (s.startsWith("Quay lại")) {
    return done({
      testData: "Mã dòng đầu",
      steps: lines([open(), "Ghi mã dòng đầu", "Mở chi tiết", "Quay lại danh sách"]),
      expectedResult: exp({ 4: "Danh sách hiện lại và vẫn có mã vừa mở." }),
    });
  }
  if (s.startsWith("F5")) {
    return done({
      testData: "URL chi tiết đang mở",
      steps: lines([open(), "Mở chi tiết dòng đầu", "Ghi mã", "Nhấn F5"]),
      expectedResult: exp({ 4: "Sau khi tải lại, trang vẫn là hồ sơ đúng mã đã ghi." }),
      coverage: "Error handling",
    });
  }
  if (s.startsWith("Mở thẳng URL")) {
    return done({
      testData: "URL chi tiết copy từ thanh địa chỉ",
      steps: lines([
        open(),
        "Mở chi tiết dòng đầu",
        "Copy URL",
        "Đóng tab và dán URL vào tab mới",
      ]),
      expectedResult: exp({ 4: "Tab mới mở đúng hồ sơ đó, không bắt đăng nhập." }),
    });
  }
  if (s.startsWith("Nội dung dài")) {
    return done({
      testData: "Hồ sơ có đoạn nội dung dài trên danh sách",
      steps: lines([open(), "Mở chi tiết một hồ sơ có nội dung dài"]),
      expectedResult: exp({
        2: "Chữ nằm trong khung trang. Không tràn đè lên menu.",
      }),
    });
  }
  if (s.startsWith("Ngày trống")) {
    return done({
      testData: "Các ô ngày trên màn chi tiết",
      steps: lines([open(), "Mở chi tiết dòng đầu", "Đọc các ngày"]),
      expectedResult: exp({
        3: "Ngày có giá trị đúng dạng dd/MM/yyyy. QC-CHUNG-01.",
      }),
    });
  }
  throw new Error("Chi tiết: " + s);
}

function sec(c, done) {
  const s = c.stem;
  const payloads = {
    "Ô tìm: script": "<script>alert(1)</script>",
    "URL có script": URL + "?q=<script>alert(1)</script>",
    "Ảnh onerror": '<img src=x onerror=alert(1)> <iframe src="javascript:alert(1)">',
    "Giá trị tìm hiện lại": "<script>alert(1)</script>",
    "OR '1'='1": "' OR '1'='1",
    "union select": "' UNION SELECT 1,2,3--",
    "Dấu nháy đơn": "O'Brien",
    "URL quản trị": URL + "admin",
    "percent trong ô": "%3Cscript%3Ealert(1)%3C/script%3E",
    "percent trên URL": URL + "?q=%3Cscript%3Ealert(1)%3C/script%3E",
    "Nhiều thẻ script": "<scr<script>ipt>alert(1)</script>",
    "Thoát thuộc tính": "\" onmouseover=\"alert(1)",
    "Cặp AND": "kiến nghị' AND '1'='1    và    kiến nghị' AND '1'='2",
    "Lỗi tải": "tắt mạng rồi bấm Lọc",
  };
  const key = Object.keys(payloads).find((k) => s.includes(k.replace("Ô tìm: ", "")) || s.startsWith(k));
  const data = payloads[key] || s;
  if (s.startsWith("Gõ URL quản trị")) {
    return done({
      testData: URL + "admin",
      steps: lines([`Mở ${URL}admin khi chưa đăng nhập`]),
      expectedResult: exp({
        1: "Không vào màn dữ liệu nội bộ của cán bộ. Không hiện danh sách hồ sơ chưa công khai.",
      }),
      coverage: "Permission/Role",
    });
  }
  if (s.startsWith("Lỗi tải")) {
    return done({
      testData: "Tắt mạng",
      steps: lines([open(), "Tắt mạng", "Bấm Lọc", "Bật lại mạng"]),
      expectedResult: exp({
        3: "Câu báo không chứa đường dẫn máy chủ, tên bảng, stack.",
      }),
      coverage: "Error handling",
    });
  }
  if (s.startsWith("Cặp AND")) {
    return done({
      testData: "kiến nghị' AND '1'='1 ; kiến nghị' AND '1'='2",
      steps: lines([
        open(),
        "Gõ kiến nghị' AND '1'='1 vào ô tìm, bấm Lọc, ghi các mã",
        "Gõ kiến nghị' AND '1'='2 vào ô tìm, bấm Lọc, ghi các mã",
      ]),
      expectedResult: exp({
        3: "Hai lần cho cùng một tập mã. Không lần nào trả về mọi hồ sơ.",
      }),
      coverage: "Negative",
    });
  }
  return done({
    caseName: `An toàn — ${s}`,
    testData: data,
    steps: lines([
      s.includes("URL") ? `Mở ${data}` : open(),
      s.includes("URL") ? "Đọc trang" : `Gõ vào ô tìm: ${data}`,
      s.includes("URL") ? "Kiểm tra không có hộp alert" : "Bấm Lọc",
    ]),
    expectedResult: exp({
      3: "Không hiện alert. Không lộ bảng khác. Nếu chuỗi hiện trên trang thì là chữ, không phải mã chạy.",
    }),
    coverage: "Negative",
  });
}

function pendingLook(c, done, step) {
  const why = {
    "Q-CATALOG": "Quy chuẩn không liệt kê danh mục Lĩnh vực, Địa bàn, Trạng thái, Đơn vị, Cấp, Năm, Tháng.",
    "Q-ORDER": "Quy chuẩn không nói thứ tự mục trong droplist Năm và Tháng.",
    "Q-KEY": "Quy chuẩn không bắt buộc thao tác droplist bằng bàn phím.",
    "Q-F5": "Quy chuẩn không nói F5 có giữ bộ lọc không.",
    "Q-INACTIVE": "Quy chuẩn không nói mục đã ngừng còn hiện trong bộ lọc không.",
    "Q-TOOLTIP": "Quy chuẩn không nói có tooltip khi giá trị dài.",
    "Q-ALIGN": "Không có prototype để chấm căn lề.",
    "Q-CONTAINS": "QC-CHUNG-06 chỉ nói có ô tìm khi quá 10 mục, không nói chứa chuỗi hay bắt đầu bằng.",
    "Q-EMPTYLIST": "Quy chuẩn không có câu khi gõ không có trong combobox.",
    "Q-CLEAR": "Quy chuẩn không nói combobox có cho xóa về trống không.",
    "Q-BLUR": "Quy chuẩn không nói chữ gõ dở bị xóa hay giữ khi bấm ra ngoài.",
    "Q-PARTIAL": "Quy chuẩn không nói chữ gõ dở có bị lấy làm giá trị lọc không.",
    "Q-MAX": "QC-CHUNG-13 không ghi độ dài tối đa của ô gõ trong combobox.",
    "Q-PAGE": "Quy chuẩn không ghi số dòng mỗi trang.",
    "Q-URL": "Quy chuẩn không nói URL có giữ tham số lọc không.",
    "Q-EMPTY": "Quy chuẩn không có câu khi không có kết quả.",
    "Q-SORT": "Quy chuẩn không nói thứ tự sắp xếp.",
    "Q-COLS": "Quy chuẩn không liệt kê cột danh sách.",
    "Q-STATUS": "QC-CHUNG-10 nói màu trạng thái ghi ở danh mục hoặc ở màn hình. Màn này chưa ghi bảng màu.",
    "Q-EMPTYCELL": "Quy chuẩn không nói ô đơn vị trống hiện ký hiệu gì.",
    "Q-ELLIPSIS": "Quy chuẩn không nói cắt sau bao nhiêu ký tự.",
    "Q-STT": "Quy chuẩn không nói số thứ tự sang trang sau đếm thế nào.",
    "Q-TOTAL": "Quy chuẩn không nói có hiện tổng số hồ sơ không.",
    "Q-NEWTAB": "Quy chuẩn không nói link mở tab mới hay cùng tab.",
    "Q-FIELDS": "Quy chuẩn không liệt kê trường trên màn chi tiết công khai.",
    "Q-FILE": "QC-CHUNG-11 nói tệp đính kèm của màn nhập. Không nói trang công khai có cho tải tệp không.",
    "Q-HIDDEN": "Quy chuẩn không nói hồ sơ nào được hiện trên trang chủ.",
  };
  return done({
    testData: c.pending,
    steps: lines([open(), step]),
    expectedResult: exp({
      2: pend(c.pending, why[c.pending] || "Quy chuẩn không có câu chốt."),
    }),
  });
}

function toRows(cases) {
  return cases.map((c) => {
    const built = build(c);
    return {
      group: `${c.uc} ${UC[c.uc]} › [${c.tag}] ${c.ctrl}`,
      id: c.id,
      ref: refOf(c),
      caseName: built.caseName,
      priority: c.pri,
      prerequisites: PRE,
      testData: built.testData,
      steps: built.steps,
      expectedResult: built.expectedResult,
      technique: c.tag,
      coverage: built.coverage,
      pending: c.pending,
    };
  });
}

async function writeWorkbook(rows) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(WB);
  const old = wb.getWorksheet(SHEET);
  if (old) wb.removeWorksheet(old.id);

  const ws = wb.addWorksheet(SHEET);
  const headers = [
    "ID",
    "Requirement / Rule Ref",
    "Tên Test Case (scenario)",
    "Độ ưu tiên",
    "Điều kiện tiên quyết",
    "Test Data",
    "Các bước thực hiện",
    "Kết quả mong đợi",
    "Kỹ thuật",
    "Coverage Category",
    "Kết quả Dev",
  ];
  const widths = [20, 28, 55, 12, 22, 40, 55, 55, 12, 22, 14];
  ws.columns = headers.map((header, i) => ({ header, key: "c" + i, width: widths[i] }));
  const header = ws.getRow(1);
  header.height = 22;
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E79" } };
  ws.views = [{ state: "frozen", ySplit: 1 }];

  let current = "";
  for (const tc of rows) {
    if (tc.group !== current) {
      current = tc.group;
      const g = ws.addRow([tc.group]);
      ws.mergeCells(g.number, 1, g.number, 11);
      g.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } };
      g.getCell(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      g.height = 20;
    }
    const r = ws.addRow([
      tc.id,
      tc.ref,
      tc.caseName,
      tc.priority,
      tc.prerequisites,
      tc.testData,
      tc.steps,
      tc.expectedResult,
      tc.technique,
      tc.coverage,
      "",
    ]);
    r.alignment = { wrapText: true, vertical: "top" };
    const n = Math.max(tc.steps.split("\n").length, tc.expectedResult.split("\n").length, 2);
    r.height = Math.min(90, 16 * n);
    r.getCell(11).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"Passed,Failed,Blocked,Not test"'],
    };
  }

  const ov = wb.getWorksheet("Tổng quan");
  const q = `'${SHEET}'`;
  const exists = ov.getColumn(1).values.some((v) => v === SHEET);
  if (!exists) {
    ov.spliceRows(5, 0, []);
    const row = ov.getRow(5);
    row.getCell(1).value = SHEET;
    row.getCell(2).value = { formula: `COUNTIF(${q}!A2:A2000,"*_*")` };
    row.getCell(3).value = { formula: `COUNTIF(${q}!K2:K2000,"Passed")` };
    row.getCell(4).value = { formula: `COUNTIF(${q}!K2:K2000,"Failed")` };
    row.getCell(5).value = { formula: `COUNTIF(${q}!K2:K2000,"Blocked")` };
    row.getCell(6).value = { formula: "B5-C5-D5-E5" };
    row.getCell(7).value = { formula: "IF(B5=0,0,C5/B5)" };
    row.getCell(8).value = {
      formula: `IF(COUNTIF(Report!D2:D2000,A5)=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A5))`,
    };
  }

  await wb.xlsx.writeFile(WB);
}

function writeSide(rows) {
  const pri = {};
  const cov = {};
  let pending = 0;
  for (const r of rows) {
    pri[r.priority] = (pri[r.priority] || 0) + 1;
    cov[r.coverage] = (cov[r.coverage] || 0) + 1;
    if (r.expectedResult.includes("[PENDING")) pending += 1;
  }
  const charter = `# Charter ET-01 — Dashboard công khai

Khám phá: chọn lần lượt Năm, Tháng, Lĩnh vực, Địa bàn, Trạng thái, Đơn vị xử lý, Cấp giải quyết, Từ ngày, Đến ngày, gõ ô tìm, bấm Lọc, mở chi tiết, quay lại.
Bằng: trang ${URL}, chưa đăng nhập.
Để phát hiện: bộ lọc mất sau khi xem chi tiết, danh sách không đổi khi đổi bộ lọc, chữ lỗi, nút bị che.
Timebox: 25 phút.
Không đụng: tin tức, đăng nhập cán bộ, gửi kiến nghị, lane bảo mật có payload.

## Phiếu phiên

| Mục | Ghi |
|---|---|
| Người chạy | |
| Thời điểm | |
| Việc đã làm | |
| Lỗi thấy | |
| Câu chưa chốt | |
`;
  fs.writeFileSync(path.join(DIR, "charters_PUB-01_20261002.md"), charter);

  const byQ = {};
  for (const r of rows) {
    const ids = r.expectedResult.match(/\[PENDING(?:\s+(Q-[A-Z0-9-]+))?/g) || [];
    for (const raw of ids) {
      const q = (raw.match(/Q-[A-Z0-9-]+/) || ["PENDING"])[0];
      byQ[q] = byQ[q] || [];
      byQ[q].push(r.id);
    }
  }
  const qLines = Object.keys(byQ)
    .sort()
    .map((q) => `- ${q}: ${byQ[q].length} case (${byQ[q].slice(0, 8).join(", ")}${byQ[q].length > 8 ? ", …" : ""})`);
  fs.writeFileSync(
    path.join(DIR, "questions_PUB-01_20261002.md"),
    `# Chỗ quy chuẩn không chốt — PUB-01\n\nCác case này đã có trong Excel. Kỳ vọng ghi PENDING. Không hỏi thêm.\n\n${qLines.join("\n")}\n`
  );

  const report = `# Báo cáo sinh case PUB-01

1. Requirement Analysis — PUB-01 Dashboard công khai, trang ${URL}, khách không đăng nhập.
2. Business Rules — QC-CHUNG-13 tìm kiếm, QC-NGAN-02 mã tối đa 30, QC-CHUNG-01 ngày dd/MM/yyyy và ngày kết thúc không đứng trước ngày bắt đầu, QC-CHUNG-06 mặc định «-- Chọn --», hồ sơ ẩn danh hiện «Ẩn danh» và không hiện số điện thoại, email.
3. Scope & Impact Analysis — Chỉ PUB-01. Không gồm tin tức, đăng nhập, gửi kiến nghị.
4. Selected Test Techniques — CL theo checklist control, EG cho chi tiết và an toàn thông tin.
5. Test Data Strategy — Chuỗi thăm dò cố định: kiến nghị, QA-AUTOTEST, script, ngày 15/01/2026, 31/01/2026, 29/02/2024, 29/02/2023. Không bịa hồ sơ nghiệp vụ.
6. Test Scenarios — 9 UC trong blueprint.
7. Detailed Test Cases — sheet «${SHEET}» trong testcase_MTTQ.xlsx, ${rows.length} case.
8. Coverage Matrix — theo blueprint_PUB-01_20261002.md.
9. Coverage Gap Analysis — case PENDING chưa chấm được vì quy chuẩn không có số hoặc không có câu.
10. Test Case Quality Review — chờ Jordan, chưa sửa.
11. Pending Clarifications — xem questions_PUB-01_20261002.md. ${pending} case có PENDING.
12. Final Test Suite Summary — ${rows.length} case. ${Object.entries(pri).map(([k, v]) => k + " " + v).join(" · ")}. ${Object.entries(cov).map(([k, v]) => k + " " + v).join(" · ")}. PENDING ${pending}.
`;
  fs.writeFileSync(path.join(DIR, "report_PUB-01_20261002.md"), report);
  return { pri, cov, pending };
}

async function main() {
  const cases = parseBlueprint(fs.readFileSync(BP, "utf8"));
  if (cases.length !== 315) throw new Error("Số case blueprint = " + cases.length);
  const rows = toRows(cases);
  const ids = new Set(rows.map((r) => r.id));
  if (ids.size !== 315) throw new Error("Trùng ID");
  await writeWorkbook(rows);
  const stat = writeSide(rows);
  console.log(JSON.stringify(stat));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
