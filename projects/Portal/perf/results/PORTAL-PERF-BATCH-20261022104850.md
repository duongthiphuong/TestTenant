# Báo cáo kết quả kiểm thử hiệu năng Portal lần lượt theo các luồng

- **Thời điểm:** 2026-10-22T10:49:31.260Z
- **Hệ thống đo:** k6 v0.x
- **Self-test:** ĐẠT (29/29)

## Tổng hợp kết quả

| STT | Luồng kiểm thử | Kiểu | Môi trường mục tiêu | Tải / VUs | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | Đọc tin tức công khai (Kiểu A) | A (Đọc) | https://qc-test.qchub.vn | 10 VU (20s) | **PASS** | 100% check pass |
| 2 | Tạo tin tức mới (Kiểu B) | B (Ghi) | https://qc-test.qchub.vn | 1 VU (Smoke (1 iter)) | **FAIL** | FAIL |
| 3 | Tạo Thời khóa biểu (Kiểu C) | C (Async Job) | *.langson.edu.vn (SSO) | 1 VU (Preflight check) | **PASS** | 100% check pass |
| 4 | Tạo đề thi bằng AI (Kiểu D) | D (AI Service) | https://eserver.qchub.vn / EdTech SSO | 1 VU (Smoke (1 iter)) | **FAIL** | FAIL |

## Chi tiết kết quả từng luồng

### 1. Đọc tin tức công khai (Kiểu A)

```text
/\      Grafana   /‾‾/  
    /\  /  \     |\  __   /  /   
   /  \/    \    | |/ /  /   ‾‾\ 
  /          \   |   (  |  (‾)  |
 / __________ \  |_|\_\  \_____/ 


     execution: local
        script: C:\Users\qctec\Downloads\QC\projects\Portal\perf\xem-tin-tuc\script\read-news.js
        output: -

     scenarios: (100.00%) 1 scenario, 10 max VUs, 50s max duration (incl. graceful stop):
              * default: 10 looping VUs for 20s (gracefulStop: 30s)


running (01.0s), 10/10 VUs, 0 complete and 0 interrupted iterations
default   [   5% ] 10 VUs  01.0s/20s

running (02.0s), 10/10 VUs, 0 complete and 0 interrupted iterations
default   [  10% ] 10 VUs  02.0s/20s

running (03.0s), 10/10 VUs, 2 complete and 0 interrupted iterations
default   [  15% ] 10 VUs  03.0s/20s

running (04.0s), 10/10 VUs, 5 complete and 0 interrupted iterations
default   [  20% ] 10 VUs  04.0s/20s

running (05.0s), 10/10 VUs, 9 complete and 0 interrupted iterations
default   [  25% ] 10 VUs  05.0s/20s

running (06.0s), 10/10 VUs, 10 complete and 0 interrupted iterations
default   [  30% ] 10 VUs  06.0s/20s

running (07.0s), 10/10 VUs, 13 complete and 0 interrupted iterations
default   [  35% ] 10 VUs  07.0s/20s

running (08.0s), 10/10 VUs, 17 complete and 0 interrupted iterations
default   [  40% ] 10 VUs  08.0s/20s

running (09.0s), 10/10 VUs, 17 complete and 0 interrupted iterations
default   [  45% ] 10 VUs  09.0s/20s

running (10.0s), 10/10 VUs, 22 complete and 0 interrupted iterations
default   [  50% ] 10 VUs  10.0s/20s

running (11.0s), 10/10 VUs, 23 complete and 0 interrupted iterations
default   [  55% ] 10 VUs  11.0s/20s

running (12.0s), 10/10 VUs, 27 complete and 0 interrupted iterations
default   [  60% ] 10 VUs  12.0s/20s

running (13.0s), 10/10 VUs, 28 complete and 0 interrupted iterations
default   [  65% ] 10 VUs  13.0s/20s

running (14.0s), 10/10 VUs, 31 complete and 0 interrupted iterations
default   [  70% ] 10 VUs  14.0s/20s

running (15.0s), 10/10 VUs, 34 complete and 0 interrupted iterations
default   [  75% ] 10 VUs  15.0s/20s

running (16.0s), 10/10 VUs, 34 complete and 0 interrupted iterations
default   [  80% ] 10 VUs  16.0s/20s

running (17.0s), 10/10 VUs, 40 complete and 0 interrupted iterations
default   [  85% ] 10 VUs  17.0s/20s

running (18.0s), 10/10 VUs, 40 complete and 0 interrupted iterations
default   [  90% ] 10 VUs  18.0s/20s

running (19.0s), 10/10 VUs, 45 complete and 0 interrupted iterations
default   [  95% ] 10 VUs  19.0s/20s

running (20.0s), 10/10 VUs, 47 complete and 0 interrupted iterations
default   [ 100% ] 10 VUs  20.0s/20s

running (21.1s), 08/10 VUs, 49 complete and 0 interrupted iterations
default ↓ [ 100% ] 10 VUs  20s

running (22.0s), 05/10 VUs, 52 complete and 0 interrupted iterations
default ↓ [ 100% ] 10 VUs  20s

running (23.0s), 03/10 VUs, 54 complete and 0 interrupted iterations
default ↓ [ 100% ] 10 VUs  20s

running (24.0s), 02/10 VUs, 55 complete and 0 interrupted iterations
default ↓ [ 100% ] 10 VUs  20s

running (25.0s), 01/10 VUs, 56 complete and 0 interrupted iterations
default ↓ [ 100% ] 10 VUs  20s


  █ TOTAL RESULTS 

    checks_total.......: 57      2.266277/s
    checks_succeeded...: 100.00% 57 out of 57
    checks_failed......: 0.00%   0 out of 57

    ✓ Status 200

    HTTP
    http_req_duration..............: avg=258.49ms min=186.65ms med=240.39ms max=467.19ms p(90)=337.78ms p(95)=354.27ms
      { expected_response:true }...: avg=258.49ms min=186.65ms med=240.39ms max=467.19ms p(90)=337.78ms p(95)=354.27ms
    http_req_failed................: 0.00%  0 out of 57
    http_reqs......................: 57     2.266277/s

    EXECUTION
    iteration_duration.............: avg=3.91s    min=2.28s    med=3.96s    max=5.25s    p(90)=5.01s    p(95)=5.16s   
    iterations.....................: 57     2.266277/s
    vus............................: 1      min=1       max=10
    vus_max........................: 10     min=10      max=10

    NETWORK
    data_received..................: 5.1 MB 203 kB/s
    data_sent......................: 37 kB  1.5 kB/s




running (25.2s), 00/10 VUs, 57 complete and 0 interrupted iterations
default ✓ [ 100% ] 10 VUs  20s
```

