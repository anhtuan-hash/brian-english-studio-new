import React from 'react';

export default function Footer({ language, currentUser }) {
  return (
    <footer className="footer footer-v15 refined-footer signature-footer-v75">
      <div className="signature-footer-logos" aria-label="Pétrus Ký and Cambridge Assessment English">
        <img className="signature-pek-logo" src="/footer-pek-logo.png" alt="Pétrus Ký School" />
        <img className="signature-cambridge-logo" src="/footer-cambridge-logo.png" alt="Cambridge Assessment English" />
      </div>

      <div className="signature-footer-profile">
        <h2>NGUYEN ANH TUAN (MR.)</h2>
        <div className="signature-block">
          <strong>Pétrus Ký Primary - High school</strong>
          <em>Trường Trung – Tiểu học Pétrus Ký</em>
          <strong>Head of English Department</strong>
          <em>Tổ trưởng chuyên môn tiếng Anh</em>
          <p className="signature-phone"><span>☎</span> 0339 270798</p>
          <strong>Cambridge Authorised Test Centre VN070 | HCM Department of Education and Training.</strong>
          <em>Trung tâm khảo thí uỷ quyền tiếng Anh Cambridge VN070 | Sở giáo dục và đào tạo Thành phố Hồ Chí Minh</em>
          <strong>Certified Cambridge English Speaking Examiner</strong>
          <em>Giám khảo vấn đáp các kì thi tiếng Anh Cambridge</em>
        </div>
      </div>

      <div className="signature-footer-qualifications">
        <div className="signature-block">
          <strong>Bachelor of Arts in English Linguistics</strong>
          <em>Cử nhân Ngôn ngữ Anh</em>
          <strong>Postgraduate Diploma in Educational Management and Leadership (UK)</strong>
          <em>Văn bằng sau đại học chuyên ngành Quản lý giáo dục và lãnh đạo (Vương quốc Anh)</em>
          <strong>Master of Arts in Teaching English to Speakers of Other Languages</strong>
          <em>Thạc sĩ Giảng dạy tiếng Anh cho người nói ngôn ngữ khác</em>
          <strong>Master of Arts in Educational Management</strong>
          <em>Thạc sĩ Quản lí giáo dục</em>
          <strong>Currently pursuing Master of Arts in English Linguistics</strong>
          <em>Đang theo học Thạc sĩ Ngôn ngữ Anh</em>
        </div>
        <div className="signature-footer-links">
          <button onClick={() => (window.location.hash = '#/apps')}>{language === 'vi' ? 'Ứng dụng' : 'Apps'}</button>
          <button onClick={() => (window.location.hash = '#/library')}>{language === 'vi' ? 'Thư viện' : 'Library'}</button>
          {currentUser ? <button onClick={() => (window.location.hash = '#/settings')}>{language === 'vi' ? 'Cài đặt' : 'Settings'}</button> : <button onClick={() => (window.location.hash = '#/login')}>{language === 'vi' ? 'Đăng nhập' : 'Sign in'}</button>}
          <button onClick={() => window.open('/legal/privacy.html', '_blank', 'noopener,noreferrer')}>Privacy</button>
          <button onClick={() => window.open('/legal/terms.html', '_blank', 'noopener,noreferrer')}>Terms</button>
        </div>
      </div>
    </footer>
  );
}
