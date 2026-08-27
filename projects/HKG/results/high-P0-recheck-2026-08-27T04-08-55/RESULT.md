# HKG High recheck SM_05 + SM_53…56

{"FAIL":1,"BLOCKED":4}

- **HKG_SM_05** FAIL: Lần trước PASS oan (vẫn ở list). Recheck: chưa mở được màn chi tiết/sửa rõ ràng
- **HKG_SM_55** BLOCKED: Automation Issue: locator.waitFor: Timeout 8000ms exceeded.
Call log:
  - waiting for locator('//*[contains(normalize-space(.),"Tiêu đề")]/following::input[1]').first() to be visible
    14 × locator resolved to hidden <input type="text" id="txtKeyWord" class="form-control"/>

- **HKG_SM_56** BLOCKED: Automation Issue: locator.waitFor: Timeout 8000ms exceeded.
Call log:
  - waiting for locator('//*[contains(normalize-space(.),"Tiêu đề")]/following::input[1]').first() to be visible
    14 × locator resolved to hidden <input type="text" id="txtKeyWord" class="form-control"/>

- **HKG_SM_53** BLOCKED: Automation Issue: locator.waitFor: Timeout 8000ms exceeded.
Call log:
  - waiting for locator('//*[contains(normalize-space(.),"Tiêu đề")]/following::input[1]').first() to be visible
    15 × locator resolved to hidden <input type="text" id="txtKeyWord" class="form-control"/>

- **HKG_SM_54** BLOCKED: Phụ thuộc HKG_SM_53