### 2. Tạo tin tức mới (Kiểu B)

```text
/\      Grafana   /‾‾/  
    /\  /  \     |\  __   /  /   
   /  \/    \    | |/ /  /   ‾‾\ 
  /          \   |   (  |  (‾)  |
 / __________ \  |_|\_\  \_____/ 


     execution: local
        script: C:\Users\qctec\Downloads\QC\projects\Portal\perf\tao-tin-tuc\script\create-news.js
        output: -

     scenarios: (100.00%) 1 scenario, 1 max VUs, 2m30s max duration (incl. graceful stop):
              * smoke: 1 iterations for each of 1 VUs (maxDuration: 2m0s, gracefulStop: 30s)


running (0m01.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m01.0s/2m0s  0/1 iters, 1 per VU

running (0m02.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m02.0s/2m0s  0/1 iters, 1 per VU

running (0m03.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m03.0s/2m0s  0/1 iters, 1 per VU

running (0m04.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m04.0s/2m0s  0/1 iters, 1 per VU

running (0m05.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m05.0s/2m0s  0/1 iters, 1 per VU

running (0m06.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m06.0s/2m0s  0/1 iters, 1 per VU

running (0m07.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m07.0s/2m0s  0/1 iters, 1 per VU

running (0m08.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m08.0s/2m0s  0/1 iters, 1 per VU

running (0m09.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m09.0s/2m0s  0/1 iters, 1 per VU


  █ THRESHOLDS 

    http_req_duration{name:SaveTinTuc}
    ✗ 'p(95)<3000' p(95)=7.32s

    http_req_failed
    ✓ 'rate<0.05' rate=0.00%


  █ TOTAL RESULTS 

    checks_total.......: 3       0.312658/s
    checks_succeeded...: 100.00% 3 out of 3
    checks_failed......: 0.00%   0 out of 3

    ✓ Login successful
    ✓ GET TinTuc/Create -> 200
    ✓ SaveTinTuc -> tao tin thanh cong (302 redirect)

    HTTP
    http_req_duration..............: avg=1.4s  min=40.71ms med=265.71ms max=7.32s p(90)=3.85s p(95)=5.58s
      { expected_response:true }...: avg=1.4s  min=40.71ms med=265.71ms max=7.32s p(90)=3.85s p(95)=5.58s
      { name:SaveTinTuc }..........: avg=7.32s min=7.32s   med=7.32s    max=7.32s p(90)=7.32s p(95)=7.32s
    http_req_failed................: 0.00%  0 out of 6
    http_reqs......................: 6      0.625317/s

    EXECUTION
    iteration_duration.............: avg=9.59s min=9.59s   med=9.59s    max=9.59s p(90)=9.59s p(95)=9.59s
    iterations.....................: 1      0.104219/s
    vus............................: 1      min=1      max=1
    vus_max........................: 1      min=1      max=1

    NETWORK
    data_received..................: 386 kB 40 kB/s
    data_sent......................: 37 kB  3.8 kB/s




running (0m09.6s), 0/1 VUs, 1 complete and 0 interrupted iterations
smoke ✓ [ 100% ] 1 VUs  0m09.6s/2m0s  1/1 iters, 1 per VU
```

