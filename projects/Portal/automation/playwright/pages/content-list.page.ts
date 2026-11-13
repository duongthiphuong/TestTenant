import { type Page, expect } from '@playwright/test';

/** Khóa module admin ETP — path từ menu canary / recheck_failed_cases.mjs */
export type ContentKind =
  | 'tinTuc'
  | 'vanBan'
  | 'video'
  | 'gallery'
  | 'sangKien'
  | 'nhanSu'
  | 'lichLamViec'
  | 'slide'
  | 'infographic'
  | 'taiLieu'
  | 'faq'
  | 'khaiBao'
  | 'thamDo'
  | 'taxonomy'
  | 'siteLayout'
  | 'auditTrail'
  | 'editorialWorkflow'
  | 'users'
  | 'nhuanBut'
  | 'binhLuan'
  | 'hoiDap'
  | 'roles'
  | 'siteContact'
  | 'media'
  | 'thongKeOverview'
  | 'thongKeLogin'
  | 'tinThuSubscribers'
  | 'tinThuCampaigns'
  | 'schedule'
  | 'academicYears'
  | 'classInstances'
  | 'launcherDeThi'
  | 'launcherCauHoi';

const ROUTES: Record<ContentKind, string> = {
  tinTuc: '/Admin/EducationTrainingPortal/TinTuc',
  vanBan: '/Admin/EducationTrainingPortal/Document',
  video: '/Admin/EducationTrainingPortal/VideoClip',
  gallery: '/Admin/EducationTrainingPortal/Gallery',
  sangKien: '/Admin/EducationTrainingPortal/SangKien',
  nhanSu: '/Admin/EducationTrainingPortal/NhanSu',
  lichLamViec: '/Admin/EducationTrainingPortal/LichLamViec',
  slide: '/Admin/EducationTrainingPortal/SlideShow',
  infographic: '/Admin/EducationTrainingPortal/Infographic',
  taiLieu: '/Admin/EducationTrainingPortal/Download',
  faq: '/Admin/EducationTrainingPortal/FAQ',
  khaiBao: '/Admin/EducationTrainingPortal/KhaiBao',
  thamDo: '/Admin/EducationTrainingPortal/ThamDoYKien',
  taxonomy: '/Admin/Contents/ContentItems/Taxonomy',
  siteLayout: '/Admin/EducationTrainingPortal/Pages/SiteLayout',
  auditTrail: '/Admin/AuditTrail',
  editorialWorkflow: '/Admin/Portal/EditorialWorkflows',
  users: '/Admin/Users/Index',
  nhuanBut: '/Admin/Portal.NhuanBut/Articles',
  binhLuan: '/Admin/EducationTrainingPortal/BinhLuan',
  hoiDap: '/Admin/EducationTrainingPortal/HoiDap',
  roles: '/Admin/Roles/Index',
  siteContact: '/Admin/EducationTrainingPortal/Pages/SiteContact',
  media: '/Admin/Media',
  thongKeOverview: '/Admin/EducationTrainingPortal.ThongKe/Overview',
  thongKeLogin: '/Admin/EducationTrainingPortal.ThongKe/LoginStats',
  tinThuSubscribers: '/Admin/Portal.TinThu/Subscribers',
  tinThuCampaigns: '/Admin/Portal.TinThu/Campaigns',
  schedule: '/Admin/EducationTrainingPortal/Schedule',
  academicYears: '/Admin/EducationTrainingPortal/Schedule/AcademicYears',
  classInstances: '/Admin/EducationTrainingPortal/Schedule/ClassInstances',
  launcherDeThi: '/Admin/ThirdParty/Launch/ngan-hang-de-thi',
  launcherCauHoi: '/Admin/ThirdParty/Launch/ngan-hang-cau-hoi',
};

