import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, Loader2, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import './Login.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    try {
      setLoading(true);
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo,
      });

      if (error) throw error;
      setSent(true);
    } catch (error) {
      const msg = error?.message || '';
      if (msg.toLowerCase().includes('rate limit')) {
        alert('요청이 너무 많습니다. 잠시 후(약 1분 뒤) 다시 시도해 주세요.');
      } else {
        alert(`재설정 메일 발송 실패: ${msg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div
            className="auth-icon-circle"
            style={{
              background: sent ? '#10b981' : 'var(--primary-color)',
              boxShadow: sent
                ? '0 8px 16px rgba(16, 185, 129, 0.3)'
                : '0 8px 16px rgba(59, 130, 246, 0.3)',
            }}
          >
            {sent ? <CheckCircle2 size={26} /> : <KeyRound size={24} />}
          </div>
          <h1>{sent ? '메일을 확인해 주세요' : '비밀번호 찾기'}</h1>
          <p>
            {sent
              ? '입력하신 이메일로 비밀번호 재설정 링크를 보냈습니다.'
              : '가입하신 이메일 주소를 입력하시면 비밀번호 재설정 링크를 보내드립니다.'}
          </p>
        </div>

        {sent ? (
          <div className="auth-form">
            <div className="auth-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px', lineHeight: 1.6 }}>
              <div><strong>발송 이메일:</strong> {email}</div>
              <div>메일함에서 링크를 클릭하면 새 비밀번호를 설정할 수 있습니다. 메일이 보이지 않으면 스팸함도 함께 확인해 주세요.</div>
            </div>

            <button
              type="button"
              className="auth-submit-btn"
              onClick={() => setSent(false)}
              style={{ background: '#475569' }}
            >
              다른 이메일로 다시 보내기
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>가입한 이메일</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : '재설정 링크 보내기'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginLeft: 0 }}>
            <ArrowLeft size={16} /> 로그인 화면으로 돌아가기
          </Link>
        </div>
      </div>

      <div className="auth-decoration">
        <div className="blob-1"></div>
        <div className="blob-2"></div>
      </div>
    </div>
  );
};

export default ForgotPassword;