### 3. Tạo Thời khóa biểu (Kiểu C)

```text
/\      Grafana   /‾‾/  
    /\  /  \     |\  __   /  /   
   /  \/    \    | |/ /  /   ‾‾\ 
  /          \   |   (  |  (‾)  |
 / __________ \  |_|\_\  \_____/ 


     execution: local
        script: C:\Users\qctec\Downloads\QC\projects\Portal\perf\tao-tkb\script\create-tkb.js
        output: -

     scenarios: (100.00%) 1 scenario, 1 max VUs, 32m30s max duration (incl. graceful stop):
              * tkb_nhattien: 1 iterations for each of 1 VUs (maxDuration: 32m0s, exec: runTenantFlow, gracefulStop: 30s)



  █ TOTAL RESULTS 

    EXECUTION
    iteration_duration...: avg=0s min=0s med=0s max=0s p(90)=0s p(95)=0s
    iterations...........: 1   0/s

    NETWORK
    data_received........: 0 B 0 B/s
    data_sent............: 0 B 0 B/s




running (00m00.0s), 0/1 VUs, 1 complete and 0 interrupted iterations
tkb_nhattien ✓ [ 100% ] 1 VUs  00m00.0s/32m0s  1/1 iters, 1 per VU
```

### 4. Tạo đề thi bằng AI (Kiểu D)

```text
/\      Grafana   /‾‾/  
    /\  /  \     |\  __   /  /   
   /  \/    \    | |/ /  /   ‾‾\ 
  /          \   |   (  |  (‾)  |
 / __________ \  |_|\_\  \_____/ 


     execution: local
        script: C:\Users\qctec\Downloads\QC\projects\Portal\perf\tao-de-thi-ai\script\create-exam-ai.js
        output: -

     scenarios: (100.00%) 1 scenario, 1 max VUs, 3m30s max duration (incl. graceful stop):
              * smoke: 1 iterations for each of 1 VUs (maxDuration: 3m0s, gracefulStop: 30s)


running (0m01.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m01.0s/3m0s  0/1 iters, 1 per VU

running (0m02.0s), 1/1 VUs, 0 complete and 0 interrupted iterations
smoke   [   0% ] 1 VUs  0m02.0s/3m0s  0/1 iters, 1 per VU


  █ THRESHOLDS 

    http_req_duration{name:SubmitExamAiRequest}
    ✓ 'p(95)<5000' p(95)=101.95ms

    http_req_failed
    ✗ 'rate<0.05' rate=12.50%


  █ TOTAL RESULTS 

    checks_total.......: 3      1.209415/s
    checks_succeeded...: 66.66% 2 out of 3
    checks_failed......: 33.33% 1 out of 3

    ✓ Xác thực OAuth2 EdTech thành công (có Bearer Token)
    ✓ Tính năng AI sẵn sàng (isAvailable = true)
    ✗ Submit yêu cầu tạo đề AI -> 200
      ↳  0% — ✓ 0 / ✗ 1

    HTTP
    http_req_duration................: avg=156.14ms min=39.07ms  med=145.58ms max=292.81ms p(90)=288.02ms p(95)=290.42ms
      { expected_response:true }.....: avg=163.88ms min=39.07ms  med=146.16ms max=292.81ms p(90)=288.71ms p(95)=290.76ms
      { name:SubmitExamAiRequest }...: avg=101.95ms min=101.95ms med=101.95ms max=101.95ms p(90)=101.95ms p(95)=101.95ms
    http_req_failed..................: 12.50% 1 out of 8
    http_reqs........................: 8      3.225106/s

    EXECUTION
    iteration_duration...............: avg=2.48s    min=2.48s    med=2.48s    max=2.48s    p(90)=2.48s    p(95)=2.48s   
    iterations.......................: 1      0.403138/s
    vus..............................: 1      min=1      max=1
    vus_max..........................: 1      min=1      max=1

    NETWORK
    data_received....................: 38 kB  15 kB/s
    data_sent........................: 10 kB  4.2 kB/s




running (0m02.5s), 0/1 VUs, 1 complete and 0 interrupted iterations
smoke ✓ [ 100% ] 1 VUs  0m02.5s/3m0s  1/1 iters, 1 per VU
```