/** Shell title gợi ý theo module (khớp một phần body). */
const SHELL_HINT: Partial<Record<ContentKind, RegExp>> = {
  tinTuc: /tin tức/i,
  vanBan: /văn bản/i,
  video: /video/i,
  gallery: /ảnh|gallery|thư viện/i,
  sangKien: /đề tài|sáng kiến/i,
  nhanSu: /nhân sự/i,
  lichLamViec: /lịch/i,
  slide: /slide/i,
  infographic: /infographic/i,
  taiLieu: /tài liệu|download/i,
  faq: /faq|hỏi đáp|câu hỏi/i,
  khaiBao: /khai báo/i,
  thamDo: /thăm dò/i,
  taxonomy: /chuyên mục|taxonomy/i,
  siteLayout: /layout|banner|giao diện|site/i,
  auditTrail: /audit|nhật ký|lịch sử/i,
  editorialWorkflow: /quy trình|workflow|biên tập/i,
  users: /người dùng|users/i,
  nhuanBut: /nhuận bút/i,
  binhLuan: /bình luận|ý kiến/i,
  hoiDap: /hỏi đáp/i,
  roles: /vai trò|roles|phân quyền/i,
  siteContact: /liên hệ|contact|thông tin cơ quan|hotline|địa chỉ/i,
  media: /media|thư viện|tài nguyên/i,
  thongKeOverview: /thống kê|tổng quan/i,
  thongKeLogin: /đăng nhập|login/i,
  tinThuSubscribers: /tin thư|subscriber|đăng ký/i,
  tinThuCampaigns: /chiến dịch|campaign|tin thư/i,
  schedule: /thời khóa biểu|schedule|tkb/i,
  academicYears: /năm học|academic/i,
  classInstances: /lớp|class/i,
  // launcherDeThi / launcherCauHoi: không ép shell text (iframe/SSO)
};

/** Danh sách nội dung ETP — filter `#filterTen` khi có. */
export class ContentListPage {
  constructor(readonly page: Page) {}

  readonly routes = ROUTES;

  filterTen() {
    return this.page.locator('#filterTen');
  }

  searchButton() {
    return this.page.getByRole('button', { name: /^Tìm kiếm$/i });
  }

  async open(baseUrl: string, kind: ContentKind) {
    const path = this.routes[kind];
    const res = await this.page.goto(baseUrl.replace(/\/+$/, '') + path, {
      waitUntil: 'domcontentloaded',
    });
    return { path, status: res?.status() ?? 0 };
  }

  async expectListShell(kind: ContentKind) {
    await expect(this.page).not.toHaveURL(/SignIn/i);
    const body = await this.listBodyText();
    expect(body.toLowerCase(), 'E-01b không 500').not.toMatch(
      /internal server error|\berror 500\b/,
    );
    const hint = SHELL_HINT[kind];
    if (hint) {
      // Tránh chấm oan khi body chỉ còn «Đang tải…»
      if (/^đang tải(\s|…|\.)*$/i.test(body.trim())) {
        await this.page.waitForTimeout(3_000);
        const body2 = await this.listBodyText();
        expect(body2, `Shell module ${kind}`).toMatch(hint);
      } else {
        expect(body, `Shell module ${kind}`).toMatch(hint);
      }
    }
    // Tin/VB: bắt buộc #filterTen; module khác — có thì assert, không thì bỏ qua
    if (kind === 'tinTuc' || kind === 'vanBan') {
      const title =
        kind === 'tinTuc'
          ? this.page.getByText(/Danh sách tin tức/i).first()
          : this.page.getByText(/Danh sách văn bản/i).first();
      await expect(title).toBeVisible({ timeout: 15_000 });
      await expect(this.filterTen()).toBeVisible();
    }
  }

  async searchByTitle(keyword: string): Promise<boolean> {
    const filter = this.filterTen();
    if (!(await filter.isVisible().catch(() => false))) {
      const alt = this.page
        .locator(
          'input[type="search"], input[name*="ten" i], input[placeholder*="Tìm" i]',
        )
        .first();
      if (!(await alt.isVisible().catch(() => false))) return false;
      await alt.fill(keyword);
      const btn = this.searchButton();
      if (await btn.isVisible().catch(() => false)) await btn.click();
      else await alt.press('Enter');
      await this.page.waitForLoadState('domcontentloaded');
      return true;
    }
    await filter.fill(keyword);
    await this.searchButton().click();
    await this.page.waitForLoadState('domcontentloaded');
    return true;
  }

  /** Mở dòng đầu tiên nếu có — dùng case «xem chi tiết». */
  async openFirstRowIfAny(): Promise<boolean> {
    const rowLink = this.page
      .locator('table tbody tr a, .table tbody tr a, .list-group a')
      .first();
    if (!(await rowLink.count()) || !(await rowLink.isVisible().catch(() => false))) {
      return false;
    }
    await rowLink.click();
    await this.page.waitForLoadState('domcontentloaded');
    return true;
  }

  async listBodyText(): Promise<string> {
    return (await this.page.locator('main, .content, body').first().innerText()).slice(
      0,
      6000,
    );
  }
}
